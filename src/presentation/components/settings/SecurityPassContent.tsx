import { Lock } from 'lucide-react';
import { PasswordInput } from '@/components/auth/password-input';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useForm, useWatch } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { changePasswordAction } from '@/actions/profile/change-password.action';
import { toast } from '@/components/ui/toast';

interface FormInputs {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const SecurityPassContent = () => {
  const { control, register, reset, handleSubmit } = useForm<FormInputs>();

  const newPassword = useWatch({
    control,
    name: 'newPassword',
  });

  const mutation = useMutation({
    mutationFn: changePasswordAction,
    onSuccess: () => {
      toast.add({
        type: 'success',
        title: 'Contraseña actualizado',
      });
      reset();
    },
    onError: () => {
      toast.add({
        type: 'success',
        title: 'Error en actualizar contraseña',
        description: 'Intenta de nuevo',
      });
    },
  });

  const onSubmit = async (formInputs: FormInputs) => {
    await mutation.mutateAsync(formInputs);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuración de seguridad</CardTitle>
        <CardDescription>
          Administra la seguridad y autenticación de tu cuenta.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldSet>
            <FieldLegend>Contraseña</FieldLegend>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="currentPassword">
                  Contraseña actual
                </FieldLabel>
                <PasswordInput
                  id="currentPassword"
                  placeholder="Contraseña actual"
                  {...register('currentPassword', {
                    required: 'La contraseña actual es requerido',
                  })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="newPassword">Nueva contraseña</FieldLabel>
                <PasswordInput
                  id="newPassword"
                  placeholder="Nueva contraseña"
                  {...register('newPassword', {
                    required: 'La nueva contraseña es requerido',
                    minLength: {
                      value: 6,
                      message: 'La contraseña debe tener al menos 6 caracteres',
                    },
                  })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="confirmPassword">
                  Confirmar nueva contraseña
                </FieldLabel>
                <PasswordInput
                  id="confirmPassword"
                  placeholder="Confirmar nueva contraseña"
                  {...register('confirmPassword', {
                    validate: (value) =>
                      value === newPassword || 'La contraseña no coinciden',
                  })}
                />
              </Field>
              <Field orientation="horizontal" className="justify-end">
                <Button type="submit">
                  <Lock className="size-4" />
                  Actualizar contraseña
                </Button>
              </Field>
            </FieldGroup>
          </FieldSet>
        </form>
      </CardContent>
    </Card>
  );
};
