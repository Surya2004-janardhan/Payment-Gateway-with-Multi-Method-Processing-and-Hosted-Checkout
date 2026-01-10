import { getDbClient } from "../config/database.js";
import { generateOrderId } from "../utils/idGenerator.js";
import { validateAmount } from "../utils/validators.js";

export class OrderService {
  async createOrder(merchant, dto) {
    const db = await getDbClient();

    // Validate amount
    if (!validateAmount(dto.amount)) {
      throw new Error("VALIDATION_ERROR: amount must be at least 100");
    }

    const orderId = generateOrderId();
    const now = new Date();

    const result = await db.query(
      `INSERT INTO "Order" (id, merchant_id, amount, currency, receipt, notes, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        orderId,
        merchant.id,
        dto.amount,
        dto.currency || "INR",
        dto.receipt || null,
        dto.notes ? JSON.stringify(dto.notes) : null,
        "created",
        now,
        now,
      ]
    );

    return result.rows[0];
  }

  async getOrder(orderId, merchantId) {
    const db = await getDbClient();

    const result = await db.query(
      'SELECT * FROM "Order" WHERE id = $1 AND merchant_id = $2',
      [orderId, merchantId]
    );

    return result.rows[0] || null;
  }

  async getOrderById(orderId) {
    const db = await getDbClient();

    const result = await db.query('SELECT * FROM "Order" WHERE id = $1', [
      orderId,
    ]);

    return result.rows[0] || null;
  }
}
