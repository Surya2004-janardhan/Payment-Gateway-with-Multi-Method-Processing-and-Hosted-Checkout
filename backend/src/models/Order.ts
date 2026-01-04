import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Merchant } from './Merchant';
import { Payment } from './Payment';

@Entity('orders')
export class Order {
  @PrimaryColumn('varchar', { length: 64 })
  id!: string;

  @Column('uuid')
  merchant_id!: string;

  @Column('integer')
  amount!: number;

  @Column('varchar', { length: 3, default: 'INR' })
  currency!: string;

  @Column('varchar', { length: 255, nullable: true })
  receipt?: string;

  @Column('jsonb', { nullable: true })
  notes?: Record<string, any>;

  @Column('varchar', { length: 20, default: 'created' })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => Merchant, (merchant) => merchant.orders)
  @JoinColumn({ name: 'merchant_id' })
  merchant?: Merchant;

  @OneToMany(() => Payment, (payment) => payment.order)
  payments?: Payment[];
}
