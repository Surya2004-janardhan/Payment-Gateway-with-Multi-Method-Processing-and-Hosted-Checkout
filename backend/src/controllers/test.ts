import { Request, Response } from 'express';
import { getDataSource } from '../config/database';
import { Merchant } from '../models/Merchant';

export async function getTestMerchant(req: Request, res: Response): Promise<void> {
  try {
    const dataSource = getDataSource();
    const merchantRepository = dataSource.getRepository(Merchant);
    const merchant = await merchantRepository.findOne({
      where: { id: '550e8400-e29b-41d4-a716-446655440000' },
    });

    if (!merchant) {
      res.status(404).json({
        error: {
          code: 'NOT_FOUND_ERROR',
          description: 'Test merchant not found',
        },
      });
      return;
    }

    res.status(200).json({
      id: merchant.id,
      email: merchant.email,
      api_key: merchant.api_key,
      seeded: true,
    });
  } catch (error) {
    console.error('Get test merchant error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        description: 'An unexpected error occurred',
      },
    });
  }
}
