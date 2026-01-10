import pg from "pg";
const { Client } = pg;

let dbClient = null;

// Shared database client
export async function getDbClient() {
  if (!dbClient) {
    // Use DATABASE_URL from environment (for Docker) or fallback to local dev config
    // Default: postgresql://gateway_user:gateway_pass@localhost:5432/payment_gateway
    const connString =
      process.env.DATABASE_URL ||
      "postgresql://gateway_user:gateway_pass@localhost:5432/payment_gateway";

    dbClient = new Client({ connectionString: connString });
    try {
      await dbClient.connect();
      console.log("✓ Direct PostgreSQL client connected");
    } catch (error) {
      console.error("✗ Failed to connect to PostgreSQL:", error.message);
      throw error;
    }
  }
  return dbClient;
}

export async function initializeDatabase() {
  try {
    // Test the connection
    const db = await getDbClient();
    await db.query("SELECT 1");
    console.log("✓ Database connection established");

    // Check if tables exist
    const tableCheck = await db.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`
    );
    console.log(
      "✓ Tables found:",
      tableCheck.rows.map((r) => r.table_name).join(", ")
    );

    return db;
  } catch (error) {
    console.error("✗ Database initialization failed:", error);
    throw error;
  }
}

export async function disconnectDatabase() {
  if (dbClient) {
    await dbClient.end();
    dbClient = null;
  }
}
