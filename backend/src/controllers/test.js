import { getDbClient } from "../config/database.js";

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

    // Get shared db client
    const dbClient = await getDbClient();

    // Find merchant by API key using direct SQL
    const result = await dbClient.query(
      'SELECT id, email, api_key FROM "Merchant" WHERE api_key = $1',
      [apiKey]
    );

    const merchant = result.rows[0];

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
