import { getPrisma } from "../config/database.js";
import { generatePaymentId } from "../utils/idGenerator.js";
import {
  validateVPA,
  validateCardNumber,
  validateCardExpiry,
  detectCardNetwork,
} from "../utils/validators.js";

export class PaymentService {
  async createPayment(merchant, dto) {
    const prisma = getPrisma();

    // Verify order exists and belongs to merchant
    const order = await prisma.order.findFirst({
      where: {
        id: dto.order_id,
        merchant_id: merchant.id,
      },
    });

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

    // Create payment with processing status
    const payment = await prisma.payment.create({
      data: {
        id: generatePaymentId(),
        order_id: dto.order_id,
        merchant_id: merchant.id,
        amount: order.amount,
        currency: order.currency,
        method: dto.method,
        status: "processing",
        vpa: dto.method === "upi" ? dto.vpa : null,
        card_network:
          dto.method === "card" ? detectCardNetwork(dto.card.number) : null,
        card_last4: dto.method === "card" ? dto.card.number.slice(-4) : null,
      },
    });

    // Process payment asynchronously
    this.processPayment(payment.id, dto.method).catch(console.error);

    return payment;
  }

  async getPayment(paymentId, merchantId) {
    const prisma = getPrisma();

    return await prisma.payment.findFirst({
      where: {
        id: paymentId,
        merchant_id: merchantId,
      },
    });
  }

  async getPaymentById(paymentId) {
    const prisma = getPrisma();

    return await prisma.payment.findUnique({
      where: { id: paymentId },
    });
  }

  async processPayment(paymentId, method) {
    const prisma = getPrisma();

    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Simulate success/failure (90% success rate)
    const isSuccess = Math.random() < 0.9;

    const status = isSuccess ? "captured" : "failed";

    await prisma.payment.update({
      where: { id: paymentId },
      data: { status },
    });

    console.log(`Payment ${paymentId} ${status}`);
  }
}
