import { createMiddleware } from "hono/factory";
import { auth } from "../auth/index.js";

// Public procedure - no authentication required
export const publicProcedure = createMiddleware(async (c, next) => {
	await next();
});

// Private procedure - requires authentication
export const privateProcedure = createMiddleware(async (c, next) => {
	const session = await auth.api.getSession({ headers: c.req.raw.headers });

	if (!session) {
		return c.json({ error: "Unauthorized" }, 401);
	}

	// Attach user to context
	c.set("user", session.user);
	c.set("session", session.session);

	await next();
});

// Helper to get authenticated user from context
export const getAuthUser = (c: any) => {
	const user = c.get("user");
	if (!user) {
		throw new Error("No authenticated user found");
	}
	return user;
};
