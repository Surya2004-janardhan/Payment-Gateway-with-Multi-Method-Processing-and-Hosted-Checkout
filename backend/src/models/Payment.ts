import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Merchant } from './Merchant';
import { Order } from './Order';

@Entity('payments')
export class Payment {
  @PrimaryColumn('varchar', { length: 64 })
  id!: string;

  @Column('varchar', { length: 64 })
  order_id!: string;

  @Column('uuid')
  merchant_id!: string;

  @Column('integer')
  amount!: number;

  @Column('varchar', { length: 3, default: 'INR' })
  currency!: string;

  @Column('varchar', { length: 20 })
  method!: string;

  @Column('varchar', { length: 20, default: 'processing' })
  status!: string;

  @Column('varchar', { length: 255, nullable: true })
  vpa?: string;

  @Column('varchar', { length: 20, nullable: true })
  card_network?: string;

  @Column('varchar', { length: 4, nullable: true })
  card_last4?: string;

  @Column('varchar', { length: 50, nullable: true })
  error_code?: string;

  @Column('text', { nullable: true })
  error_description?: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order?: Order;

  @ManyToOne(() => Merchant, (merchant) => merchant.payments)
  @JoinColumn({ name: 'merchant_id' })
  merchant?: Merchant;
}
