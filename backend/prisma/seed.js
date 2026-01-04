import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  try {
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
      console.log("✓ Test merchant seeded:", testMerchant.email);
    } else {
      console.log("✓ Test merchant already exists");
    }
  } catch (error) {
    console.error("Seed error:", error);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
