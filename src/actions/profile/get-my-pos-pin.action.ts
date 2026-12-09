import { laHermandadApi } from '@/infrastructure/api/la-hermandad-api';

export const getMyPosPinAction = async (): Promise<{ pin: string }> => {
  try {
    const { data } = await laHermandadApi.get<{ pin: string }>(
      `/users/me/pos-pin`,
    );
    return data;
  } catch (error) {
    console.log({ error });
    throw new Error(`Error al obtener el pin POS`);
  }
};
