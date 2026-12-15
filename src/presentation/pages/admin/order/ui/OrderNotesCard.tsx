import { useRef, useState } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldDescription } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';

interface Props {
  note?: string | null;
  setNote: (note: string) => void | Promise<boolean>;
  editable?: boolean;
  disabled?: boolean;
  error?: string;
}

export const OrderNotesCard = ({
  note,
  setNote,
  editable = true,
  disabled = false,
  error,
}: Props) => {
  const savedNote = note ?? '';
  const [open, setOpen] = useState(false);
  const [localNote, setLocalNote] = useState(savedNote);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const sending = useRef(false);

  async function handleSubmit() {
    if (
      sending.current ||
      disabled ||
      !editable ||
      localNote.trim() === savedNote
    )
      return;
    sending.current = true;
    setPending(true);
    setFailure('');
    try {
      if ((await setNote(localNote.trim())) !== false) setOpen(false);
    } catch {
      setFailure('No se pudo guardar la nota. Intenta nuevamente.');
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notas</CardTitle>
        <CardDescription className="whitespace-pre-wrap">
          {savedNote || 'Sin notas'}
        </CardDescription>
        {editable && (
          <CardAction>
            <Button
              variant="ghost"
              type="button"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label="Editar nota"
              disabled={disabled || pending}
              onClick={() => {
                setLocalNote(savedNote);
                setFailure('');
                setOpen(true);
              }}
            >
              <Pencil />
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {editable && (
        <Dialog
          open={open}
          onOpenChange={(value) => {
            if (!sending.current) setOpen(value);
          }}
        >
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>Editar nota</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field>
                <InputGroup>
                  <InputGroupTextarea
                    name="note"
                    aria-label="Nota del pedido"
                    value={localNote}
                    disabled={pending || disabled}
                    onChange={(event) => setLocalNote(event.target.value)}
                  />
                  <InputGroupAddon align="block-end">
                    <InputGroupText>
                      {localNote.length} caracteres
                    </InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>
                  Notas o comentarios sobre el pedido
                </FieldDescription>
              </Field>
              {(failure || error) && (
                <p role="alert" className="text-destructive">
                  {failure || error}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => setOpen(false)}
                >
                  Volver
                </Button>
                <Button
                  type="button"
                  disabled={
                    pending || disabled || localNote.trim() === savedNote
                  }
                  onClick={handleSubmit}
                >
                  {pending ? 'Guardando…' : 'Guardar nota'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};
