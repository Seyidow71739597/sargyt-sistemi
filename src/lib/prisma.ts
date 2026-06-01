import { PrismaClient } from "../../prisma/client";

// TypeScript'in kızmasını engellemek için "undefined" olabileceğini belirttik
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Eğer sistemde hazırda prisma varsa onu kullan, yoksa yenisini oluştur (?? operatörü)
export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;