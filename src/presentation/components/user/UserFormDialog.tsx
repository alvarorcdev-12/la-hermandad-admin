import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/auth/password-input';

import { generatePosPinAction } from '@/actions/users/generate-pos-pin.action';

import { emailPattern, posPinPattern } from '@/utils/form-pattern';

import type { User } from '@/domain/entities/user.entity';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface Props {
  className?: string;
  open: boolean;

  user: User;
  posPin: string;

  onOpenChange: (value: boolean) => void;
  onSubmit: (userForm: Partial<User & { posPin: string }>) => Promise<void>;
}

interface FormInputs extends User {
  posPin?: string;
}

export const UserFormDialog = ({
  className,
  open,
  user,
  posPin,
  onOpenChange,
  onSubmit,
}: Props) => {
  const {
    register,
    reset,
    formState: { errors },
    setValue,
    handleSubmit,
  } = useForm<FormInputs>({
    defaultValues: { ...user, posPin },
    mode: 'onChange',
  });

  const onGeneratePosPin = async () => {
    const { pin } = await generatePosPinAction();
    setValue('posPin', pin);
  };

  useEffect(() => {
    reset({
      ...user,
      posPin,
    });
  }, [user, posPin, reset, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className={className}>
          <DialogHeader>
            <DialogTitle>Editar usuario</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel>Nombre</FieldLabel>
                <Input
                  aria-invalid={!!errors.firstName}
                  type="text"
                  {...register('firstName', {
                    required: 'El nombre es requerido',
                  })}
                />
                {errors.firstName && (
                  <p className="text-xs text-destructive animate-in fade-in slide-in-from-top-1">
                    {errors.firstName.message}
                  </p>
                )}
              </Field>
              <Field>
                <FieldLabel>Apellido</FieldLabel>
                <Input
                  type="text"
                  {...register('lastName', {
                    required: 'El apellido es requerido',
                  })}
                  aria-invalid={!!errors.lastName}
                />
                {errors.lastName && (
                  <p className="text-xs text-destructive animate-in fade-in slide-in-from-top-1">
                    {errors.lastName.message}
                  </p>
                )}
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel>Correo electrónico (opcional)</FieldLabel>
                <Input
                  type="text"
                  {...register('email', {
                    pattern: emailPattern,
                  })}
                  aria-invalid={!!errors.email}
                />
                {errors.email && (
                  <p className="text-xs text-destructive animate-in fade-in slide-in-from-top-1">
                    {errors.email.message}
                  </p>
                )}
              </Field>
              <Field>
                <FieldLabel>Numero de teléfono (opcional)</FieldLabel>
                <Input type="text" {...register('phone')} />
                {errors.phone && (
                  <p className="text-xs text-destructive animate-in fade-in slide-in-from-top-1">
                    {errors.phone.message}
                  </p>
                )}
              </Field>
            </div>
            <Field>
              <FieldLabel>PIN de Punto de Venta</FieldLabel>
              <div className="flex items-center gap-2">
                <PasswordInput
                  {...register('posPin', {
                    required: 'El PIN es requerido',
                    pattern: posPinPattern,
                  })}
                  aria-invalid={!!errors.posPin}
                />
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
              {errors.posPin && (
                <p className="text-xs text-destructive animate-in fade-in slide-in-from-top-1">
                  {errors.posPin.message}
                </p>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" onClick={handleSubmit(onSubmit)}>
              Listo
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
};
