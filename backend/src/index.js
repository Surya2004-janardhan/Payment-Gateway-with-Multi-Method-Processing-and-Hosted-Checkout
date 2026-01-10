import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { initializeDatabase } from "./config/database.js";
import { authenticateApiKey } from "./middleware/auth.js";
import { healthCheck } from "./controllers/health.js";
import {
  createOrder,
  getOrders,
  getOrder,
  getOrderPublic,
} from "./controllers/orders.js";
import {
  createPayment,
  getPayment,
  getPayments,
  createPaymentPublic,
  getPaymentPublic,
} from "./controllers/payments.js";
import { getTestMerchant, loginMerchant } from "./controllers/test.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
// const PORT = 8001

// Middleware
app.use(
  cors({
    origin: "*",
    credentials: false,
  })
);
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
// Health check (no auth required)
app.get("/health", healthCheck);

// Test endpoint (no auth required)
app.get("/api/v1/test/merchant", getTestMerchant);

// Login endpoint (no auth required)
app.post("/api/v1/auth/login", loginMerchant);

// Order endpoints (auth required)
app.post("/api/v1/orders", authenticateApiKey, createOrder);
app.get("/api/v1/orders", authenticateApiKey, getOrders);
app.get("/api/v1/orders/:orderId", authenticateApiKey, getOrder);

// Order public endpoint (no auth required)
app.get("/api/v1/orders/:orderId/public", getOrderPublic);

// Payment endpoints (auth required)
app.post("/api/v1/payments", authenticateApiKey, createPayment);
app.get("/api/v1/payments", authenticateApiKey, getPayments);
app.get("/api/v1/payments/:paymentId", authenticateApiKey, getPayment);

// Payment public endpoint (no auth required)
app.post("/api/v1/payments/public", createPaymentPublic);
app.get("/api/v1/payments/:paymentId/public", getPaymentPublic);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      description: "An unexpected error occurred",
    },
  });
});

// Start server
async function main() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`✓ Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

main();
