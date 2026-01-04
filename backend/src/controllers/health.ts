import { Request, Response } from 'express';
import { getDataSource } from '../config/database';

export async function healthCheck(req: Request, res: Response): Promise<void> {
  try {
    // Check database connection
    const dataSource = getDataSource();
    const isConnected = dataSource && dataSource.isInitialized;
    const dbStatus = isConnected ? 'connected' : 'disconnected';

    res.status(200).json({
      status: 'healthy',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(200).json({
      status: 'healthy',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
}
