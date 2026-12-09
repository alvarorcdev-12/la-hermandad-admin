import { laHermandadApi } from '@/infrastructure/api/la-hermandad-api';
import type { UserDB } from '@/infrastructure/interfaces/auth-response.interface';

export const changeStatusAction = async (id: string) => {
  try {
    const { data } = await laHermandadApi.patch<UserDB>(`/users/${id}/status`);
    return data;
  } catch (error) {
    console.log({ error });
    throw new Error('Error en cambiar el estado del usuario.');
  }
};
