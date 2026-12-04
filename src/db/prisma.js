import { PrismaClient } from '@prisma/client';

let sharedPrisma;

/**
 * Returns the shared PrismaClient instance for the API server.
 */
export function getPrismaClient() {
  if (!sharedPrisma) {
    sharedPrisma = new PrismaClient();
  }
  return sharedPrisma;
}
