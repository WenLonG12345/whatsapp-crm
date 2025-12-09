import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { db } from "../db/index.js";
import {
  whatsappCredentials,
  contacts,
  conversations,
  messages,
} from "../db/schema/index.js";
import { authMiddleware, getAuthUser } from "../auth/middleware.js";
import {
  verifyWhatsAppTokenSchema,
  saveWhatsAppCredentialsSchema,
} from "../lib/schemas.js";
import { validate, verifyWhatsAppToken } from "../lib/utils.js";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

const app = new Hono();

// Apply auth middleware to all routes
app.use("*", authMiddleware);

// Verify WhatsApp token
app.post("/verify-token", async (c) => {
  const user = getAuthUser(c);
  const body = await c.req.json();
  const { phoneNumberId, accessToken } = validate(
    verifyWhatsAppTokenSchema,
    body
  );

  const result = await verifyWhatsAppToken(phoneNumberId, accessToken);

  if (!result.success) {
    return c.json({ success: false, error: result.error }, 400);
  }

  return c.json({
    success: true,
    data: result.data,
  });
});

// Save WhatsApp credentials
app.post("/save-credentials", async (c) => {
  const user = getAuthUser(c);
  const body = await c.req.json();
  const data = validate(saveWhatsAppCredentialsSchema, body);

  // Generate a unique verify token for webhook
  const verifyToken = nanoid(32);

  // Check if user already has credentials
  const existing = await db.query.whatsappCredentials.findFirst({
    where: eq(whatsappCredentials.userId, user.id),
  });

  if (existing) {
    // Update existing credentials
    await db
      .update(whatsappCredentials)
      .set({
        accessToken: data.accessToken,
        phoneNumberId: data.phoneNumberId,
        phoneNumber: data.phoneNumber,
        businessAccountId: data.businessAccountId,
        verifyToken,
        updatedAt: new Date(),
      })
      .where(eq(whatsappCredentials.userId, user.id));
  } else {
    // Insert new credentials
    await db.insert(whatsappCredentials).values({
      userId: user.id,
      accessToken: data.accessToken,
      phoneNumberId: data.phoneNumberId,
      phoneNumber: data.phoneNumber,
      businessAccountId: data.businessAccountId,
      verifyToken,
    });
  }

  // Get the webhook URL that user needs to configure
  const webhookUrl = `${process.env.BETTER_AUTH_URL}/webhook/whatsapp`;

  return c.json({
    success: true,
    webhookUrl,
    verifyToken,
  });
});

// Check webhook verification status
app.get("/webhook-status", async (c) => {
  const user = getAuthUser(c);

  const credential = await db.query.whatsappCredentials.findFirst({
    where: eq(whatsappCredentials.userId, user.id),
  });

  if (!credential) {
    return c.json({ configured: false });
  }

  return c.json({
    configured: credential.webhookConfigured,
    verifiedAt: credential.webhookVerifiedAt,
  });
});

export default app;
