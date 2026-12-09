import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Formatter } from '@/utils/formatter';

interface Props {
  subtotalPrice: number | string;
  totalPrice: number | string;
  itemsCount: number | string;
  discountAmount?: string;
  discountReason?: string | null;
  action?: React.ReactNode;
}

export const OrderTotalsCard = ({
  subtotalPrice,
  totalPrice,
  itemsCount,
  discountAmount = '0',
  discountReason,
  action,
}: Props) => (
  <Card>
    <CardHeader>
      <CardTitle>Totales</CardTitle>
      {action}
    </CardHeader>
    <CardContent>
      <dl className="grid grid-cols-2 gap-3 rounded-lg border p-4">
        <dt>Subtotal · {itemsCount} unidades</dt>
        <dd className="text-right">{Formatter.currency(subtotalPrice)}</dd>
        <dt>
          Descuento
          {discountReason && (
            <p className="text-sm text-muted-foreground">{discountReason}</p>
          )}
        </dt>
        <dd className="text-right">{Formatter.currency(discountAmount)}</dd>
        <dt className="font-semibold">Total</dt>
        <dd className="text-right font-semibold">
          {Formatter.currency(totalPrice)}
        </dd>
      </dl>
    </CardContent>
  </Card>
);
