import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { UploadCloud, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { productApi } from '../../api/productApi';
import { categoryApi } from '../../api/categoryApi';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function SellerProductFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', category: '', brand: '', price: '', discount: '0', stock: '', tags: '', lowStockThreshold: '5' });
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    categoryApi.getCategories().then((res) => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    productApi.getSellerProducts({}).then((res) => {
      const p = res.data.products.find((prod) => prod._id === id);
      if (p) {
        setForm({
          name: p.name, description: p.description, category: p.category._id, brand: p.brand,
          price: p.price, discount: p.discount, stock: p.stock, tags: p.tags.join(', '), lowStockThreshold: p.lowStockThreshold,
        });
        setExistingImages(p.images);
      }
      setLoading(false);
    });
  }, [id, isEdit]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (existingImages.length + newFiles.length + files.length > 8) {
      return toast.error('Maximum 8 images allowed');
    }
    setNewFiles((prev) => [...prev, ...files]);
  };

  const removeNewFile = (idx) => setNewFiles((prev) => prev.filter((_, i) => i !== idx));

  const removeExistingImage = async (publicId) => {
    if (!isEdit) return;
    try {
      await productApi.removeImage(id, publicId);
      setExistingImages((prev) => prev.filter((img) => img.publicId !== publicId));
      toast.success('Image removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEdit && existingImages.length === 0 && newFiles.length === 0) {
      return toast.error('Please add at least one product image');
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      newFiles.forEach((f) => formData.append('images', f));

      if (isEdit) {
        await productApi.updateProduct(id, formData);
        toast.success('Product updated. It will be re-reviewed before going live.');
      } else {
        await productApi.createProduct(formData);
        toast.success('Product submitted for approval');
      }
      navigate('/seller/products');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="py-16 text-center text-sm text-[var(--color-ink-muted)]">Loading...</div>;

  return (
    <div className="max-w-2xl">
      <h1 className="font-display font-bold text-2xl mb-6">{isEdit ? 'Edit product' : 'Add new product'}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />

        <label className="block">
          <span className="block text-sm font-medium mb-1.5">Description</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            required
            className="w-full rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary-500)]"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-sm font-medium mb-1.5">Category</span>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
              className="w-full rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-4 py-2.5 text-sm outline-none"
            >
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </label>
          <Input label="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Input label="Price ($)" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          <Input label="Discount (%)" type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
          <Input label="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
        </div>

        <Input label="Low stock threshold" type="number" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
        <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="wireless, audio, premium" />

        <div>
          <span className="block text-sm font-medium mb-1.5">Product images</span>
          <div className="flex flex-wrap gap-3 mb-3">
            {existingImages.map((img) => (
              <div key={img.publicId} className="relative w-20 h-20 rounded-xl overflow-hidden">
                <img src={img.url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeExistingImage(img.publicId)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center">
                  <X className="w-3 h-3 text-white" />
                </button>
              </div>
            ))}
            {newFiles.map((f, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden">
                <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeNewFile(i)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center">
                  <X className="w-3 h-3 text-white" />
                </button>
              </div>
            ))}
          </div>
          <label className="flex items-center gap-2 justify-center border-2 border-dashed border-[var(--color-border)] dark:border-[var(--color-dark-border)] rounded-xl py-6 cursor-pointer hover:border-[var(--color-primary-500)] transition">
            <UploadCloud className="w-5 h-5 text-[var(--color-ink-muted)]" />
            <span className="text-sm text-[var(--color-ink-muted)]">Click to upload images (max 8)</span>
            <input type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
          </label>
        </div>

        <Button type="submit" loading={submitting} className="w-full">{isEdit ? 'Save changes' : 'Submit for approval'}</Button>
      </form>
    </div>
  );
}
