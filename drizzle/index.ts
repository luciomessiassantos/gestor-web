import "server-only";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";


const connectionString = process.env.DATABASE_URL!;

const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined;
};

const client =
  globalForDb.conn ??
  postgres(connectionString, {
    prepare: false, // obrigatório no Transaction Pooler (porta 6543) do Supabase
    max: process.env.NODE_ENV === "production" ? 10 : 5,
    idle_timeout: 20, // encerra sockets ociosos em 20s (antes do firewall/Supavisor)
    max_lifetime: 60 * 15, // recicla conexões a cada 15 min
    connect_timeout: 10, // aborta em 10s em vez de travar a requisição
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.conn = client;
}

export const db = drizzle({
  client,
  schema,
});