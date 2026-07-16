import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Tag } from 'lucide-react';
import { couponApi } from '../../api/couponApi';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

export default function SellerCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ code: '', discountPercent: '10', minOrderValue: '0', maxUses: '100', expiresAt: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = () => couponApi.getCoupons().then((res) => setCoupons(res.data.coupons)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await couponApi.createCoupon(form);
      toast.success('Coupon created');
      setModalOpen(false);
      setForm({ code: '', discountPercent: '10', minOrderValue: '0', maxUses: '100', expiresAt: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await couponApi.deleteCoupon(id);
      toast.success('Coupon deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-2xl">Coupons</h1>
        <Button icon={Plus} onClick={() => setModalOpen(true)}>New coupon</Button>
      </div>

      {!loading && coupons.length === 0 ? (
        <EmptyState icon={Tag} title="No coupons yet" description="Create discount codes to boost sales." action={<Button icon={Plus} onClick={() => setModalOpen(true)}>New coupon</Button>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((c) => (
            <div key={c._id} className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono font-semibold">{c.code}</span>
                <button onClick={() => handleDelete(c._id)} className="text-[var(--color-danger-500)]"><Trash2 className="w-4 h-4" /></button>
              </div>
              <p className="text-2xl font-display font-bold text-[var(--color-primary-500)]">{c.discountPercent}% off</p>
              <p className="text-xs text-[var(--color-ink-muted)] mt-2">Min order: ${c.minOrderValue} · Used {c.usedCount}/{c.maxUses}</p>
              <Badge variant={new Date(c.expiresAt) > new Date() ? 'success' : 'danger'} className="mt-3">
                {new Date(c.expiresAt) > new Date() ? `Expires ${new Date(c.expiresAt).toLocaleDateString()}` : 'Expired'}
              </Badge>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create coupon">
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Coupon code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required />
          <Input label="Discount percent" type="number" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} required />
          <Input label="Minimum order value ($)" type="number" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })} />
          <Input label="Max uses" type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} />
          <Input label="Expires at" type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} required />
          <Button type="submit" className="w-full" loading={submitting}>Create coupon</Button>
        </form>
      </Modal>
    </div>
  );
}
