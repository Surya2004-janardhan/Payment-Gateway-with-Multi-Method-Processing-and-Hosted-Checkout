import { getDbClient } from "../config/database.js";
import { generatePaymentId } from "../utils/idGenerator.js";
import {
  validateVPA,
  validateCardNumber,
  validateCardExpiry,
  detectCardNetwork,
} from "../utils/validators.js";

export class PaymentService {
  async createPayment(merchant, dto) {
    const db = await getDbClient();

    // Verify order exists and belongs to merchant
    const orderResult = await db.query(
      'SELECT * FROM "Order" WHERE id = $1 AND merchant_id = $2',
      [dto.order_id, merchant.id]
    );
    const order = orderResult.rows[0];

    if (!order) {
      return {
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found or does not belong to this merchant",
        },
      };
    }

    // Validate payment method
    if (dto.method === "upi") {
      if (!validateVPA(dto.vpa)) {
        return {
          error: { code: "INVALID_VPA", description: "VPA format invalid" },
        };
      }
    } else if (dto.method === "card") {
      if (!validateCardNumber(dto.card.number)) {
        return {
          error: {
            code: "INVALID_CARD",
            description: "Card validation failed",
          },
        };
      }

      if (!validateCardExpiry(dto.card.expiry_month, dto.card.expiry_year)) {
        return {
          error: {
            code: "EXPIRED_CARD",
            description: "Card expiry date invalid",
          },
        };
      }
    }

    const paymentId = generatePaymentId();
    const now = new Date();

    // Create payment with processing status
    const result = await db.query(
      `INSERT INTO "Payment" (id, order_id, merchant_id, amount, currency, method, status, vpa, card_network, card_last4, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        paymentId,
        dto.order_id,
        merchant.id,
        order.amount,
        order.currency,
        dto.method,
        "processing",
        dto.method === "upi" ? dto.vpa : null,
        dto.method === "card" ? detectCardNetwork(dto.card.number) : null,
        dto.method === "card" ? dto.card.number.slice(-4) : null,
        now,
        now,
      ]
    );

    const payment = result.rows[0];

    // Process payment asynchronously
    this.processPayment(payment.id, dto.method).catch(console.error);

    return payment;
  }

  async getPayment(paymentId, merchantId) {
    const db = await getDbClient();

    const result = await db.query(
      'SELECT * FROM "Payment" WHERE id = $1 AND merchant_id = $2',
      [paymentId, merchantId]
    );

    return result.rows[0] || null;
  }

  async getPaymentById(paymentId) {
    const db = await getDbClient();

    const result = await db.query('SELECT * FROM "Payment" WHERE id = $1', [
      paymentId,
    ]);

    return result.rows[0] || null;
  }

  async processPayment(paymentId, method) {
    const db = await getDbClient();

    // Get processing delay from env or use random 5-10 seconds
    const testMode = process.env.TEST_MODE === "true";
    let delay;
    if (testMode) {
      delay = parseInt(process.env.TEST_PROCESSING_DELAY) || 1000;
    } else {
      delay = Math.floor(Math.random() * 5000) + 5000; // 5-10 seconds
    }

    await new Promise((resolve) => setTimeout(resolve, delay));

    // Determine success/failure
    let isSuccess;
    if (testMode) {
      isSuccess = process.env.TEST_PAYMENT_SUCCESS !== "false";
    } else {
      // UPI: 90% success, Card: 95% success
      const successRate = method === "upi" ? 0.9 : 0.95;
      isSuccess = Math.random() < successRate;
    }

    const status = isSuccess ? "success" : "failed";
    const errorCode = isSuccess ? null : "PAYMENT_FAILED";
    const errorDescription = isSuccess
      ? null
      : "Payment could not be processed by the bank";

    // Update payment status
    const paymentResult = await db.query(
      'UPDATE "Payment" SET status = $1, error_code = $2, error_description = $3, updated_at = $4 WHERE id = $5 RETURNING order_id',
      [status, errorCode, errorDescription, new Date(), paymentId]
    );

    // If payment succeeded, update order status to "paid"
    if (isSuccess && paymentResult.rows[0]) {
      const orderId = paymentResult.rows[0].order_id;
      await db.query(
        'UPDATE "Order" SET status = $1, updated_at = $2 WHERE id = $3',
        ["paid", new Date(), orderId]
      );
      console.log(`Order ${orderId} marked as paid`);
    }

    console.log(`Payment ${paymentId} ${status}`);
  }
}
