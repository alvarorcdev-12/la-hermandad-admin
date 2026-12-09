import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldDescription, FieldGroup } from '@/components/ui/field';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';

interface Props {
  open: boolean;
  className?: string;
  onOpenChange: (open: boolean) => void;

  onCancelOrder: (cancelReason: string) => void;
}

export const OrderCancelDialog = ({
  open,
  className,
  onOpenChange,
  onCancelOrder,
}: Props) => {
  const [cancelReason, setCancelReason] = useState('');

  const handleCancel = () => {
    if (!cancelReason) return;

    onCancelOrder(cancelReason);

    onOpenChange(false);
    setCancelReason('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form>
        <DialogContent className={className}>
          <DialogHeader>
            <DialogTitle>Razón de cancelación del pedido</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <InputGroup>
                <InputGroupTextarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
                <InputGroupAddon align="block-end">
                  <InputGroupText>{cancelReason.length}/5000</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>
                Indica el motivo de la cancelación del pedido.
              </FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" onClick={handleCancel}>
              Cancelar pedido
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
};
