import { getDataSource } from '../config/database';
import { Order } from '../models/Order';
import { Merchant } from '../models/Merchant';
import { generateOrderId } from '../utils/idGenerator';
import { validateAmount } from '../utils/validators';

export interface CreateOrderDto {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, any>;
}

export class OrderService {
  async createOrder(
    merchant: Merchant,
    dto: CreateOrderDto
  ): Promise<Order> {
    const dataSource = getDataSource();
    const orderRepository = dataSource.getRepository(Order);

    // Validate amount
    if (!validateAmount(dto.amount)) {
      throw new Error('VALIDATION_ERROR: amount must be at least 100');
    }

    const order = orderRepository.create({
      id: generateOrderId(),
      merchant_id: merchant.id,
      amount: dto.amount,
      currency: dto.currency || 'INR',
      receipt: dto.receipt,
      notes: dto.notes,
      status: 'created',
    });

    return await orderRepository.save(order);
  }

  async getOrder(orderId: string, merchantId: string): Promise<Order | null> {
    const dataSource = getDataSource();
    const orderRepository = dataSource.getRepository(Order);

    const order = await orderRepository.findOne({
      where: {
        id: orderId,
        merchant_id: merchantId,
      },
    });

    return order || null;
  }

  async getOrderById(orderId: string): Promise<Order | null> {
    const dataSource = getDataSource();
    const orderRepository = dataSource.getRepository(Order);

    return await orderRepository.findOne({
      where: { id: orderId },
    });
  }
}
