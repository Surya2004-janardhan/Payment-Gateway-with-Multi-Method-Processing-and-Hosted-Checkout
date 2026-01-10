import { getPrisma } from "../config/database.js";

export async function getTestMerchant(req, res) {
  try {
    // Get API key from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        error: {
          code: "UNAUTHORIZED_ERROR",
          description: "Missing or invalid API key",
        },
      });
      return;
    }

    const apiKey = authHeader.substring(7); // Remove "Bearer " prefix
    const prisma = getPrisma();

    // Find merchant by API key
    const merchant = await prisma.merchant.findUnique({
      where: { api_key: apiKey },
    });

    if (!merchant) {
      res.status(401).json({
        error: {
          code: "UNAUTHORIZED_ERROR",
          description: "Invalid API key",
        },
      });
      return;
    }

    res.status(200).json({
      id: merchant.id,
      email: merchant.email,
      api_key: merchant.api_key,
      seeded: true,
    });
  } catch (error) {
    console.error("Get test merchant error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}
