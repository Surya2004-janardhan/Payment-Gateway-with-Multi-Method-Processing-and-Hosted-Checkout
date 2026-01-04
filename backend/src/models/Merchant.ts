import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Order } from './Order';
import { Payment } from './Payment';

@Entity('merchants')
export class Merchant {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('varchar', { length: 255 })
  name!: string;

  @Column('varchar', { length: 255, unique: true })
  email!: string;

  @Column('varchar', { length: 64, unique: true })
  api_key!: string;

  @Column('varchar', { length: 64 })
  api_secret!: string;

  @Column('text', { nullable: true })
  webhook_url?: string;

  @Column('boolean', { default: true })
  is_active!: boolean;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToMany(() => Order, (order) => order.merchant)
  orders?: Order[];

  @OneToMany(() => Payment, (payment) => payment.merchant)
  payments?: Payment[];
}
