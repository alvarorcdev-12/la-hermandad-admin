import { useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import {
  ChevronDown,
  CircleX,
  ClipboardPen,
  Ellipsis,
  Image,
  X,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { toast } from '@/components/ui/toast';
import { getOrderByIdAction } from '@/actions/orders/get-order-by-id.action';
import { cancelOrderAction } from '@/actions/orders/cancel-order.action';
import { editOrderAction } from '@/actions/orders/edit-order.action';
import type { Item } from '@/domain/entities/order.entity';
import type { OrderEdit } from '@/infrastructure/interfaces/edit-order-payload.interface';
import { AdminTitle } from '@/presentation/components/admin/AdminTitle';
import { OrderCancelDialog } from '@/presentation/components/order/OrderCancelDialog';
import {
  OrderEditDialog,
  type OrderForm,
} from '@/presentation/components/order/OrderEditDialog';
import { ProductPickerDialog } from '@/presentation/components/order/ProductPickerDialog';
import { OrderStatusBadge } from '@/presentation/components/orders/OrderStatusBadge';
import { OrderFinancialStatusBadge } from '@/presentation/components/orders/OrderFinancialStatusBadge';
import { CustomConfirmDialog } from '@/presentation/components/shared/CustomConfirmDialog';
import { LoadingScreen } from '@/presentation/components/shared/LoadingScreen';
import { Formatter } from '@/utils/formatter';
import { OrderTotalsCard } from './ui/OrderTotalsCard';
import { OrderNotesCard } from './ui/OrderNotesCard';

type Operation =
  | OrderForm
  | { type: 'add' | 'cancel' }
  | { type: 'remove'; item: Item };
type Command = OrderEdit | { type: 'cancel'; reason: string };

export default function EditOrderPage() {
  const { id } = useParams();
  return id ? (
    <OrderDetail key={id} id={id} />
  ) : (
    <Navigate to="/admin/orders" replace />
  );
}

function OrderDetail({ id }: { id: string }) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const key = ['order', { id }];
  const query = useQuery({
    queryKey: key,
    queryFn: () => getOrderByIdAction(id),
    retry: false,
  });
  const [operation, setOperation] = useState<Operation | null>(null);
  const [error, setError] = useState('');
  const sending = useRef(false);
  const mutation = useMutation({
    mutationFn: async (command: Command) =>
      command.type === 'cancel'
        ? cancelOrderAction({ id, reason: command.reason })
        : editOrderAction(id, command),
  });
  const order = query.data;
  const editable =
    order?.status === 'OPEN' && order.financialStatus === 'PENDING';
  const busy = mutation.isPending;
  function open(next: Operation | null) {
    if (sending.current) return;
    setError('');
    setOperation(next);
  }
  async function save(command: Command) {
    if (!editable || sending.current) return false;
    sending.current = true;
    setError('');
    try {
      const updated = await mutation.mutateAsync(command);
      await client.cancelQueries({ queryKey: key });
      client.setQueryData(key, updated);
      setOperation(null);
      await Promise.all(
        ['orders', 'orders-stats', 'products', 'product'].map((k) =>
          client.invalidateQueries({ queryKey: [k] }),
        ),
      );
      toast.add({
        type: 'success',
        title:
          command.type === 'cancel' ? 'Pedido cancelado' : 'Pedido actualizado',
      });
      if (command.type === 'cancel') navigate('/admin/orders');
      return true;
    } catch (e) {
      const message = isAxiosError(e) ? e.response?.data?.message : undefined;
      const text = Array.isArray(message)
        ? message.join(' · ')
        : typeof message === 'string'
          ? message
          : 'No se pudo guardar el cambio.';
      setError(text);
      toast.add({ type: 'error', title: text });
      const fresh = await query.refetch();
      if (
        fresh.data?.status !== 'OPEN' ||
        fresh.data.financialStatus !== 'PENDING'
      )
        setOperation(null);
      return false;
    } finally {
      sending.current = false;
    }
  }

  if (!order)
    return query.isLoading ? (
      <LoadingScreen />
    ) : (
      <Navigate to="/admin/orders" replace />
    );
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex gap-5 items-center">
          <div className="flex flex-col gap-0.5">
            <AdminTitle
              title={order.name}
              Icon={ClipboardPen}
              prevHref="/admin/orders"
            />
            <p className="text-xs text-muted-foreground">
              Actualizado {Formatter.dateTime(order.updateAt)}
            </p>
          </div>
          <div className="flex gap-2">
            <OrderStatusBadge status={order.status} />
            <OrderFinancialStatusBadge status={order.financialStatus} />
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" size="sm">
                Acciones
                <ChevronDown />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-auto">
            <DropdownMenuItem
              variant="destructive"
              disabled={!editable || busy}
              onClick={() => open({ type: 'cancel' })}
            >
              <CircleX />
              Cancelar pedido
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-8 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Productos</CardTitle>
              {editable && (
                <CardAction>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => open({ type: 'add' })}
                  >
                    Agregar productos
                  </Button>
                </CardAction>
              )}
            </CardHeader>
            <CardContent className="divide-y">
              <div className="border rounded-md">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 border-b last:border-b-0"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center rounded-sm border w-9 h-9 dark:bg-muted">
                        <Image className="text-muted-foreground size-4" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <p
                          // to={`/admin/products/${product.id}`}
                          className="font-medium leading-none hover:underline"
                        >
                          {item.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} × {Formatter.currency(item.unitPrice)}
                        </p>
                      </div>
                    </div>

                    <strong>{Formatter.currency(item.totalPrice)}</strong>
                    {editable && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => open({ type: 'quantity', item })}
                        >
                          Cambiar cantidad
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground"
                          onClick={() => open({ type: 'remove', item })}
                        >
                          <X />
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <OrderTotalsCard
            subtotalPrice={order.subtotalPrice}
            totalPrice={order.totalPrice}
            itemsCount={order.itemCount}
            discountAmount={order.discountAmount}
            discountReason={order.discountReason}
            action={
              editable && (
                <CardAction>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => open({ type: 'discount' })}
                  >
                    Editar descuento
                  </Button>
                </CardAction>
              )
            }
          />
        </div>
        <div className="md:col-span-4 space-y-5">
          <OrderNotesCard note={order.note} setNote={() => {}} />
          <Card>
            <CardHeader>
              <CardTitle>Datos del pedido</CardTitle>
              {editable && (
                <CardAction>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          type="button"
                          size="icon-sm"
                          className="text-muted-foreground"
                        >
                          <Ellipsis />
                        </Button>
                      }
                    />
                    <DropdownMenuContent className="w-auto" align="start">
                      <DropdownMenuItem onClick={() => open({ type: 'data' })}>
                        Editar información de contacto
                      </DropdownMenuItem>
                      {/* <DropdownMenuItem variant="destructive">
                        Eliminar cliente
                      </DropdownMenuItem> */}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardAction>
              )}
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-blue-600 dark:text-blue-400">
                    {order.customer?.displayName ?? 'Sin cliente'}
                  </p>
                  <p className="text-muted-foreground">
                    {order.customer?.numberOfOrders === 0
                      ? 'Sin pedidos'
                      : `${order.customer?.numberOfOrders} pedidos realizados`}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Información de contacto</p>
                  <p className="text-blue-600 dark:text-blue-400">
                    {order.email || 'Sin correo'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Teléfono</p>
                  <p className="text-blue-600 dark:text-blue-400">
                    {order.phone || 'Sin teléfono'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Nota</p>
                  <p className="whitespace-pre-wrap text-muted-foreground">
                    {order.note || 'Sin nota'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      {editable && operation && (
        <>
          {(operation.type === 'data' ||
            operation.type === 'discount' ||
            operation.type === 'quantity') && (
            <OrderEditDialog
              order={order}
              form={operation}
              pending={busy}
              error={error}
              onClose={() => open(null)}
              onSave={save}
            />
          )}
          {operation.type === 'add' && (
            <ProductPickerDialog
              open
              alreadySelectedIds={order.items.map((i) => i.productId)}
              onAddItems={(items) =>
                save({ type: 'add', productIds: items.map((i) => i.productId) })
              }
              onOpenChange={(value) => !value && open(null)}
              pending={busy}
              error={error}
            />
          )}
          {operation.type === 'remove' && (
            <CustomConfirmDialog
              className="sm:max-w-xl"
              open
              title={`¿Quitar ${operation.item.title}?`}
              description="Se repondrán las unidades con inventario controlado."
              actionText="Quitar producto"
              pending={busy}
              error={error}
              onOpenChange={(value) => !value && open(null)}
              onAction={() =>
                void save({
                  type: 'quantity',
                  itemId: operation.item.id,
                  quantity: 0,
                })
              }
            />
          )}
          {operation.type === 'cancel' && (
            <OrderCancelDialog
              className="sm:max-w-xl"
              open
              onOpenChange={(value) => !value && open(null)}
              onCancelOrder={(reason) => void save({ type: 'cancel', reason })}
            />
          )}
        </>
      )}
    </div>
  );
}
