import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { productApi } from '../../api/productApi';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

const statusVariant = { approved: 'success', pending: 'accent', rejected: 'danger' };

export default function SellerProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => productApi.getSellerProducts({}).then((res) => setProducts(res.data.products)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    try {
      await productApi.deleteProduct(deleteTarget._id);
      toast.success('Product deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl">My products</h1>
          <p className="text-sm text-[var(--color-ink-muted)] mt-1">Manage your product listings and inventory.</p>
        </div>
        <Link to="/seller/products/new"><Button icon={Plus}>Add product</Button></Link>
      </div>

      {!loading && products.length === 0 ? (
        <EmptyState icon={Package} title="No products yet" description="Add your first product to start selling." action={<Link to="/seller/products/new"><Button icon={Plus}>Add product</Button></Link>} />
      ) : (
        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--color-ink-muted)] border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)] last:border-0">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]?.url} alt="" className="w-10 h-10 rounded-lg object-cover bg-black/5" />
                      <span className="font-medium line-clamp-1">{p.name}</span>
                    </div>
                  </td>
                  <td className="p-4">${p.finalPrice.toFixed(2)}</td>
                  <td className="p-4">
                    <Badge variant={p.stock === 0 ? 'danger' : p.stock <= p.lowStockThreshold ? 'accent' : 'success'}>{p.stock} units</Badge>
                  </td>
                  <td className="p-4"><Badge variant={statusVariant[p.status]}>{p.status}</Badge></td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link to={`/seller/products/${p._id}/edit`} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"><Pencil className="w-4 h-4" /></Link>
                      <button onClick={() => setDeleteTarget(p)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-[var(--color-danger-500)]"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete product?">
        <p className="text-sm text-[var(--color-ink-muted)] mb-5">This will permanently remove "{deleteTarget?.name}" and its images. This cannot be undone.</p>
        <div className="flex gap-2">
          <Button variant="danger" onClick={handleDelete} className="flex-1">Delete</Button>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)} className="flex-1">Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
