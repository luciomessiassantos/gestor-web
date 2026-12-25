import "dotenv/config";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL não configurada");
}

const client = postgres(connectionString, {
  max: 1,
  prepare: false,
  ssl: "require",
});

const db = drizzle({ client });

async function runMigrations() {
  console.log("Aplicando migrations de ./drizzle...");
  await migrate(db, { migrationsFolder: "./drizzle/migrations" });
  console.log("Migrations aplicadas com sucesso.");
}

runMigrations()
  .catch((error) => {
    console.error("Erro real ao aplicar migrations:", error);
    process.exit(1);
  })
  .finally(async () => {
    await client.end();
  });