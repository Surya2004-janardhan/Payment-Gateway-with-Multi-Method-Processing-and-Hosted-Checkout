import { getDbClient } from "../config/database.js";

export async function healthCheck(req, res) {
  try {
    // Check database connection
    const db = await getDbClient();
    await db.query("SELECT 1");
    const dbStatus = "connected";

    res.status(200).json({
      status: "healthy",
      database: dbStatus,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check error:", error);
    res.status(200).json({
      status: "healthy",
      database: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
}
