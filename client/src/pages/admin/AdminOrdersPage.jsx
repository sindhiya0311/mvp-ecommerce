import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

const statusVariant = { placed: 'primary', processing: 'accent', shipped: 'primary', delivered: 'success', cancelled: 'danger' };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi.getAllOrders({}).then((res) => setOrders(res.data.orders)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="font-display font-bold text-2xl mb-6">All orders</h1>
      {!loading && orders.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No orders yet" />
      ) : (
        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--color-ink-muted)] border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
                <th className="p-4 font-medium">Order #</th>
                <th className="p-4 font-medium">Buyer</th>
                <th className="p-4 font-medium">Items</th>
                <th className="p-4 font-medium">Total</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)] last:border-0">
                  <td className="p-4 font-medium">{o.orderNumber}</td>
                  <td className="p-4">{o.buyer?.name}</td>
                  <td className="p-4">{o.items.length}</td>
                  <td className="p-4 font-medium">${o.pricing.grandTotal.toFixed(2)}</td>
                  <td className="p-4"><Badge variant={statusVariant[o.orderStatus]}>{o.orderStatus}</Badge></td>
                  <td className="p-4 text-[var(--color-ink-muted)]">{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
