import { getPrisma } from '../config/database.js';

export async function authenticateApiKey(req, res, next) {
  try {
    const apiKey = req.headers['x-api-key'];
    const apiSecret = req.headers['x-api-secret'];

    if (!apiKey || !apiSecret) {
      res.status(401).json({
        error: {
          code: 'AUTHENTICATION_ERROR',
          description: 'Missing API credentials in headers',
        },
      });
      return;
    }

    const prisma = getPrisma();
    const merchant = await prisma.merchant.findUnique({
      where: { api_key: apiKey },
    });

    if (!merchant || merchant.api_secret !== apiSecret) {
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
          description: 'Merchant account is inactive',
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
        description: 'An unexpected error occurred',
      },
    });
  }
}
