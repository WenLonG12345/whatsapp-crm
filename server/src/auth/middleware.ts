import type { Context } from "hono";
import { auth } from "./index.js";

export async function authMiddleware(c: Context, next: () => Promise<void>) {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  c.set("user", session.user);
  c.set("session", session.session);

  await next();
}

export function getAuthUser(c: Context) {
  return c.get("user");
}
