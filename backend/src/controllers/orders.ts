import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { OrderService, CreateOrderDto } from '../services/OrderService';
import { AppDataSource } from '../config/database';
import { Merchant } from '../models/Merchant';

const orderService = new OrderService();

export async function createOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const merchant = req.merchant as Merchant;
    const { amount, currency, receipt, notes } = req.body;

    // Validate required fields
    if (amount === undefined || amount === null) {
      res.status(400).json({
        error: {
          code: 'BAD_REQUEST_ERROR',
          description: 'amount is required',
        },
      });
      return;
    }

    const dto: CreateOrderDto = {
      amount,
      currency,
      receipt,
      notes,
    };

    const order = await orderService.createOrder(merchant, dto);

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
  } catch (error: any) {
    console.error('Create order error:', error);

    if (error.message?.includes('VALIDATION_ERROR')) {
      const description = error.message.replace('VALIDATION_ERROR: ', '');
      res.status(400).json({
        error: {
          code: 'BAD_REQUEST_ERROR',
          description,
        },
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'An unexpected error occurred',
      },
    });
  }
}

export async function getOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const merchant = req.merchant as Merchant;
    const { orderId } = req.params;

    const order = await orderService.getOrder(orderId, merchant.id);

    if (!order) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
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
    console.error('Get order error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'An unexpected error occurred',
      },
    });
  }
}

export async function getOrderPublic(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { orderId } = req.params;

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
        },
      });
      return;
    }

    res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      status: order.status,
    });
  } catch (error) {
    console.error('Get order public error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'An unexpected error occurred',
      },
    });
  }
}
