import { getDataSource } from '../config/database';
import { Payment } from '../models/Payment';
import { Order } from '../models/Order';
import { Merchant } from '../models/Merchant';
import { generatePaymentId } from '../utils/idGenerator';
import {
  validateVPA,
  validateCardNumber,
  validateCardExpiry,
  detectCardNetwork,
} from '../utils/validators';

export interface UPIPaymentDto {
  order_id: string;
  method: 'upi';
  vpa: string;
}

export interface CardPaymentDto {
  order_id: string;
  method: 'card';
  card: {
    number: string;
    expiry_month: string;
    expiry_year: string;
    cvv: string;
    holder_name: string;
  };
}

export type CreatePaymentDto = UPIPaymentDto | CardPaymentDto;

export class PaymentService {
  async createPayment(
    merchant: Merchant,
    dto: CreatePaymentDto
  ): Promise<Payment> {
    const dataSource = getDataSource();
    const paymentRepository = dataSource.getRepository(Payment);
    const orderRepository = dataSource.getRepository(Order);

    // Verify order exists and belongs to merchant
    const order = await orderRepository.findOne({
      where: {
        id: dto.order_id,
        merchant_id: merchant.id,
      },
    });

    if (!order) {
      throw new Error('NOT_FOUND_ERROR: Order not found or does not belong to this merchant');
    }

    // Validate payment method
    if (dto.method === 'upi') {
      if (!validateVPA(dto.vpa)) {
        throw new Error('INVALID_VPA: VPA format invalid');
      }
    } else if (dto.method === 'card') {
      if (!validateCardNumber(dto.card.number)) {
        throw new Error('INVALID_CARD: Card validation failed');
      }

      if (!validateCardExpiry(dto.card.expiry_month, dto.card.expiry_year)) {
        throw new Error('EXPIRED_CARD: Card expiry date invalid');
      }
    }

    // Create payment with processing status
    const payment = paymentRepository.create({
      id: generatePaymentId(),
      order_id: dto.order_id,
      merchant_id: merchant.id,
      amount: order.amount,
      currency: order.currency,
      method: dto.method,
      status: 'processing',
      vpa: dto.method === 'upi' ? dto.vpa : undefined,
      card_network: dto.method === 'card' ? detectCardNetwork(dto.card.number) : undefined,
      card_last4: dto.method === 'card' ? dto.card.number.slice(-4) : undefined,
    });

    const savedPayment = await paymentRepository.save(payment);

    // Process payment asynchronously
    this.processPayment(savedPayment.id, dto.method).catch(console.error);

    return savedPayment;
  }

  async getPayment(paymentId: string, merchantId: string): Promise<Payment | null> {
    const dataSource = getDataSource();
    const paymentRepository = dataSource.getRepository(Payment);

    return await paymentRepository.findOne({
      where: {
        id: paymentId,
        merchant_id: merchantId,
      },
    });
  }

  async getPaymentById(paymentId: string): Promise<Payment | null> {
    const dataSource = getDataSource();
    const paymentRepository = dataSource.getRepository(Payment);

    return await paymentRepository.findOne({
      where: { id: paymentId },
    });
  }

  private async processPayment(paymentId: string, method: string): Promise<void> {
    try {
      const dataSource = getDataSource();
      const paymentRepository = dataSource.getRepository(Payment);

      // Get test mode settings
      const testMode = process.env.TEST_MODE === 'true';
      const testPaymentSuccess = process.env.TEST_PAYMENT_SUCCESS !== 'false';
      const testProcessingDelay = parseInt(process.env.TEST_PROCESSING_DELAY || '1000');

      // Calculate delay
      let delay: number;
      if (testMode) {
        delay = testProcessingDelay;
      } else {
        const min = parseInt(process.env.PROCESSING_DELAY_MIN || '5000');
        const max = parseInt(process.env.PROCESSING_DELAY_MAX || '10000');
        delay = Math.floor(Math.random() * (max - min + 1)) + min;
      }

      // Wait for processing delay
      await new Promise((resolve) => setTimeout(resolve, delay));

      // Determine success/failure
      let isSuccess: boolean;
      if (testMode) {
        isSuccess = testPaymentSuccess;
      } else {
        const successRate = method === 'upi'
          ? parseFloat(process.env.UPI_SUCCESS_RATE || '0.90')
          : parseFloat(process.env.CARD_SUCCESS_RATE || '0.95');
        isSuccess = Math.random() < successRate;
      }

      // Update payment status
      const payment = await paymentRepository.findOne({
        where: { id: paymentId },
      });

      if (payment) {
        if (isSuccess) {
          payment.status = 'success';
        } else {
          payment.status = 'failed';
          payment.error_code = method === 'upi' ? 'UPI_FAILED' : 'CARD_DECLINED';
          payment.error_description = method === 'upi'
            ? 'UPI payment was declined by the bank'
            : 'Card was declined by the payment processor';
        }
        payment.updated_at = new Date();
        await paymentRepository.save(payment);
      }
    } catch (error) {
      console.error('Payment processing error:', error);
    }
  }
}
