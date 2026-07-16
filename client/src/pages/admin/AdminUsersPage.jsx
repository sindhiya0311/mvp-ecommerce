import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Ban, CheckCircle, Trash2 } from 'lucide-react';
import { userApi } from '../../api/userApi';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    userApi.listUsers({ search, role: roleFilter }).then((res) => setUsers(res.data.users)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [roleFilter]);

  const handleToggleActive = async (u) => {
    try {
      await userApi.setUserActive(u._id, !u.isActive);
      toast.success(u.isActive ? 'User suspended' : 'User reactivated');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await userApi.deleteUser(deleteTarget._id);
      toast.success('User deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h1 className="font-display font-bold text-2xl mb-6">Manage users</h1>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-ink-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent text-sm outline-none"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-3 py-2.5 text-sm outline-none">
          <option value="">All roles</option>
          <option value="buyer">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--color-ink-muted)] border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Role</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && users.map((u) => (
              <tr key={u._id} className="border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)] last:border-0">
                <td className="p-4 font-medium">{u.name}</td>
                <td className="p-4 text-[var(--color-ink-muted)]">{u.email}</td>
                <td className="p-4"><Badge variant="primary">{u.role}</Badge></td>
                <td className="p-4"><Badge variant={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'Active' : 'Suspended'}</Badge></td>
                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    {u.role !== 'admin' && (
                      <button onClick={() => handleToggleActive(u)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10" title={u.isActive ? 'Suspend' : 'Reactivate'}>
                        {u.isActive ? <Ban className="w-4 h-4 text-[var(--color-danger-500)]" /> : <CheckCircle className="w-4 h-4 text-[var(--color-success-500)]" />}
                      </button>
                    )}
                    {u.role !== 'admin' && (
                      <button onClick={() => setDeleteTarget(u)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-[var(--color-danger-500)]">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete user?">
        <p className="text-sm text-[var(--color-ink-muted)] mb-5">This will permanently delete "{deleteTarget?.name}". This cannot be undone.</p>
        <div className="flex gap-2">
          <Button variant="danger" onClick={handleDelete} className="flex-1">Delete</Button>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)} className="flex-1">Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
