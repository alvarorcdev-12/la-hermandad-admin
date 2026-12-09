import type { Order } from '@/domain/entities/order.entity';
import type { OrderDB } from '../interfaces/orders-response.interface';

export class OrderMapper {
  static orderDBToEntity(orderDB: OrderDB): Order {
    return {
      ...orderDB,
      createdAt: new Date(orderDB.createdAt),
      updateAt: new Date(orderDB.updateAt),
      paidAt: orderDB.paidAt ? new Date(orderDB.paidAt) : null,
      closedAt: orderDB.closedAt ? new Date(orderDB.closedAt) : null,
      cancelledAt: orderDB.cancelledAt ? new Date(orderDB.cancelledAt) : null,
      customer: orderDB.customer
        ? {
            id: orderDB.customer.id,
            displayName: [orderDB.customer.firstName, orderDB.customer.lastName]
              .filter(Boolean)
              .join(' '),
            firstName: orderDB.customer.firstName,
            lastName: orderDB.customer.lastName,
            email: orderDB.customer.email,
            phone: orderDB.customer.phone,
            note: orderDB.customer.note,
            amountSpent: '0',
            lastOrder: null,
            numberOfOrders: 0,
            createdAt: new Date(orderDB.customer.createdAt),
            canDelete: false,
          }
        : null,
    };
  }

  static orderDBToEntityList(ordersDB: OrderDB[]) {
    return ordersDB.map(this.orderDBToEntity);
  }
}
