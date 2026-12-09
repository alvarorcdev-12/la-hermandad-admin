import { laHermandadApi } from '@/infrastructure/api/la-hermandad-api';
import type { OrderDB } from '@/infrastructure/interfaces/orders-response.interface';
import { OrderMapper } from '@/infrastructure/mappers/order.mapper';

export const cancelOrderAction = async (payload: {
  id: string;
  reason: string;
}) => {
  const { data } = await laHermandadApi.post<OrderDB>(
    `/orders/${payload.id}/cancel`,
    { reason: payload.reason },
  );
  return OrderMapper.orderDBToEntity(data);
};
