import { PrismaClient } from "@prisma/client";

const prismaCache: Record<string, PrismaClient> = {};

export const getPrismaClient = (schema = "public") => {
  if (!prismaCache[schema]) {
    const baseUrl = process.env.DATABASE_URL!;
    const url = baseUrl.replace(/schema=\w+/, `schema=${schema}`);

    prismaCache[schema] = new PrismaClient({
      datasources: { db: { url } },
    });
  }
  return prismaCache[schema];
};
