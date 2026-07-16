import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Banknote, MapPin, Plus, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import { orderApi } from '../../api/orderApi';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

export default function CheckoutPage() {
  const { cart, totals, clearCart } = useCart();
  const { user, updateLocalUser } = useAuth();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [selectedAddress, setSelectedAddress] = useState(
    addresses.find((a) => a.isDefault)?._id || addresses[0]?._id || ''
  );
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({ fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' });
  const [savingAddress, setSavingAddress] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({ cardNumber: '', expiry: '', cvv: '', name: '' });
  const [upiId, setUpiId] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (cart.items.length === 0 && !placing) navigate('/cart');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveAddress = async () => {
    setSavingAddress(true);
    try {
      const res = await userApi.addAddress(newAddress);
      setAddresses(res.data.addresses);
      updateLocalUser({ addresses: res.data.addresses });
      setSelectedAddress(res.data.addresses[res.data.addresses.length - 1]._id);
      setAddressModalOpen(false);
      toast.success('Address saved');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    const address = addresses.find((a) => a._id === selectedAddress);
    if (!address) return toast.error('Please select a shipping address');

    setPlacing(true);
    try {
      const payload = {
        address: {
          fullName: address.fullName,
          phone: address.phone,
          line1: address.line1,
          line2: address.line2,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
        },
        paymentMethod,
        cardDetails: paymentMethod === 'card' ? cardDetails : paymentMethod === 'upi' ? { upiId } : {},
      };
      const res = await orderApi.placeOrder(payload);
      toast.success('Order placed successfully!');
      navigate(`/orders/${res.data.order._id}?success=1`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-2xl mb-6">Checkout</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-8">
          {/* Address */}
          <section>
            <h2 className="font-semibold mb-4 flex items-center gap-2"><MapPin className="w-4 h-4" /> Shipping address</h2>
            <div className="space-y-3">
              {addresses.map((a) => (
                <label key={a._id} className={`block p-4 rounded-xl border cursor-pointer transition ${selectedAddress === a._id ? 'border-[var(--color-primary-500)] ring-2 ring-[var(--color-primary-500)]/20' : 'border-[var(--color-border)] dark:border-[var(--color-dark-border)]'}`}>
                  <div className="flex items-start gap-3">
                    <input type="radio" checked={selectedAddress === a._id} onChange={() => setSelectedAddress(a._id)} className="mt-1" />
                    <div>
                      <p className="font-medium text-sm">{a.fullName} · {a.phone}</p>
                      <p className="text-sm text-[var(--color-ink-muted)]">{a.line1}, {a.line2 ? `${a.line2}, ` : ''}{a.city}, {a.state} {a.postalCode}</p>
                    </div>
                  </div>
                </label>
              ))}
              <button onClick={() => setAddressModalOpen(true)} className="flex items-center gap-2 text-sm font-medium text-[var(--color-primary-500)]">
                <Plus className="w-4 h-4" /> Add new address
              </button>
            </div>
          </section>

          {/* Payment */}
          <section>
            <h2 className="font-semibold mb-4">Payment method</h2>
            <div className="grid grid-cols-3 gap-3 mb-5">
              <button onClick={() => setPaymentMethod('card')} className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition ${paymentMethod === 'card' ? 'border-[var(--color-primary-500)] ring-2 ring-[var(--color-primary-500)]/20' : 'border-[var(--color-border)] dark:border-[var(--color-dark-border)]'}`}>
                <CreditCard className="w-5 h-5" /> <span className="text-xs font-medium">Card</span>
              </button>
              <button onClick={() => setPaymentMethod('upi')} className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition ${paymentMethod === 'upi' ? 'border-[var(--color-primary-500)] ring-2 ring-[var(--color-primary-500)]/20' : 'border-[var(--color-border)] dark:border-[var(--color-dark-border)]'}`}>
                <Smartphone className="w-5 h-5" /> <span className="text-xs font-medium">UPI</span>
              </button>
              <button onClick={() => setPaymentMethod('cod')} className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition ${paymentMethod === 'cod' ? 'border-[var(--color-primary-500)] ring-2 ring-[var(--color-primary-500)]/20' : 'border-[var(--color-border)] dark:border-[var(--color-dark-border)]'}`}>
                <Banknote className="w-5 h-5" /> <span className="text-xs font-medium">Cash on delivery</span>
              </button>
            </div>

            {paymentMethod === 'card' && (
              <div className="space-y-3 max-w-sm">
                <Input label="Card number" placeholder="4242 4242 4242 4242" value={cardDetails.cardNumber} onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })} />
                <Input label="Name on card" placeholder="Jane Doe" value={cardDetails.name} onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Expiry" placeholder="MM/YY" value={cardDetails.expiry} onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })} />
                  <Input label="CVV" placeholder="123" value={cardDetails.cvv} onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })} />
                </div>
                <p className="text-xs text-[var(--color-ink-muted)]">This is a simulated payment. A card number ending in 0000 will simulate a declined payment.</p>
              </div>
            )}
            {paymentMethod === 'upi' && (
              <div className="space-y-3 max-w-sm">
                <Input label="UPI ID" placeholder="yourname@bank" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                <p className="text-xs text-[var(--color-ink-muted)]">Simulated payment. A UPI ID starting with "fail@" will simulate a failed payment.</p>
              </div>
            )}
            {paymentMethod === 'cod' && (
              <p className="text-sm text-[var(--color-ink-muted)]">Pay with cash when your order is delivered.</p>
            )}
          </section>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-6 h-fit sticky top-24">
          <h3 className="font-semibold mb-4">Order summary</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-thin mb-4">
            {cart.items.map((item) => (
              <div key={item._id} className="flex items-center gap-3 text-sm">
                <img src={item.product?.images?.[0]?.url} alt="" className="w-10 h-10 rounded-lg object-cover bg-black/5" />
                <div className="flex-1 min-w-0">
                  <p className="truncate">{item.product?.name}</p>
                  <p className="text-[var(--color-ink-muted)]">Qty {item.quantity}</p>
                </div>
                <span>${(item.product?.finalPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 text-sm border-t border-[var(--color-border)] dark:border-[var(--color-dark-border)] pt-4">
            <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Subtotal</span><span>${totals.subtotal.toFixed(2)}</span></div>
            {totals.couponDiscount > 0 && <div className="flex justify-between text-[var(--color-success-500)]"><span>Coupon</span><span>-${totals.couponDiscount.toFixed(2)}</span></div>}
            <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Tax</span><span>${totals.tax.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-[var(--color-ink-muted)]">Shipping</span><span>{totals.shipping === 0 ? 'Free' : `$${totals.shipping.toFixed(2)}`}</span></div>
          </div>
          <div className="flex justify-between font-display font-bold text-lg mt-4 pt-4 border-t border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
            <span>Total</span><span>${totals.grandTotal.toFixed(2)}</span>
          </div>
          <Button className="w-full mt-5" icon={CheckCircle2} loading={placing} onClick={handlePlaceOrder}>Place order</Button>
        </div>
      </div>

      <Modal open={addressModalOpen} onClose={() => setAddressModalOpen(false)} title="Add new address">
        <div className="space-y-3">
          <Input label="Full name" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} />
          <Input label="Phone" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
          <Input label="Address line 1" value={newAddress.line1} onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} />
          <Input label="Address line 2 (optional)" value={newAddress.line2} onChange={(e) => setNewAddress({ ...newAddress, line2: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
            <Input label="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Postal code" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} />
            <Input label="Country" value={newAddress.country} onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })} />
          </div>
          <Button className="w-full" loading={savingAddress} onClick={handleSaveAddress}>Save address</Button>
        </div>
      </Modal>
    </div>
  );
}
