import { laHermandadApi } from '@/infrastructure/api/la-hermandad-api';
import type { UserDB } from '@/infrastructure/interfaces/auth-response.interface';

export const getProfileMeAction = async () => {
  try {
    const { data } = await laHermandadApi.get<UserDB>(`/users/me`);
    return data;
  } catch (error) {
    console.log({ error });
    throw new Error(`Erro en obtener datos para el perfil`);
  }
};
