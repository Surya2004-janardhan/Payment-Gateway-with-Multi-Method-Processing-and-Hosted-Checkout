import { OrderService } from "../services/OrderService.js";
import { getDbClient } from "../config/database.js";

const orderService = new OrderService();

export async function createOrder(req, res) {
  try {
    const merchant = req.merchant;
    const { amount, currency, receipt, notes } = req.body;

    console.log(
      "Create order request - Merchant:",
      merchant?.id,
      "Body:",
      req.body
    );

    // Validate merchant
    if (!merchant) {
      res.status(401).json({
        error: {
          code: "AUTHENTICATION_ERROR",
          description: "Merchant not authenticated",
        },
      });
      return;
    }

    // Validate required fields
    if (amount === undefined || amount === null || amount === "") {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Amount is required",
        },
      });
    }

    // Validate amount is a valid number
    const parsedAmount = parseInt(amount);
    if (isNaN(parsedAmount)) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Amount must be a valid number",
        },
      });
    }

    // Validate amount is positive
    if (parsedAmount <= 0) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Amount must be greater than 0",
        },
      });
    }

    // Validate amount >= 100 paise (minimum 1 rupee)
    if (parsedAmount < 100) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Amount must be at least ₹1.00 (100 paise)",
        },
      });
    }

    const dto = {
      amount: parsedAmount,
      currency: currency || "INR",
      receipt,
      notes,
    };

    const order = await orderService.createOrder(merchant, dto);
    console.log("Order created successfully:", order.id);

    res.status(201).json({
      id: order.id,
      merchant_id: order.merchant_id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      notes: order.notes,
      status: order.status,
      created_at: order.created_at.toISOString(),
    });
  } catch (error) {
    console.error("Create order error:", error);

    if (error.message?.includes("VALIDATION_ERROR")) {
      const description = error.message.replace("VALIDATION_ERROR: ", "");
      res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description,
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

export async function getOrders(req, res) {
  try {
    const merchant = req.merchant;
    console.log("GET Orders request - Merchant:", merchant?.id);

    const dbClient = await getDbClient();

    const result = await dbClient.query(
      'SELECT id, merchant_id, amount, currency, receipt, notes, status, created_at, updated_at FROM "Order" WHERE merchant_id = $1 ORDER BY created_at DESC',
      [merchant.id]
    );

    const orders = result.rows;
    console.log("Found orders:", orders.length);

    const formattedOrders = orders.map((order) => ({
      id: order.id,
      merchant_id: order.merchant_id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      notes: order.notes,
      status: order.status,
      created_at: order.created_at.toISOString(),
      updated_at: order.updated_at.toISOString(),
    }));

    res.status(200).json({
      data: formattedOrders,
      total: formattedOrders.length,
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}

export async function getOrder(req, res) {
  try {
    const merchant = req.merchant;
    const { orderId } = req.params;

    const order = await orderService.getOrder(orderId, merchant.id);

    if (!order) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found",
        },
      });
      return;
    }

    res.status(200).json({
      id: order.id,
      merchant_id: order.merchant_id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      notes: order.notes,
      status: order.status,
      created_at: order.created_at.toISOString(),
      updated_at: order.updated_at.toISOString(),
    });
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}

export async function getOrderPublic(req, res) {
  try {
    const { orderId } = req.params;

    const dbClient = await getDbClient();

    const result = await dbClient.query(
      'SELECT id, amount, currency, status, created_at FROM "Order" WHERE id = $1',
      [orderId]
    );

    const order = result.rows[0];

    if (!order) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND_ERROR",
          description: "Order not found",
        },
      });
      return;
    }

    res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      status: order.status,
      created_at: order.created_at.toISOString(),
    });
  } catch (error) {
    console.error("Get order public error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        description: "An unexpected error occurred",
      },
    });
  }
}
