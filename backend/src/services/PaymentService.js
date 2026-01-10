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
      throw new Error(
        "NOT_FOUND_ERROR: Order not found or does not belong to this merchant"
      );
    }

    // Validate payment method
    if (dto.method === "upi") {
      if (!validateVPA(dto.vpa)) {
        throw new Error("INVALID_VPA: VPA format invalid");
      }
    } else if (dto.method === "card") {
      if (!validateCardNumber(dto.card.number)) {
        throw new Error("INVALID_CARD: Card validation failed");
      }

      if (!validateCardExpiry(dto.card.expiry_month, dto.card.expiry_year)) {
        throw new Error("EXPIRED_CARD: Card expiry date invalid");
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

    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Simulate success/failure (90% success rate)
    const isSuccess = Math.random() < 0.9;

    const status = isSuccess ? "captured" : "failed";

    await db.query(
      'UPDATE "Payment" SET status = $1, updated_at = $2 WHERE id = $3',
      [status, new Date(), paymentId]
    );

    console.log(`Payment ${paymentId} ${status}`);
  }
}
