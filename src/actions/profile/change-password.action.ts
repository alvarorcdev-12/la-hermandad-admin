import { laHermandadApi } from '@/infrastructure/api/la-hermandad-api';
import type { UserDB } from '@/infrastructure/interfaces/auth-response.interface';

interface FormInputs {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const changePasswordAction = async (formInputs: FormInputs) => {
  const { confirmPassword: _, ...rest } = formInputs;
  try {
    const { data } = await laHermandadApi.patch<UserDB>('/users/me/password', {
      ...rest,
    });

    return data;
  } catch (error) {
    console.log({ error });
    throw new Error('Error en cambiar la contraseña');
  }
};
