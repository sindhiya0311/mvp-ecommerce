import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingCart, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';

export default function CartPage() {
  const { cart, totals, updateItem, removeItem, applyCoupon, removeCoupon, loading } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [applying, setApplying] = useState(false);
  const navigate = useNavigate();

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplying(true);
    try {
      await applyCoupon(couponCode.trim());
      setCouponCode('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setApplying(false);
    }
  };

  if (!loading && cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Explore products to get started."
          action={<Link to="/products"><Button>Browse products</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-2xl mb-6">Your cart</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-4">
          {cart.items.map((item) => {
            const product = item.product;
            if (!product) return null;
            return (
              <div key={item._id} className="flex gap-4 p-4 rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
                <Link to={`/products/${product.slug}`} className="w-20 h-20 rounded-xl overflow-hidden bg-black/5 shrink-0">
                  <img src={product.images?.[0]?.url} alt={product.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${product.slug}`} className="font-medium text-sm hover:text-[var(--color-primary-500)] line-clamp-1">{product.name}</Link>
                  <p className="text-sm text-[var(--color-ink-muted)] mt-1">${product.finalPrice?.toFixed(2)} each</p>
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center border border-[var(--color-border)] dark:border-[var(--color-dark-border)] rounded-lg">
                      <button onClick={() => updateItem(item._id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center"><Minus className="w-3.5 h-3.5" /></button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <button onClick={() => updateItem(item._id, item.quantity + 1)} disabled={item.quantity >= product.stock} className="w-8 h-8 flex items-center justify-center disabled:opacity-40"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                    <button onClick={() => removeItem(item._id)} className="text-[var(--color-danger-500)] flex items-center gap-1 text-xs font-medium">
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
                <div className="text-right font-display font-semibold">
                  ${(product.finalPrice * item.quantity).toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-6 h-fit sticky top-24">
          <h3 className="font-semibold mb-4">Order summary</h3>

          {cart.coupon?.code ? (
            <div className="flex items-center justify-between bg-[var(--color-success-100)] text-[var(--color-success-500)] rounded-lg px-3 py-2 text-sm mb-4">
              <span className="flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" /> {cart.coupon.code} applied</span>
              <button onClick={removeCoupon}><X className="w-4 h-4" /></button>
            </div>
          ) : (
            <div className="flex gap-2 mb-4">
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon code"
                className="flex-1 rounded-lg border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-3 py-2 text-sm outline-none"
              />
              <Button size="sm" variant="secondary" loading={applying} onClick={handleApplyCoupon}>Apply</Button>
            </div>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Subtotal</span><span>${totals.subtotal.toFixed(2)}</span></div>
            {totals.couponDiscount > 0 && (
              <div className="flex justify-between text-[var(--color-success-500)]"><span>Coupon discount</span><span>-${totals.couponDiscount.toFixed(2)}</span></div>
            )}
            <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Tax</span><span>${totals.tax.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Shipping</span><span>{totals.shipping === 0 ? 'Free' : `$${totals.shipping.toFixed(2)}`}</span></div>
          </div>
          <div className="flex justify-between font-display font-bold text-lg mt-4 pt-4 border-t border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
            <span>Total</span><span>${totals.grandTotal.toFixed(2)}</span>
          </div>
          <Button className="w-full mt-5" onClick={() => navigate('/checkout')}>Proceed to checkout</Button>
        </div>
      </div>
    </div>
  );
}
