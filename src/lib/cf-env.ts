import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta: { changes?: number } }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
}

export interface CloudflareAppEnv {
  DB?: D1Database;
  SELLER_PASSWORD?: string;
  SELLER_PIN?: string;
  SESSION_SECRET?: string;
}

export async function getAppEnv(): Promise<CloudflareAppEnv> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    return (ctx.env ?? {}) as CloudflareAppEnv;
  } catch {
    return {};
  }
}

export async function getD1(): Promise<D1Database> {
  const env = await getAppEnv();
  if (!env.DB) {
    throw new Error(
      "Cloudflare D1 binding `DB` is not configured. Check wrangler.jsonc."
    );
  }
  return env.DB;
}
