import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Users, Package, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { analyticsApi } from '../../api/analyticsApi';

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${accent}`}>
      <Icon className="w-5 h-5" />
    </div>
    <p className="text-2xl font-display font-bold">{value}</p>
    <p className="text-sm text-[var(--color-ink-muted)] mt-0.5">{label}</p>
  </div>
);

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getAdminDashboard().then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary-500)]" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl">Platform overview</h1>
        <p className="text-sm text-[var(--color-ink-muted)] mt-1">Marketplace-wide statistics and health.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Total revenue" value={`$${data.revenue.toFixed(2)}`} accent="bg-[var(--color-success-100)] text-[var(--color-success-500)]" />
        <StatCard icon={ShoppingBag} label="Total orders" value={data.totalOrders} accent="bg-[var(--color-primary-50)] text-[var(--color-primary-500)]" />
        <StatCard icon={Users} label="Total users" value={data.totalUsers} accent="bg-[var(--color-accent-100)] text-[var(--color-accent-600)]" />
        <StatCard icon={Package} label="Total products" value={data.totalProducts} accent="bg-black/5 dark:bg-white/10 text-[var(--color-ink)] dark:text-[var(--color-dark-ink)]" />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
          <p className="text-sm text-[var(--color-ink-muted)]">Buyers</p>
          <p className="text-xl font-display font-bold mt-1">{data.totalBuyers}</p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
          <p className="text-sm text-[var(--color-ink-muted)]">Sellers pending approval</p>
          <p className="text-xl font-display font-bold mt-1 text-[var(--color-accent-600)]">{data.pendingSellers}</p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
          <p className="text-sm text-[var(--color-ink-muted)]">Products pending approval</p>
          <p className="text-xl font-display font-bold mt-1 text-[var(--color-accent-600)]">{data.pendingProducts}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
          <h3 className="font-semibold mb-4">Platform revenue</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.monthlyChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} />
              <Line type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
          <h3 className="font-semibold mb-4">Top sellers</h3>
          <div className="space-y-3">
            {data.topSellers.map((s) => (
              <div key={s._id} className="flex items-center justify-between text-sm">
                <span className="truncate">{s.storeName || s.name}</span>
                <span className="font-medium">${s.revenue.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
