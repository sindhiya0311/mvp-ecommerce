import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Printer, XCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderApi } from '../../api/orderApi';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

const statusVariant = { placed: 'primary', processing: 'accent', shipped: 'primary', delivered: 'success', cancelled: 'danger' };

export default function OrderDetailPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const load = () => orderApi.getOrderById(id).then((res) => setOrder(res.data.order)).finally(() => setLoading(false));

  useEffect(() => { load(); }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await orderApi.cancelOrder(id, reason);
      toast.success('Order cancelled');
      setCancelOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary-500)]" /></div>;
  if (!order) return <div className="text-center py-16">Order not found.</div>;

  const canCancel = !['shipped', 'delivered', 'cancelled'].includes(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 print:py-0">
      {params.get('success') && (
        <div className="mb-6 p-4 rounded-2xl bg-[var(--color-success-100)] text-[var(--color-success-500)] flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5" /> Your order has been placed successfully!
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl">Order {order.orderNumber}</h1>
          <p className="text-sm text-[var(--color-ink-muted)] mt-1">Placed on {new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
        </div>
        <Badge variant={statusVariant[order.orderStatus]} className="text-sm">{order.orderStatus}</Badge>
      </div>

      <div className="flex gap-2 mb-6 print:hidden">
        <Button variant="secondary" size="sm" icon={Printer} onClick={() => window.print()}>Print invoice</Button>
        {canCancel && (
          <Button variant="danger" size="sm" icon={XCircle} onClick={() => setCancelOpen(true)}>Cancel order</Button>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] overflow-hidden mb-6">
        <div className="p-5 border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
          <h3 className="font-semibold text-sm mb-1">Shipping address</h3>
          <p className="text-sm text-[var(--color-ink-muted)]">
            {order.shippingAddress.fullName} · {order.shippingAddress.phone}<br />
            {order.shippingAddress.line1}, {order.shippingAddress.line2 ? `${order.shippingAddress.line2}, ` : ''}{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
          </p>
        </div>
        <div className="divide-y divide-[var(--color-border)] dark:divide-[var(--color-dark-border)]">
          {order.items.map((item) => (
            <div key={item._id} className="flex items-center gap-4 p-5">
              <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover bg-black/5" />
              <div className="flex-1">
                <p className="font-medium text-sm">{item.name}</p>
                <p className="text-xs text-[var(--color-ink-muted)] mt-1">Qty {item.quantity} · ${item.price.toFixed(2)} each</p>
                <Badge variant={statusVariant[item.itemStatus] || 'neutral'} className="mt-2">{item.itemStatus}</Badge>
              </div>
              <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="p-5 space-y-2 text-sm bg-black/[0.02] dark:bg-white/[0.02]">
          <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Subtotal</span><span>${order.pricing.subtotal.toFixed(2)}</span></div>
          {order.pricing.couponDiscount > 0 && <div className="flex justify-between text-[var(--color-success-500)]"><span>Coupon {order.couponApplied}</span><span>-${order.pricing.couponDiscount.toFixed(2)}</span></div>}
          <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Tax</span><span>${order.pricing.tax.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Shipping</span><span>{order.pricing.shipping === 0 ? 'Free' : `$${order.pricing.shipping.toFixed(2)}`}</span></div>
          <div className="flex justify-between font-display font-bold text-base pt-2 border-t border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
            <span>Total</span><span>${order.pricing.grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
        <h3 className="font-semibold text-sm mb-3">Payment</h3>
        <p className="text-sm text-[var(--color-ink-muted)]">
          Method: <span className="capitalize">{order.payment.method === 'cod' ? 'Cash on delivery' : order.payment.method}</span><br />
          Status: <span className="capitalize">{order.payment.status}</span>
          {order.payment.transactionId && <><br />Transaction ID: {order.payment.transactionId}</>}
        </p>
      </div>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel this order?">
        <p className="text-sm text-[var(--color-ink-muted)] mb-4">Let us know why you're cancelling (optional). This action cannot be undone.</p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          placeholder="Reason for cancellation..."
          className="w-full rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-3 py-2 text-sm outline-none mb-4"
        />
        <div className="flex gap-2">
          <Button variant="danger" loading={cancelling} onClick={handleCancel} className="flex-1">Confirm cancellation</Button>
          <Button variant="secondary" onClick={() => setCancelOpen(false)} className="flex-1">Keep order</Button>
        </div>
      </Modal>
    </div>
  );
}
