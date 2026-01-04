import 'reflect-metadata';
import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { initializeDatabase } from './config/database';
import { authenticateApiKey } from './middleware/auth';
import { healthCheck } from './controllers/health';
import { createOrder, getOrder, getOrderPublic } from './controllers/orders';
import { createPayment, getPayment, createPaymentPublic } from './controllers/payments';
import { getTestMerchant } from './controllers/test';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
// Health check (no auth required)
app.get('/health', healthCheck);

// Test endpoint (no auth required)
app.get('/api/v1/test/merchant', getTestMerchant);

// Order endpoints (auth required)
app.post('/api/v1/orders', authenticateApiKey, createOrder);
app.get('/api/v1/orders/:orderId', authenticateApiKey, getOrder);

// Order public endpoint (no auth required)
app.get('/api/v1/orders/:orderId/public', getOrderPublic);

// Payment endpoints (auth required)
app.post('/api/v1/payments', authenticateApiKey, createPayment);
app.get('/api/v1/payments/:paymentId', authenticateApiKey, getPayment);

// Payment public endpoint (no auth required)
app.post('/api/v1/payments/public', createPaymentPublic);

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: Function) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      description: 'An unexpected error occurred',
    },
  });
});

// Initialize database and start server
async function startServer(): Promise<void> {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`✓ Payment Gateway API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
