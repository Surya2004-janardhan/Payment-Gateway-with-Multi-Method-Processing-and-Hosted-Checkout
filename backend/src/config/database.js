import { PrismaClient } from "@prisma/client";
import pg from "pg";
const { Client } = pg;

let prismaInstance = null;
let dbClient = null;

// Shared database client
export async function getDbClient() {
  if (!dbClient) {
    // Try connection string from environment first
    const connString = process.env.DATABASE_URL;

    if (connString) {
      dbClient = new Client(connString);
    } else {
      dbClient = new Client({
        user: "postgres",
        password: "test",
        host: "127.0.0.1",
        port: 5433,
        database: "payment_db",
      });
    }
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

export function getPrisma() {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      // This will prevent actual connection attempts
    });
  }
  return prismaInstance;
}

export async function initializeDatabase() {
  try {
    // Actually test the connection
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

async function seedDatabase() {
  // Seeding disabled - use manual SQL instead
  console.log("✓ Skipping seed (manual SQL schema already applied)");
}

export async function disconnectDatabase() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
  }
}
