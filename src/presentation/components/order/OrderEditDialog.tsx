import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { useCustomers } from '@/presentation/hooks/customers/useCustomers';
import type { Item, Order } from '@/domain/entities/order.entity';
import type {
  OrderEdit,
  UpdateOrderPayload,
} from '@/infrastructure/interfaces/edit-order-payload.interface';

export type OrderForm =
  | { type: 'data' }
  | { type: 'discount' }
  | { type: 'quantity'; item: Item };
interface Props {
  form: OrderForm;
  order: Order;
  pending: boolean;
  error: string;
  onClose: () => void;
  onSave: (edit: OrderEdit) => Promise<boolean>;
}

function CustomerOptions({ current }: { current: Order['customer'] }) {
  const { data } = useCustomers({ page: 1, limit: 100 });
  return (
    <>
      <NativeSelectOption value="">Sin cliente</NativeSelectOption>
      {current && (
        <NativeSelectOption value={current.id}>
          {current.displayName}
        </NativeSelectOption>
      )}
      {data?.results
        .filter((c) => c.id !== current?.id)
        .map((c) => (
          <NativeSelectOption key={c.id} value={c.id}>
            {c.displayName}
          </NativeSelectOption>
        ))}
    </>
  );
}

export function OrderEditDialog({
  form,
  order,
  pending,
  error,
  onClose,
  onSave,
}: Props) {
  const [original] = useState(order);
  const {
    register,
    handleSubmit,
    formState: { dirtyFields, isDirty },
  } = useForm({
    defaultValues: {
      customerId: original.customer?.id ?? '',
      email: original.email ?? '',
      phone: original.phone ?? '',
      note: original.note ?? '',
      discountAmount: original.discountAmount,
      discountReason: original.discountReason ?? '',
      quantity: form.type === 'quantity' ? String(form.item.quantity) : '',
    },
  });
  const title =
    form.type === 'data'
      ? 'Editar datos del pedido'
      : form.type === 'discount'
        ? 'Editar descuento'
        : `Cantidad de ${form.item.title}`;
  const submit = handleSubmit(async (values) => {
    if (pending || !isDirty) return;
    if (form.type === 'quantity') {
      await onSave({
        type: 'quantity',
        itemId: form.item.id,
        quantity: Number(values.quantity),
      });
      return;
    }
    const changes: UpdateOrderPayload = {};
    if (form.type === 'data') {
      for (const key of ['customerId', 'email', 'phone', 'note'] as const) {
        if (dirtyFields[key]) changes[key] = values[key].trim() || null;
      }
    } else {
      if (dirtyFields.discountAmount)
        changes.discountAmount = Number(values.discountAmount);
      if (dirtyFields.discountReason)
        changes.discountReason = values.discountReason.trim() || null;
    }
    await onSave({ type: 'update', changes });
  });
  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <fieldset disabled={pending} className="space-y-3">
            {form.type === 'data' && (
              <>
                <Field>
                  <FieldLabel htmlFor="customer">Cliente</FieldLabel>
                  <NativeSelect id="customer" {...register('customerId')}>
                    <CustomerOptions current={original.customer} />
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">Correo</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    maxLength={150}
                    {...register('email')}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="phone">Teléfono</FieldLabel>
                  <Input
                    id="phone"
                    type="tel"
                    maxLength={50}
                    {...register('phone')}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="note">Nota</FieldLabel>
                  <Textarea id="note" {...register('note')} />
                </Field>
              </>
            )}
            {form.type === 'discount' && (
              <>
                <Field>
                  <FieldLabel htmlFor="amount">Descuento (Bs)</FieldLabel>
                  <Input
                    id="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    {...register('discountAmount')}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="reason">Motivo del descuento</FieldLabel>
                  <Input
                    id="reason"
                    maxLength={250}
                    {...register('discountReason')}
                  />
                </Field>
              </>
            )}
            {form.type === 'quantity' && (
              <Field>
                <FieldLabel htmlFor="quantity">Cantidad final</FieldLabel>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  step="1"
                  max="2147483647"
                  required
                  {...register('quantity')}
                />
              </Field>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={onClose}
            >
              Volver
            </Button>
            <Button type="submit" disabled={pending || !isDirty}>
              {pending
                ? 'Guardando…'
                : form.type === 'data'
                  ? 'Guardar datos'
                  : 'Guardar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
