import { getPrisma } from "../config/database.js";
import { generateOrderId } from "../utils/idGenerator.js";
import { validateAmount } from "../utils/validators.js";

export class OrderService {
  async createOrder(merchant, dto) {
    const prisma = getPrisma();

    // Validate amount
    if (!validateAmount(dto.amount)) {
      throw new Error("VALIDATION_ERROR: amount must be at least 100");
    }

    const order = await prisma.order.create({
      data: {
        id: generateOrderId(),
        merchant_id: merchant.id,
        amount: dto.amount,
        currency: dto.currency || "INR",
        receipt: dto.receipt,
        notes: dto.notes,
        status: "created",
      },
    });

    return order;
  }

  async getOrder(orderId, merchantId) {
    const prisma = getPrisma();

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        merchant_id: merchantId,
      },
    });

    return order || null;
  }

  async getOrderById(orderId) {
    const prisma = getPrisma();

    return await prisma.order.findUnique({
      where: { id: orderId },
    });
  }
}
