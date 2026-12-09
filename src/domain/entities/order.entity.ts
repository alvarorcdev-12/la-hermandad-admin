import type { Customer } from './customer.entity';

export interface Order {
  id: string;
  number: number;
  name: string;
  itemCount: number;
  subtotalPrice: string;
  discountAmount: string;
  discountReason: string | null;
  totalPrice: string;
  email: string | null;
  phone: string | null;
  note: string | null;
  financialStatus: string;
  status: string;
  cancelledAt: Date | null;
  cancelReason: string | null;
  closedAt: Date | null;
  paidAt: Date | null;
  createdAt: Date;
  updateAt: Date;
  items: Item[];
  customer: Customer | null;
}

export interface Item {
  id: string;
  productId: string;
  title: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  sku: string | null;
}
