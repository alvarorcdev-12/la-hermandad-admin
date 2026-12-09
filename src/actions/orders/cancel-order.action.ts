import { laHermandadApi } from '@/infrastructure/api/la-hermandad-api';
import type { OrderDB } from '@/infrastructure/interfaces/orders-response.interface';

export const cancelOrderAction = async (payload: {
  id: string;
  reason: string;
}) => {
  try {
    const { data } = await laHermandadApi.post<OrderDB>(
      `/orders/${payload.id}/cancel`,
      { reason: payload.reason },
    );
    return data;
  } catch (error) {
    console.log({ error });
    throw new Error('No se pudo cancelar la orden');
  }
};
