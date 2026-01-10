import { getDbClient } from "../config/database.js";

export async function authenticateApiKey(req, res, next) {
  try {
    let apiKey;
    let apiSecret;

    // Check for Bearer token (from Authorization header)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      apiKey = authHeader.substring(7); // Remove "Bearer " prefix
      // For Bearer token, we don't require secret
    } else {
      // Check for x-api-key and x-api-secret headers (legacy)
      apiKey = req.headers["x-api-key"];
      apiSecret = req.headers["x-api-secret"];
    }

    if (!apiKey) {
      res.status(401).json({
        error: {
          code: "AUTHENTICATION_ERROR",
          description: "Missing API credentials",
        },
      });
      return;
    }

    const db = await getDbClient();
    const result = await db.query(
      'SELECT * FROM "Merchant" WHERE api_key = $1',
      [apiKey]
    );
    const merchant = result.rows[0];

    if (!merchant) {
      res.status(401).json({
        error: {
          code: "AUTHENTICATION_ERROR",
          description: "Invalid API credentials",
        },
      });
      return;
    }

    // If using x-api-secret header, validate it
    if (apiSecret && merchant.api_secret !== apiSecret) {
      res.status(401).json({
        error: {
          code: "AUTHENTICATION_ERROR",
          description: "Invalid API credentials",
        },
      });
      return;
    }

    if (!merchant.is_active) {
      res.status(401).json({
        error: {
          code: "AUTHENTICATION_ERROR",
          description: "Merchant account is inactive",
        },
      });
      return;
    }

    req.merchant = merchant;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}
