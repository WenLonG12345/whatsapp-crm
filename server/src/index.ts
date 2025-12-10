import { serve } from "@hono/node-server";
import dotenv from "dotenv";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { auth } from "./auth/index.js";
import onboardingRoutes from "./routes/onboarding.js";
import webhookRoutes from "./routes/webhook.js";
import whatsappRoutes from "./routes/whatsapp.js";

dotenv.config();

const app = new Hono()
	// Middleware
	.use("*", logger())
	.use(
		"*",
		cors({
			origin: process.env.FRONTEND_URL || "http://localhost:5173",
			credentials: true,
		}),
	)

	// Health check
	.get("/", (c) => {
		return c.json({ status: "ok", service: "WhatsApp CRM API" });
	})

	// Webhook routes (not part of RPC API)
	.route("/webhook/whatsapp", webhookRoutes)

	// Better Auth routes
	.on(["POST", "GET"], "/api/auth/**", (c) => {
		return auth.handler(c.req.raw);
	})

	// API routes
	.basePath("/api")
	.route("/onboarding", onboardingRoutes)
	.route("/whatsapp", whatsappRoutes);

const port = process.env.PORT ? Number(process.env.PORT) : 3000;

serve(
	{
		fetch: app.fetch,
		port,
	},
	(info) => {
		console.log(`🚀 Server is running on http://localhost:${info.port}`);
		console.log(
			`📱 WhatsApp webhook: http://localhost:${info.port}/webhook/whatsapp`,
		);
		console.log(`🔐 Auth endpoint: http://localhost:${info.port}/api/auth`);
	},
);

export type AppType = typeof app;
