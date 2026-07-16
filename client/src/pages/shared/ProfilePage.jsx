import { useState } from 'react';
import toast from 'react-hot-toast';
import { User, Store, MapPin, Trash2, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

export default function ProfilePage() {
  const { user, updateLocalUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [storeName, setStoreName] = useState(user?.sellerProfile?.storeName || '');
  const [storeDescription, setStoreDescription] = useState(user?.sellerProfile?.storeDescription || '');
  const [saving, setSaving] = useState(false);
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({ fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' });

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { name, phone };
      if (user.role === 'seller') payload.sellerProfile = { storeName, storeDescription };
      const res = await userApi.updateProfile(payload);
      updateLocalUser(res.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async () => {
    try {
      const res = await userApi.addAddress(newAddress);
      setAddresses(res.data.addresses);
      updateLocalUser({ addresses: res.data.addresses });
      setAddrModalOpen(false);
      toast.success('Address added');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const res = await userApi.deleteAddress(id);
      setAddresses(res.data.addresses);
      updateLocalUser({ addresses: res.data.addresses });
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="font-display font-bold text-2xl flex items-center gap-2"><User className="w-6 h-6" /> My profile</h1>
      </div>

      <section className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[var(--color-primary-500)] text-white flex items-center justify-center text-xl font-semibold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-medium">{user?.name}</p>
            <p className="text-sm text-[var(--color-ink-muted)]">{user?.email}</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        {user?.role === 'seller' && (
          <>
            <h3 className="font-semibold text-sm flex items-center gap-2 pt-2"><Store className="w-4 h-4" /> Store details</h3>
            <Input label="Store name" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
            <label className="block">
              <span className="block text-sm font-medium mb-1.5">Store description</span>
              <textarea
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-4 py-2.5 text-sm outline-none"
              />
            </label>
          </>
        )}
        <Button onClick={handleSave} loading={saving}>Save changes</Button>
      </section>

      {user?.role === 'buyer' && (
        <section className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-6">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><MapPin className="w-4 h-4" /> Saved addresses</h3>
          <div className="space-y-3">
            {addresses.map((a) => (
              <div key={a._id} className="flex items-start justify-between p-4 rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
                <div className="text-sm">
                  <p className="font-medium">{a.fullName} {a.isDefault && <span className="text-xs text-[var(--color-primary-500)]">(default)</span>}</p>
                  <p className="text-[var(--color-ink-muted)]">{a.line1}, {a.city}, {a.state} {a.postalCode}</p>
                </div>
                <button onClick={() => handleDeleteAddress(a._id)} className="text-[var(--color-danger-500)]"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
            <button onClick={() => setAddrModalOpen(true)} className="flex items-center gap-2 text-sm font-medium text-[var(--color-primary-500)]">
              <Plus className="w-4 h-4" /> Add address
            </button>
          </div>
        </section>
      )}

      <Modal open={addrModalOpen} onClose={() => setAddrModalOpen(false)} title="Add address">
        <div className="space-y-3">
          <Input label="Full name" onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} />
          <Input label="Phone" onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
          <Input label="Address line 1" onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City" onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
            <Input label="State" onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
          </div>
          <Input label="Postal code" onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} />
          <Button className="w-full" onClick={handleAddAddress}>Save address</Button>
        </div>
      </Modal>
    </div>
  );
}
