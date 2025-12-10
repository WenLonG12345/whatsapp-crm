import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { migrationClient } from "./index.js";

dotenv.config();

async function runMigrations() {
	console.log("⏳ Running migrations...");

	const db = drizzle(migrationClient);

	await migrate(db, { migrationsFolder: "./src/db/migrations" });

	console.log("✅ Migrations completed successfully");

	await migrationClient.end();
	process.exit(0);
}

runMigrations().catch((err) => {
	console.error("❌ Migration failed:", err);
	process.exit(1);
});
