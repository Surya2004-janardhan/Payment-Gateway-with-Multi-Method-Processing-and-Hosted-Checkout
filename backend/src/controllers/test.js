import { getDbClient } from "../config/database.js";

export async function getTestMerchant(req, res) {
  try {
    // Get shared db client
    const dbClient = await getDbClient();

    // Find test merchant by exact email (no auth required per requirements)
    const result = await dbClient.query(
      'SELECT id, email, api_key FROM "Merchant" WHERE email = $1',
      ["test@example.com"]
    );

    const merchant = result.rows[0];

    if (!merchant) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Test merchant not found",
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
