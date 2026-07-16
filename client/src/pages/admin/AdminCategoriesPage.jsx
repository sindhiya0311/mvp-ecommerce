import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Pencil, UploadCloud } from 'lucide-react';
import { categoryApi } from '../../api/categoryApi';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = () => categoryApi.getCategories().then((res) => setCategories(res.data.categories)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', description: '' }); setFile(null); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, description: c.description }); setFile(null); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      if (file) formData.append('image', file);

      if (editing) await categoryApi.updateCategory(editing._id, formData);
      else await categoryApi.createCategory(formData);

      toast.success(editing ? 'Category updated' : 'Category created');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await categoryApi.deleteCategory(id);
      toast.success('Category deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-2xl">Categories</h1>
        <Button icon={Plus} onClick={openCreate}>Add category</Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((c) => (
          <div key={c._id} className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] overflow-hidden">
            <img src={c.image?.url} alt={c.name} className="w-full aspect-video object-cover" />
            <div className="p-4">
              <p className="font-medium">{c.name}</p>
              <p className="text-xs text-[var(--color-ink-muted)] mt-1">{c.productCount} products</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(c)} className="flex-1 flex items-center justify-center gap-1 text-xs font-medium py-1.5 rounded-lg border border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => handleDelete(c._id)} className="flex-1 flex items-center justify-center gap-1 text-xs font-medium py-1.5 rounded-lg bg-[var(--color-danger-100)] text-[var(--color-danger-500)]">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit category' : 'New category'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input label="Category name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <label className="block">
            <span className="block text-sm font-medium mb-1.5">Description</span>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-4 py-2.5 text-sm outline-none" />
          </label>
          <label className="flex items-center gap-2 justify-center border-2 border-dashed border-[var(--color-border)] dark:border-[var(--color-dark-border)] rounded-xl py-4 cursor-pointer">
            <UploadCloud className="w-4 h-4 text-[var(--color-ink-muted)]" />
            <span className="text-sm text-[var(--color-ink-muted)]">{file ? file.name : 'Upload category image'}</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="hidden" />
          </label>
          <Button type="submit" className="w-full" loading={submitting}>{editing ? 'Save changes' : 'Create category'}</Button>
        </form>
      </Modal>
    </div>
  );
}
