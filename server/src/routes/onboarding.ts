import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { nanoid } from "nanoid";
import { db } from "../db/index.js";
import { whatsappCredentials } from "../db/schema/index.js";
import { getAuthUser, privateProcedure } from "../lib/procedures.js";
import {
	saveWhatsAppCredentialsSchema,
	verifyWhatsAppTokenSchema,
} from "../lib/schemas.js";
import { verifyWhatsAppToken } from "../lib/utils.js";

const onboardingRoutes = new Hono()
	// Verify WhatsApp token
	.post(
		"/verify-token",
		privateProcedure,
		zValidator("json", verifyWhatsAppTokenSchema),
		async (c) => {
			const user = getAuthUser(c);
			const { phoneNumberId, accessToken } = c.req.valid("json");

			const result = await verifyWhatsAppToken(phoneNumberId, accessToken);

			if (!result.success) {
				return c.json({ success: false, error: result.error }, 400);
			}

			return c.json({
				success: true,
				data: result.data,
			});
		},
	)
	// Save WhatsApp credentials
	.post(
		"/save-credentials",
		privateProcedure,
		zValidator("json", saveWhatsAppCredentialsSchema),
		async (c) => {
			const user = getAuthUser(c);
			const data = c.req.valid("json");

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
		},
	)
	// Check webhook verification status
	.get("/webhook-status", privateProcedure, async (c) => {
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

export default onboardingRoutes;
