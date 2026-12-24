import { PrismaClient } from "@prisma/client";

// One Prisma client per server instance. Every route imports this instead of
// calling `new PrismaClient()`, so a warm function reuses one small pool
// instead of opening a new pool for each route file (or each request).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// The free Aiven Postgres plan allows 20 connections, and Aiven keeps a few
// of those for itself. On Vercel each busy route runs in its own function
// instance, and Prisma's default pool lets every instance hold several
// connections, so a handful of instances could take every slot ("too many
// database connections"). Cap each instance at one connection; queries in
// the same instance wait their turn instead.
function withConnectionLimit(url: string | undefined) {
  if (!url) return url;
  try {
    const u = new URL(url);
    u.searchParams.set("connection_limit", "1");
    return u.toString();
  } catch {
    return url;
  }
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ datasourceUrl: withConnectionLimit(process.env.DATABASE_URL) });

// Keep the same client across hot reloads in `next dev`.
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
