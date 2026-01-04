import { PrismaClient } from "@prisma/client";

let prismaInstance = null;

export function getPrisma() {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient();
  }
  return prismaInstance;
}

export async function initializeDatabase() {
  try {
    const prisma = getPrisma();
    // Test the connection
    await prisma.$queryRaw`SELECT 1`;
    console.log("✓ Database connection established");

    // Seed database if needed
    await seedDatabase();
    return prisma;
  } catch (error) {
    console.error("✗ Database connection failed:", error);
    throw error;
  }
}

async function seedDatabase() {
  try {
    const prisma = getPrisma();

    // Check if test merchant exists
    const existingMerchant = await prisma.merchant.findUnique({
      where: { email: "test@example.com" },
    });

    if (!existingMerchant) {
      const testMerchant = await prisma.merchant.create({
        data: {
          id: "550e8400-e29b-41d4-a716-446655440000",
          name: "Test Merchant",
          email: "test@example.com",
          api_key: "key_test_abc123",
          api_secret: "secret_test_xyz789",
          is_active: true,
        },
      });
      console.log("✓ Test merchant seeded");
    }
  } catch (error) {
    console.error("Seed error:", error);
    // Don't throw here, as it might already exist
  }
}

export async function disconnectDatabase() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
  }
}
