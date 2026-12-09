import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { ChevronDown, CircleX, ClipboardPen, XIcon } from 'lucide-react';
import { getOrderByIdAction } from '@/actions/orders/get-order-by-id.action';
import { LoadingScreen } from '@/presentation/components/shared/LoadingScreen';
import { AdminTitle } from '@/presentation/components/admin/AdminTitle';
import { Formatter } from '@/utils/formatter';
import { OrderItemCard } from './ui/OrderItemCard';
import { OrderTotalsCard } from './ui/OrderTotalsCard';
import { OrderNotesCard } from './ui/OrderNotesCard';
import { useCustomers } from '@/presentation/hooks/customers/useCustomers';
import { Button, buttonVariants } from '@/components/ui/button';
import { OrderCustomerCard } from './ui/OrderCustomerCard';

import type { Customer } from '@/domain/entities/customer.entity';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { OrderCancelDialog } from '@/presentation/components/order/OrderCancelDialog';
import { cancelOrderAction } from '@/actions/orders/cancel-order.action';
import { toast } from '@/components/ui/toast';

const EditOrderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    data: order,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['order', { id }],
    queryFn: id ? () => getOrderByIdAction(id) : skipToken,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const { data } = useCustomers({ page: 1, limit: 100 });

  const mutationCancel = useMutation({
    mutationFn: cancelOrderAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', { id }] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  const [localCustomer, setLocalCustomer] = useState<Customer | null>();
  const [isOpenCancelDialog, setIsOpenCancelDialog] = useState(false);

  const handleCancelOrder = async (cancelReason: string) => {
    if (!id) return;

    await mutationCancel.mutateAsync(
      { id, reason: cancelReason },
      {
        onSuccess: () => {
          toast.add({
            type: 'success',
            title: 'Pedido cancelado',
          });
          navigate('/admin/orders');
        },
        onError: () => {
          toast.add({
            type: 'error',
            title: 'Error al cancelar pedido',
          });
        },
      },
    );
  };

  if (isError) {
    return <Navigate to="/admin/orders" replace />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!order) {
    return <Navigate to="/admin/orders" replace />;
  }
  const selectedCustomer = localCustomer ?? order.customer;

  const canCancel =
    order.financialStatus === 'PENDING' || order.status === 'OPEN';

  return (
    <>
      <div className="max-w-6xl w-full mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <AdminTitle
              title={order.name}
              Icon={ClipboardPen}
              prevHref="/admin/orders"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Actualizado {Formatter.dateTime(order.updateAt)}
            </p>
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
            <DropdownMenuContent className="w-auto p-1" align="center">
              <DropdownMenuItem
                onClick={() => {
                  setIsOpenCancelDialog(true);
                }}
                variant="destructive"
                disabled={!canCancel}
              >
                <CircleX />
                Cancelar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="mt-6">
          <form>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Columna Izquierda */}
              <div className="md:col-span-8 space-y-5">
                <OrderItemCard
                  cart={order.items.map((i) => ({
                    productId: i.productId,
                    price: i.unitPrice,
                    quantity: i.quantity,
                    title: i.title,
                  }))}
                  onAddProducts={() => {}}
                  onUpdateQuantity={() => {}}
                  onRemoveProduct={() => {}}
                />
                <OrderTotalsCard
                  subtotalPrice={order.subtotalPrice}
                  totalPrice={order.totalPrice}
                  itemsCount={order.itemCount}
                />
              </div>
              {/* Columna Derecha */}
              <div className="md:col-span-4 space-y-5">
                <OrderNotesCard note={''} setNote={() => {}} />
                <OrderCustomerCard
                  customers={data?.results || []}
                  selectedCustomer={selectedCustomer}
                  setSelectedCustomer={setLocalCustomer}
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 py-5">
              <Link
                to="/admin/orders"
                className={buttonVariants({ variant: 'outline' })}
                type="button"
              >
                <XIcon />
                Cancelar
              </Link>
              <Button type="submit">
                Guardar
                {/* {mutation.isPending ? <Spinner /> : <Save />}
              {mutation.isPending ? 'Guardando' : 'Guardar'} */}
              </Button>
            </div>
          </form>
        </div>
      </div>
      <OrderCancelDialog
        open={isOpenCancelDialog}
        onOpenChange={setIsOpenCancelDialog}
        onCancelOrder={handleCancelOrder}
        className="sm:max-w-xl"
      />
    </>
  );
};

export default EditOrderPage;
