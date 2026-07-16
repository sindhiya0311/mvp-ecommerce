import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingBag, Package, Users, AlertTriangle, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { analyticsApi } from '../../api/analyticsApi';
import Badge from '../../components/ui/Badge';

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${accent}`}>
      <Icon className="w-5 h-5" />
    </div>
    <p className="text-2xl font-display font-bold">{value}</p>
    <p className="text-sm text-[var(--color-ink-muted)] mt-0.5">{label}</p>
  </div>
);

export default function SellerDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getSellerDashboard().then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary-500)]" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl">Seller dashboard</h1>
        <p className="text-sm text-[var(--color-ink-muted)] mt-1">A snapshot of your store's performance.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Total revenue" value={`$${data.revenue.toFixed(2)}`} accent="bg-[var(--color-success-100)] text-[var(--color-success-500)]" />
        <StatCard icon={ShoppingBag} label="Total orders" value={data.totalOrders} accent="bg-[var(--color-primary-50)] text-[var(--color-primary-500)]" />
        <StatCard icon={Package} label="Active products" value={data.approvedProducts} accent="bg-[var(--color-accent-100)] text-[var(--color-accent-600)]" />
        <StatCard icon={Users} label="Customers" value={data.totalCustomers} accent="bg-black/5 dark:bg-white/10 text-[var(--color-ink)] dark:text-[var(--color-dark-ink)]" />
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
          <h3 className="font-semibold mb-4">Revenue over time</h3>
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
          <h3 className="font-semibold mb-4 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-[var(--color-accent-500)]" /> Low stock alerts</h3>
          {data.lowStockProducts.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-muted)]">All products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {data.lowStockProducts.map((p) => (
                <Link key={p._id} to={`/seller/products/${p._id}/edit`} className="flex items-center gap-3">
                  <img src={p.images?.[0]?.url} alt="" className="w-9 h-9 rounded-lg object-cover bg-black/5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{p.name}</p>
                  </div>
                  <Badge variant="danger">{p.stock} left</Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-5">
        <h3 className="font-semibold mb-4">Top selling products</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--color-ink-muted)] border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
              <th className="pb-2 font-medium">Product</th>
              <th className="pb-2 font-medium">Units sold</th>
              <th className="pb-2 font-medium text-right">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {data.topProducts.map((p) => (
              <tr key={p._id} className="border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)] last:border-0">
                <td className="py-3">{p.name}</td>
                <td className="py-3">{p.unitsSold}</td>
                <td className="py-3 text-right font-medium">${p.revenue.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
