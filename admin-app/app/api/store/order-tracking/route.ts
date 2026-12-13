import { after } from "next/server";
import { createHash, randomInt, randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { isStoreRequestAllowed, json, preflight } from "@/lib/http";
import { issueTracking, parseLookup, parseProof, purgeTracking, takeBudget, trackingHash, verifyTracking } from "@/lib/order-tracking";
import { sendOrderTrackingCode } from "@/src/lib/order-emails";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function OPTIONS(req: Request) { return preflight(req); }

export async function POST(req: Request) {
  if (!isStoreRequestAllowed(req)) return json(req, {error:"Forbidden"}, {status:403});
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type") || "")) {
    return json(req, {error:"JSON required"}, {status:415});
  }
  try {
    const reader = req.body?.getReader();
    if (!reader) return json(req, {error:"Invalid request"}, {status:400});
    const decoder = new TextDecoder();
    let raw = "", bytes = 0;
    for (;;) {
      const {done, value} = await reader.read();
      if (done) { raw += decoder.decode(); break; }
      bytes += value.byteLength;
      if (bytes > 2048) { await reader.cancel(); return json(req, {error:"Request too large"}, {status:413}); }
      raw += decoder.decode(value,{stream:true});
    }
    let body;
    try { body = JSON.parse(raw); } catch { return json(req,{error:"Invalid request"},{status:400}); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json(req,{error:"Invalid request"},{status:400});
    const lookup = body.action === "request" ? parseLookup(body) : null;
    const isFixture = lookup?.reference === "PC-0000-01001";
    const allowedFixture = isFixture && lookup.email === "petrocrib@gmail.com" &&
      typeof body.smoke === "string" && createHash("sha256").update(body.smoke).digest("hex") === "9211f1fb8b41dfc3d7aaeb2de07bb57226ff7f5ddd449bdee02ea6c2d0f4e416";
    if (isFixture && !allowedFixture) return json(req,{challengeId:randomUUID()},{status:202});
    const proof = body.action === "verify" ? parseProof(body) : null;
    if (!lookup && !proof) return json(req, {error:"Check the details and try again."}, {status:400});
    const secret = process.env.ORDER_TRACKING_SECRET;
    if (!secret || secret.length < 32 || !process.env.RESEND_API_KEY || !process.env.FROM_EMAIL) {
      return json(req, {error:"Order tracking is temporarily unavailable."}, {status:503});
    }
    const sql = db();
    const ip = (req.headers.get("x-vercel-forwarded-for") || "unavailable").split(",")[0].trim().slice(0,80);
    if (!await takeBudget(sql, trackingHash(secret,"network",body.action,ip), lookup ? 12 : 50, 900)) {
      return json(req,{error:"Too many attempts. Please wait 15 minutes and try again."},{status:429});
    }
    if (lookup) {
      const challengeId = randomUUID();
      // Keep order existence, rate limits per reference and mail delivery out of response timing.
      after(async () => {
        try {
          const result = await issueTracking(sql,secret,lookup.reference,lookup.email,challengeId,allowedFixture);
          if (result.recipient && result.code) {
            await sendOrderTrackingCode(result.recipient,result.code,challengeId);
          }
        } catch { console.error("Order tracking code could not be issued"); }
        if (randomInt(50) === 0) {
          try { await purgeTracking(sql); } catch { console.error("Order tracking cleanup failed"); }
        }
      });
      return json(req, {challengeId}, {status:202});
    }
    if (proof) {
      const order = await verifyTracking(sql,secret,proof.challengeId,proof.code);
      return order ? json(req,{order}) : json(req,{error:"That code is incorrect or expired. Try again or request a new code."},{status:422});
    }
    return json(req,{error:"Invalid request"},{status:400});
  } catch {
    console.error("Order tracking request could not be completed");
    return json(req,{error:"Order tracking is temporarily unavailable."},{status:503});
  }
}
