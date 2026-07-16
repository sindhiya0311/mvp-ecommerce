import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, PackageCheck } from 'lucide-react';
import { productApi } from '../../api/productApi';
import EmptyState from '../../components/ui/EmptyState';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => productApi.getPending().then((res) => setProducts(res.data.products)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleDecision = async (id, status) => {
    try {
      await productApi.setApproval(id, status);
      toast.success(`Product ${status}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h1 className="font-display font-bold text-2xl mb-6">Pending product approvals</h1>
      {!loading && products.length === 0 ? (
        <EmptyState icon={PackageCheck} title="All caught up" description="No products are waiting for approval." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p._id} className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] overflow-hidden">
              <img src={p.images?.[0]?.url} alt={p.name} className="w-full aspect-square object-cover" />
              <div className="p-4">
                <p className="font-medium text-sm line-clamp-1">{p.name}</p>
                <p className="text-xs text-[var(--color-ink-muted)] mt-1">{p.seller?.name} · {p.category?.name}</p>
                <p className="font-display font-bold mt-2">${p.finalPrice.toFixed(2)}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => handleDecision(p._id, 'approved')} className="flex-1 flex items-center justify-center gap-1 text-xs font-medium py-2 rounded-lg bg-[var(--color-success-100)] text-[var(--color-success-500)]">
                    <CheckCircle className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button onClick={() => handleDecision(p._id, 'rejected')} className="flex-1 flex items-center justify-center gap-1 text-xs font-medium py-2 rounded-lg bg-[var(--color-danger-100)] text-[var(--color-danger-500)]">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
