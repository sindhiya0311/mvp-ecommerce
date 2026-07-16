import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Skeleton from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';

const statusVariant = { placed: 'primary', processing: 'accent', shipped: 'primary', delivered: 'success', cancelled: 'danger' };

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi.getMyOrders({}).then((res) => setOrders(res.data.orders)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState icon={Package} title="No orders yet" description="Your order history will show up here." action={<Link to="/products"><Button>Start shopping</Button></Link>} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-2xl mb-6">My orders</h1>
      <div className="space-y-4">
        {orders.map((o) => (
          <Link key={o._id} to={`/orders/${o._id}`} className="block p-5 rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-medium text-sm">{o.orderNumber}</p>
                <p className="text-xs text-[var(--color-ink-muted)]">{new Date(o.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
              </div>
              <Badge variant={statusVariant[o.orderStatus]}>{o.orderStatus}</Badge>
            </div>
            <div className="flex -space-x-2 mb-3">
              {o.items.slice(0, 5).map((item, i) => (
                <img key={i} src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover border-2 border-[var(--color-surface-elevated)] dark:border-[var(--color-dark-surface-elevated)]" />
              ))}
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--color-ink-muted)]">{o.items.length} item(s)</span>
              <span className="font-semibold">${o.pricing.grandTotal.toFixed(2)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
