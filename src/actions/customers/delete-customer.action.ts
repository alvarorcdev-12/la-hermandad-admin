import { laHermandadApi } from '@/infrastructure/api/la-hermandad-api';
import type { CustomerDB } from '@/infrastructure/interfaces/customers-response.interface';

export const deleteCustomerAction = async (id: string) => {
  try {
    await laHermandadApi.delete<CustomerDB>(`/customers/${id}`);
    return true;
  } catch (error) {
    console.log({ error });
    throw new Error('Error al eliminar el cliente');
  }
};
