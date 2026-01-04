import { DataSource } from 'typeorm';
import { Merchant } from './models/Merchant';
import { Order } from './models/Order';
import { Payment } from './models/Payment';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'gateway_user',
  password: process.env.DB_PASSWORD || 'gateway_pass',
  database: process.env.DB_NAME || 'payment_gateway',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  entities: [Merchant, Order, Payment],
  migrations: ['src/migrations/*.ts'],
  migrationsRun: true,
});

export async function initializeDatabase(): Promise<void> {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('✓ Database connection established');
      
      // Run seed if needed
      await seedDatabase();
    }
  } catch (error) {
    console.error('✗ Database connection failed:', error);
    throw error;
  }
}

async function seedDatabase(): Promise<void> {
  const merchantRepository = AppDataSource.getRepository(Merchant);
  
  // Check if test merchant exists
  const existingMerchant = await merchantRepository.findOne({
    where: { email: 'test@example.com' }
  });
  
  if (!existingMerchant) {
    const testMerchant = merchantRepository.create({
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Test Merchant',
      email: 'test@example.com',
      api_key: 'key_test_abc123',
      api_secret: 'secret_test_xyz789',
      is_active: true,
    });
    
    await merchantRepository.save(testMerchant);
    console.log('✓ Test merchant seeded');
  }
}
