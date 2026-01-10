import { getDbClient } from "../config/database.js";

export async function getTestMerchant(req, res) {
  try {
    // Get shared db client
    const dbClient = await getDbClient();

    // Find test merchant by exact email (no auth required per requirements)
    const result = await dbClient.query(
      'SELECT id, email, api_key, api_secret FROM "Merchant" WHERE email = $1',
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
      api_secret: merchant.api_secret,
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

// Login endpoint - accepts email and returns merchant credentials
export async function loginMerchant(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Email is required",
        },
      });
      return;
    }

    const dbClient = await getDbClient();

    const result = await dbClient.query(
      'SELECT id, name, email, api_key, api_secret FROM "Merchant" WHERE email = $1 AND is_active = true',
      [email]
    );

    const merchant = result.rows[0];

    if (!merchant) {
      res.status(401).json({
        error: {
          code: "AUTHENTICATION_ERROR",
          description: "Invalid email or merchant not found",
        },
      });
      return;
    }

    res.status(200).json({
      id: merchant.id,
      name: merchant.name,
      email: merchant.email,
      api_key: merchant.api_key,
      api_secret: merchant.api_secret,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}
