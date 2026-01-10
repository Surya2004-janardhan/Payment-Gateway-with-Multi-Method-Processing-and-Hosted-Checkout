import { PaymentService } from "../services/PaymentService.js";
import { getDbClient } from "../config/database.js";

const paymentService = new PaymentService();

export async function createPayment(req, res) {
  try {
    const merchant = req.merchant;
    const { order_id, method, vpa, card } = req.body;

    if (!order_id) {
      res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "order_id is required",
        },
      });
      return;
    }

    if (!method || !["upi", "card"].includes(method)) {
      res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: 'method must be either "upi" or "card"',
        },
      });
      return;
    }

    let dto;

    if (method === "upi") {
      if (!vpa) {
        res.status(400).json({
          error: {
            code: "BAD_REQUEST_ERROR",
            description: "vpa is required for UPI payments",
          },
        });
        return;
      }
      dto = { order_id, method, vpa };
    } else {
      if (
        !card ||
        !card.number ||
        !card.expiry_month ||
        !card.expiry_year ||
        !card.cvv ||
        !card.holder_name
      ) {
        res.status(400).json({
          error: {
            code: "BAD_REQUEST_ERROR",
            description:
              "card object with all fields is required for card payments",
          },
        });
        return;
      }
      dto = { order_id, method, card };
    }

    const payment = await paymentService.createPayment(merchant, dto);

    if (method === "upi") {
      res.status(201).json({
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        vpa: payment.vpa,
        status: payment.status,
        created_at: payment.created_at.toISOString(),
      });
    } else {
      res.status(201).json({
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        card_network: payment.card_network,
        card_last4: payment.card_last4,
        status: payment.status,
        created_at: payment.created_at.toISOString(),
      });
    }
  } catch (error) {
    console.error("Create payment error:", error);

    if (error.message?.includes("NOT_FOUND_ERROR")) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found or does not belong to this merchant",
        },
      });
      return;
    }

    if (error.message?.includes("INVALID_VPA")) {
      res.status(400).json({
        error: {
          code: "INVALID_VPA",
          description: "VPA format invalid",
        },
      });
      return;
    }

    if (error.message?.includes("INVALID_CARD")) {
      res.status(400).json({
        error: {
          code: "INVALID_CARD",
          description: "Card validation failed",
        },
      });
      return;
    }

    if (error.message?.includes("EXPIRED_CARD")) {
      res.status(400).json({
        error: {
          code: "EXPIRED_CARD",
          description: "Card expiry date invalid",
        },
      });
      return;
    }

    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}

export async function getPayment(req, res) {
  try {
    const merchant = req.merchant;
    const { paymentId } = req.params;

    const payment = await paymentService.getPayment(paymentId, merchant.id);

    if (!payment) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Payment not found",
        },
      });
      return;
    }

    if (payment.method === "upi") {
      res.status(200).json({
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        vpa: payment.vpa,
        status: payment.status,
        created_at: payment.created_at.toISOString(),
        updated_at: payment.updated_at.toISOString(),
      });
    } else {
      res.status(200).json({
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        card_network: payment.card_network,
        card_last4: payment.card_last4,
        status: payment.status,
        created_at: payment.created_at.toISOString(),
        updated_at: payment.updated_at.toISOString(),
      });
    }
  } catch (error) {
    console.error("Get payment error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}

export async function createPaymentPublic(req, res) {
  try {
    const { order_id, method, vpa, card } = req.body;
    const db = await getDbClient();

    if (!order_id) {
      res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "order_id is required",
        },
      });
      return;
    }

    // Find order
    const orderResult = await db.query('SELECT * FROM "Order" WHERE id = $1', [
      order_id,
    ]);
    const order = orderResult.rows[0];

    if (!order) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found",
        },
      });
      return;
    }

    if (!method || !["upi", "card"].includes(method)) {
      res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: 'method must be either "upi" or "card"',
        },
      });
      return;
    }

    // Create a temporary merchant object for payment service
    const tempMerchant = { id: order.merchant_id };

    let dto;

    if (method === "upi") {
      if (!vpa) {
        res.status(400).json({
          error: {
            code: "BAD_REQUEST_ERROR",
            description: "vpa is required for UPI payments",
          },
        });
        return;
      }
      dto = { order_id, method, vpa };
    } else {
      if (
        !card ||
        !card.number ||
        !card.expiry_month ||
        !card.expiry_year ||
        !card.cvv ||
        !card.holder_name
      ) {
        res.status(400).json({
          error: {
            code: "BAD_REQUEST_ERROR",
            description:
              "card object with all fields is required for card payments",
          },
        });
        return;
      }
      dto = { order_id, method, card };
    }

    const payment = await paymentService.createPayment(tempMerchant, dto);

    if (method === "upi") {
      res.status(201).json({
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        vpa: payment.vpa,
        status: payment.status,
        created_at: payment.created_at.toISOString(),
      });
    } else {
      res.status(201).json({
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        card_network: payment.card_network,
        card_last4: payment.card_last4,
        status: payment.status,
        created_at: payment.created_at.toISOString(),
      });
    }
  } catch (error) {
    console.error("Create payment public error:", error);

    if (error.message?.includes("NOT_FOUND_ERROR")) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found",
        },
      });
      return;
    }

    if (error.message?.includes("INVALID_VPA")) {
      res.status(400).json({
        error: {
          code: "INVALID_VPA",
          description: "VPA format invalid",
        },
      });
      return;
    }

    if (error.message?.includes("INVALID_CARD")) {
      res.status(400).json({
        error: {
          code: "INVALID_CARD",
          description: "Card validation failed",
        },
      });
      return;
    }

    if (error.message?.includes("EXPIRED_CARD")) {
      res.status(400).json({
        error: {
          code: "EXPIRED_CARD",
          description: "Card expiry date invalid",
        },
      });
      return;
    }

    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}

// Public endpoint for checking payment status (no auth required)
export async function getPaymentPublic(req, res) {
  try {
    const { paymentId } = req.params;
    const db = await getDbClient();

    const result = await db.query(
      'SELECT id, order_id, amount, currency, method, status, vpa, card_network, card_last4, error_code, error_description, created_at, updated_at FROM "Payment" WHERE id = $1',
      [paymentId]
    );

    const payment = result.rows[0];

    if (!payment) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Payment not found",
        },
      });
      return;
    }

    // Return payment info (safe for public consumption)
    res.status(200).json({
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      status: payment.status,
      ...(payment.method === "upi" && { vpa: payment.vpa }),
      ...(payment.method === "card" && {
        card_network: payment.card_network,
        card_last4: payment.card_last4,
      }),
      ...(payment.status === "failed" && {
        error_code: payment.error_code,
        error_description: payment.error_description,
      }),
      created_at: payment.created_at.toISOString(),
      updated_at: payment.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Get payment public error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}
