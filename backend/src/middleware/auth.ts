import { Request, Response, NextFunction } from 'express';
import { getDataSource } from '../config/database';
import { Merchant } from '../models/Merchant';

export interface AuthenticatedRequest extends Request {
  merchant?: Merchant;
}

export async function authenticateApiKey(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    const apiSecret = req.headers['x-api-secret'] as string;

    if (!apiKey || !apiSecret) {
      res.status(401).json({
        error: {
          code: 'AUTHENTICATION_ERROR',
          description: 'Missing API credentials in headers',
        },
      });
      return;
    }

    const dataSource = getDataSource();
    const merchantRepository = dataSource.getRepository(Merchant);
    const merchant = await merchantRepository.findOne({
      where: {
        api_key: apiKey,
        api_secret: apiSecret,
      },
    });

    if (!merchant) {
      res.status(401).json({
        error: {
          code: 'AUTHENTICATION_ERROR',
          description: 'Invalid API credentials',
        },
      });
      return;
    }

    if (!merchant.is_active) {
      res.status(401).json({
        error: {
          code: 'AUTHENTICATION_ERROR',
          description: 'Merchant account is not active',
        },
      });
      return;
    }

    req.merchant = merchant;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'An unexpected error occurred during authentication',
      },
    });
  }
}
