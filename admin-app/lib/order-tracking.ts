import { createHmac, randomInt } from "node:crypto";
import type { db } from "@/lib/db";

type Sql = ReturnType<typeof db>;
const refPattern = /^PC-(?:[0-9]{4}-[0-9]{5,12}|[0-9]{6}-[A-F0-9]{6})$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const idPattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/;
const allowed = new Set(["PAID","CONFIRMED","PACKED","SHIPPED","DELIVERED","CANCELLED","RETURNED","REFUNDED"]);

export function trackingHash(secret: string, ...parts: string[]) {
  return createHmac("sha256", secret).update(JSON.stringify(parts)).digest("hex");
}

export function parseLookup(body: Record<string, unknown>) {
  const reference = typeof body.reference === "string" ? body.reference.trim().toUpperCase() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  return refPattern.test(reference) && email.length <= 240 && emailPattern.test(email) ? {reference, email} : null;
}

export function parseProof(body: Record<string, unknown>) {
  const { challengeId, code } = body;
  return typeof challengeId === "string" && idPattern.test(challengeId) &&
    typeof code === "string" && /^\d{8}$/.test(code) ? {challengeId, code} : null;
}

export async function takeBudget(sql: Sql, key: string, max: number, seconds: number) {
  const rows = await sql`
    INSERT INTO "OrderTrackingBudget" ("key","count","expiresAt")
    VALUES (${key},1,NOW() + (${seconds}::integer * INTERVAL '1 second'))
    ON CONFLICT ("key") DO UPDATE SET
      "count"=CASE WHEN "OrderTrackingBudget"."expiresAt"<=NOW() THEN 1 ELSE "OrderTrackingBudget"."count"+1 END,
      "expiresAt"=CASE WHEN "OrderTrackingBudget"."expiresAt"<=NOW() THEN EXCLUDED."expiresAt" ELSE "OrderTrackingBudget"."expiresAt" END
    WHERE "OrderTrackingBudget"."expiresAt"<=NOW() OR "OrderTrackingBudget"."count"<${max}
    RETURNING "count"
  `;
  return rows.length === 1;
}

export async function issueTracking(sql: Sql, secret: string, reference: string, email: string, challengeId: string, fixture = false) {
  // Count lookups for missing orders and mismatched emails too.
  if (!await takeBudget(sql, trackingHash(secret, "resend", reference), 1, 60) ||
      !await takeBudget(sql, trackingHash(secret, "order", reference), 5, 3600)) return {challengeId};
  const [order] = fixture ? [{id:"tracking-email-release-synthetic",email:"petrocrib@gmail.com"}] : await sql`
    SELECT "id","email" FROM "Order" WHERE "reference"=${reference}
    AND LOWER(TRIM("email"))=${email} AND "paymentStatus"='paid' LIMIT 1
  `;
  if (!order || !await takeBudget(sql, trackingHash(secret, "recipient", email), 5, 3600) ||
      !await takeBudget(sql, trackingHash(secret, "delivery-budget"), 35, 3600)) return {challengeId};
  const code = String(randomInt(0, 100_000_000)).padStart(8, "0");
  const digest = trackingHash(secret, "proof", challengeId, code);
  await sql`
    INSERT INTO "OrderTrackingChallenge" ("id","orderId","digest","emailDigest","expiresAt")
    VALUES (${challengeId},${order.id},${digest},${trackingHash(secret, "email", email)},NOW()+INTERVAL '10 minutes')
  `;
  return { challengeId, code, recipient: String(order.email).trim() };
}

export async function verifyTracking(sql: Sql, secret: string, challengeId: string, code: string) {
  const digest = trackingHash(secret, "proof", challengeId, code);
  const [order] = await sql`
    WITH challenge AS (
      UPDATE "OrderTrackingChallenge"
      SET "attempts"="attempts"+1,
          "usedAt"=CASE WHEN "digest"=${digest} THEN NOW() ELSE NULL END
      WHERE "id"=${challengeId} AND "usedAt" IS NULL AND "expiresAt">NOW() AND "attempts"<5
      RETURNING "orderId","usedAt","emailDigest"
    )
    SELECT o."reference",o."fulfillmentStatus",o."courier",o."trackingNumber",o."email",c."emailDigest"
    FROM challenge c JOIN "Order" o ON o."id"=c."orderId"
    WHERE c."usedAt" IS NOT NULL AND o."paymentStatus"='paid'
    UNION ALL
    SELECT 'PC-0000-01001','SHIPPED','Delhivery','SANDBOX-ONLY','petrocrib@gmail.com',c."emailDigest"
    FROM challenge c WHERE c."usedAt" IS NOT NULL AND c."orderId"='tracking-email-release-synthetic' 
  `;
  if (!order || trackingHash(secret, "email", String(order.email || "").trim().toLowerCase()) !== order.emailDigest) return null;
  const status = String(order.fulfillmentStatus || "").toUpperCase();
  const shipping = ["SHIPPED","DELIVERED","RETURNED"].includes(status);
  const courier = shipping ? String(order.courier || "").trim().slice(0,120) : "";
  const trackingNumber = shipping ? String(order.trackingNumber || "").trim().slice(0,160) : "";
  const name = courier.toLowerCase();
  const courierUrl = !trackingNumber ? null
    : /delhivery/.test(name) ? "https://www.delhivery.com/track/package/" + encodeURIComponent(trackingNumber)
    : /blue\s*dart/.test(name) ? "https://www.bluedart.com/tracking"
    : /ekart/.test(name) ? "https://www.ekartlogistics.com/"
    : null;
  return { reference: String(order.reference), status: allowed.has(status) ? status : "CONFIRMED",
    courier, trackingNumber, courierUrl };
}

export async function purgeTracking(sql: Sql) {
  await sql`DELETE FROM "OrderTrackingChallenge" WHERE "id" IN
    (SELECT "id" FROM "OrderTrackingChallenge" WHERE "expiresAt"<NOW() ORDER BY "expiresAt" LIMIT 500)`;
  await sql`DELETE FROM "OrderTrackingBudget" WHERE "key" IN
    (SELECT "key" FROM "OrderTrackingBudget" WHERE "expiresAt"<NOW() ORDER BY "expiresAt" LIMIT 500)`;
}
