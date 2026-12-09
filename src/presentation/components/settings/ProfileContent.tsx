import { useMutation, useQuery } from '@tanstack/react-query';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { toast } from '@/components/ui/toast';
import { ProfileForm } from '../profile/ProfileForm';

import { getProfileMeAction } from '@/actions/profile/get-profile-me.action';
import { getMyPosPinAction } from '@/actions/profile/get-my-pos-pin.action';

import type { User } from '@/domain/entities/user.entity';
import { updateProfileAction } from '@/actions/profile/update-profile.action';

export const ProfileContent = () => {
  const {
    data: user,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['user-me'],
    queryFn: getProfileMeAction,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const queryUserPin = useQuery({
    queryKey: ['user-me-pin'],
    queryFn: getMyPosPinAction,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: updateProfileAction,
  });

  const handleUpdateUser = async (
    userForm: Partial<User & { posPin: string }>,
  ) => {
    await mutation.mutateAsync(userForm, {
      onSuccess: () => {
        toast.add({
          type: 'success',
          title: 'Perfil guardado.',
        });
      },
      onError: () => {
        toast.add({
          type: 'error',
          title: 'Error en guardar datos.',
        });
      },
    });
  };

  if (isError) {
    return <h1>Datos no obtenidos</h1>;
  }

  if (isLoading || queryUserPin.isLoading) {
    return <p>Cargando datos...</p>;
  }

  if (!user || !queryUserPin.data?.pin) {
    return <h1>Datos no obtenidos</h1>;
  }

  const posPin = queryUserPin.data.pin;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Información del perfil</CardTitle>
        <CardDescription>
          Actualiza tu información personal y la configuración de tu perfil.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <ProfileForm user={user} onSubmit={handleUpdateUser} posPin={posPin} />
      </CardContent>
    </Card>
  );
};
