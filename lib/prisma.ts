import { PrismaClient } from "@prisma/client";

// One Prisma client per server instance. Every route imports this instead of
// calling `new PrismaClient()`, so a warm function reuses one small pool
// instead of opening a new pool for each route file (or each request).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

// Keep the same client across hot reloads in `next dev`.
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
