CREATE TABLE IF NOT EXISTS "OrderTrackingChallenge" (
  "id" uuid PRIMARY KEY,
  "orderId" text NOT NULL,
  "digest" text NOT NULL,
  "emailDigest" text NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "usedAt" timestamptz,
  "attempts" integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS "OrderTrackingChallenge_expiry" ON "OrderTrackingChallenge" ("expiresAt");

CREATE TABLE IF NOT EXISTS "OrderTrackingBudget" (
  "key" text PRIMARY KEY,
  "count" integer NOT NULL,
  "expiresAt" timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS "OrderTrackingBudget_expiry" ON "OrderTrackingBudget" ("expiresAt");
