import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ShoppingBag } from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

const statusOptions = ['processing', 'shipped', 'delivered'];
const statusVariant = { processing: 'accent', shipped: 'primary', delivered: 'success', cancelled: 'danger' };

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => orderApi.getSellerOrders({}).then((res) => setOrders(res.data.orders)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (orderId, productId, itemStatus) => {
    try {
      await orderApi.updateItemStatus(orderId, productId, itemStatus);
      toast.success('Order status updated');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h1 className="font-display font-bold text-2xl mb-6">Orders</h1>
      {!loading && orders.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No orders yet" description="Orders containing your products will appear here." />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-medium text-sm">{o.orderNumber}</p>
                  <p className="text-xs text-[var(--color-ink-muted)]">{o.buyer?.name} · {new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <Badge variant={statusVariant[o.orderStatus]}>{o.orderStatus}</Badge>
              </div>
              <div className="space-y-3">
                {o.items.map((item) => (
                  <div key={item._id} className="flex items-center gap-3">
                    <img src={item.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-black/5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-[var(--color-ink-muted)]">Qty {item.quantity} · ${item.price.toFixed(2)}</p>
                    </div>
                    {item.itemStatus === 'cancelled' ? (
                      <Badge variant="danger">Cancelled</Badge>
                    ) : (
                      <select
                        value={item.itemStatus}
                        onChange={(e) => handleStatusChange(o._id, item.product, e.target.value)}
                        className="text-sm rounded-lg border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-2 py-1.5 outline-none"
                      >
                        {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
