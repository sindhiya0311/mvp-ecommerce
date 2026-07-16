import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Ban, Store } from 'lucide-react';
import { userApi } from '../../api/userApi';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

const approvalVariant = { approved: 'success', pending: 'accent', rejected: 'danger' };

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => userApi.listUsers({ role: 'seller' }).then((res) => setSellers(res.data.users)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleApproval = async (id, status) => {
    try {
      await userApi.setSellerApproval(id, status);
      toast.success(`Seller ${status}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSuspend = async (id, isSuspended) => {
    try {
      await userApi.setSellerSuspension(id, isSuspended);
      toast.success(isSuspended ? 'Seller suspended' : 'Seller reinstated');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h1 className="font-display font-bold text-2xl mb-6">Manage sellers</h1>
      {!loading && sellers.length === 0 ? (
        <EmptyState icon={Store} title="No sellers yet" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sellers.map((s) => (
            <div key={s._id} className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold">{s.sellerProfile?.storeName || s.name}</p>
                  <p className="text-xs text-[var(--color-ink-muted)]">{s.email}</p>
                </div>
                <Badge variant={approvalVariant[s.sellerProfile?.approvalStatus]}>{s.sellerProfile?.approvalStatus}</Badge>
              </div>
              <p className="text-sm text-[var(--color-ink-muted)] mb-4 line-clamp-2">{s.sellerProfile?.storeDescription || 'No store description yet.'}</p>
              <div className="flex flex-wrap gap-2">
                {s.sellerProfile?.approvalStatus !== 'approved' && (
                  <button onClick={() => handleApproval(s._id, 'approved')} className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-[var(--color-success-100)] text-[var(--color-success-500)]">
                    <CheckCircle className="w-3.5 h-3.5" /> Approve
                  </button>
                )}
                {s.sellerProfile?.approvalStatus !== 'rejected' && (
                  <button onClick={() => handleApproval(s._id, 'rejected')} className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-[var(--color-danger-100)] text-[var(--color-danger-500)]">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                )}
                <button onClick={() => handleSuspend(s._id, !s.sellerProfile?.isSuspended)} className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/10">
                  <Ban className="w-3.5 h-3.5" /> {s.sellerProfile?.isSuspended ? 'Reinstate' : 'Suspend'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
