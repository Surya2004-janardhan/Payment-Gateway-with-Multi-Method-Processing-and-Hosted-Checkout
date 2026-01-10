import pg from "pg";
const { Client } = pg;

const client = new Client({
  user: "postgres",
  password: "test",
  host: "127.0.0.1",
  port: 5433,
  database: "payment_db",
});

client
  .connect()
  .then(() => {
    console.log("✓ Connected to PostgreSQL");
    return client.query("SELECT 1");
  })
  .then((res) => {
    console.log("✓ Query result:", res.rows);
    client.end();
  })
  .catch((err) => {
    console.error("✗ Connection error:", err.message);
    console.error("Full error:", err);
  });
