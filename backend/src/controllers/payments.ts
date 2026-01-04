import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { PaymentService, CreatePaymentDto } from '../services/PaymentService';
import { Merchant } from '../models/Merchant';
import { getDataSource } from '../config/database';

const paymentService = new PaymentService();

export async function createPayment(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const merchant = req.merchant as Merchant;
    const { order_id, method, vpa, card } = req.body;

    if (!order_id) {
      res.status(400).json({
        error: {
          code: 'BAD_REQUEST_ERROR',
          description: 'order_id is required',
        },
      });
      return;
    }

    if (!method || !['upi', 'card'].includes(method)) {
      res.status(400).json({
        error: {
          code: 'BAD_REQUEST_ERROR',
          description: 'method must be either "upi" or "card"',
        },
      });
      return;
    }

    let dto: CreatePaymentDto;

    if (method === 'upi') {
      if (!vpa) {
        res.status(400).json({
          error: {
            code: 'BAD_REQUEST_ERROR',
            description: 'vpa is required for UPI payments',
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
            code: 'BAD_REQUEST_ERROR',
            description: 'card object with all fields is required for card payments',
          },
        });
        return;
      }
      dto = { order_id, method, card };
    }

    const payment = await paymentService.createPayment(merchant, dto);

    if (method === 'upi') {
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
  } catch (error: any) {
    console.error('Create payment error:', error);

    if (error.message?.includes('NOT_FOUND_ERROR')) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found or does not belong to this merchant',
        },
      });
      return;
    }

    if (error.message?.includes('INVALID_VPA')) {
      res.status(400).json({
        error: {
          code: 'INVALID_VPA',
          description: 'VPA format invalid',
        },
      });
      return;
    }

    if (error.message?.includes('INVALID_CARD')) {
      res.status(400).json({
        error: {
          code: 'INVALID_CARD',
          description: 'Card validation failed',
        },
      });
      return;
    }

    if (error.message?.includes('EXPIRED_CARD')) {
      res.status(400).json({
        error: {
          code: 'EXPIRED_CARD',
          description: 'Card expiry date invalid',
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

export async function getPayment(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const merchant = req.merchant as Merchant;
    const { paymentId } = req.params;

    const payment = await paymentService.getPayment(paymentId, merchant.id);

    if (!payment) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Payment not found',
        },
      });
      return;
    }

    const response: any = {
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      status: payment.status,
      created_at: payment.created_at.toISOString(),
      updated_at: payment.updated_at.toISOString(),
    };

    if (payment.method === 'upi') {
      response.vpa = payment.vpa;
    } else {
      response.card_network = payment.card_network;
      response.card_last4 = payment.card_last4;
    }

    if (payment.status === 'failed') {
      response.error_code = payment.error_code;
      response.error_description = payment.error_description;
    }

    res.status(200).json(response);
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'An unexpected error occurred',
      },
    });
  }
}

export async function createPaymentPublic(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { order_id, method, vpa, card } = req.body;

    if (!order_id) {
      res.status(400).json({
        error: {
          code: 'BAD_REQUEST_ERROR',
          description: 'order_id is required',
        },
      });
      return;
    }

    // Verify order exists
    const paymentService = new PaymentService();
    const order = await paymentService.getPaymentById(order_id);
    if (!order) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Order not found',
        },
      });
      return;
    }

    // Get merchant for order
    const dataSource = getDataSource();
    const merchantRepo = dataSource.getRepository(Merchant);
    const merchant = await merchantRepo.findOne({
      where: { id: (order as any).merchant_id },
    });

    if (!merchant) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Merchant not found',
        },
      });
      return;
    }

    // Set merchant in request
    req.merchant = merchant;

    // Call regular createPayment handler
    await createPayment(req, res);
  } catch (error) {
    console.error('Create payment public error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'An unexpected error occurred',
      },
    });
  }
}
