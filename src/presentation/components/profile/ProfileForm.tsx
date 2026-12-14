import { useForm } from 'react-hook-form';

import { Upload, Save, RotateCw } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/auth/password-input';

import { generatePosPinAction } from '@/actions/users/generate-pos-pin.action';
import { emailPattern, posPinPattern } from '@/utils/form-pattern';

import type { User } from '@/domain/entities/user.entity';
import { toast } from '@/components/ui/toast';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface FormInputs extends User {
  posPin?: string;
}

interface Props {
  user: User;
  posPin: string;
  onSubmit: (userForm: Partial<FormInputs>) => Promise<void>;
}

export const ProfileForm = ({ user, posPin, onSubmit }: Props) => {
  const {
    register,
    formState: { errors },
    setValue,
    handleSubmit,
  } = useForm<FormInputs>({
    defaultValues: {
      ...user,
      posPin: posPin,
    },
  });

  const onGeneratePosPin = async () => {
    const { pin } = await generatePosPinAction();
    setValue('posPin', pin);
    toast.add({
      title: 'PIN generado',
      type: 'success',
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <div className="flex items-center gap-6">
          <Avatar className="w-20 h-20">
            <AvatarImage src="/placeholder.svg?height=80&width=80" />
            <AvatarFallback className="text-lg">
              {user?.initials}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-2">
            <Button variant="outline" className="gap-2 bg-transparent">
              <Upload className="size-4" />
              Subir foto
            </Button>
            <p className="text-sm text-neutral-600">
              JPG, PNG or GIF. Max size 2MB.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field>
            <FieldLabel htmlFor="firstName">Nombre</FieldLabel>
            <Input
              id="firstName"
              {...register('firstName', {
                required: 'El nombre es obligatorio',
              })}
              aria-invalid={!!errors.firstName}
            />
            {errors.firstName && (
              <p className="text-sm text-destructive animate-in fade-in slide-in-from-top-1">
                {errors.firstName.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="lastName">Apellido</FieldLabel>
            <Input
              id="lastName"
              {...register('lastName', {
                required: 'El apellido es obligatorio',
              })}
              aria-invalid={!!errors.lastName}
            />
            {errors.lastName && (
              <p className="text-sm text-destructive animate-in fade-in slide-in-from-top-1">
                {errors.lastName.message}
              </p>
            )}
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
          <Input
            id="email"
            type="email"
            {...register('email', {
              required: 'El correo electrónico es obligatorio',
              pattern: emailPattern,
            })}
            aria-invalid={!!errors.email}
          />
          {errors.email && (
            <p className="text-sm text-destructive animate-in fade-in slide-in-from-top-1">
              {errors.email.message}
            </p>
          )}
        </Field>
        <Field>
          <FieldLabel>Numero de teléfono</FieldLabel>
          <Input
            id="phone"
            type="tel"
            {...register('phone')}
            aria-invalid={!!errors.posPin}
          />
          {errors.phone && (
            <p className="text-sm text-destructive animate-in fade-in slide-in-from-top-1">
              {errors.phone.message}
            </p>
          )}
        </Field>
        <Field>
          <FieldLabel>PIN de Punto de Venta</FieldLabel>
          <div className="flex items-center gap-2">
            <PasswordInput
              {...register('posPin', {
                pattern: posPinPattern,
              })}
              aria-invalid={!!errors.posPin}
            />
            {errors.posPin && (
              <p className="text-sm text-destructive animate-in fade-in slide-in-from-top-1">
                {errors.posPin.message}
              </p>
            )}
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={onGeneratePosPin}
                    >
                      <RotateCw />
                    </Button>
                  }
                />
                <TooltipContent>
                  <p>Generar nuevo PIN</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </Field>
        <Field orientation="horizontal" className="justify-end">
          <Button type="submit">
            <Save className="size-4" />
            Guardar cambios
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
};
