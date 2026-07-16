import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationApi } from '../../api/notificationApi';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => notificationApi.getNotifications({}).then((res) => setNotifications(res.data.notifications)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const markAllRead = async () => {
    await notificationApi.markAllAsRead();
    load();
  };

  const markRead = async (id) => {
    await notificationApi.markAsRead(id);
    load();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-2xl flex items-center gap-2"><Bell className="w-6 h-6" /> Notifications</h1>
        {notifications.length > 0 && (
          <Button variant="secondary" size="sm" icon={CheckCheck} onClick={markAllRead}>Mark all read</Button>
        )}
      </div>
      {!loading && notifications.length === 0 && (
        <EmptyState icon={Bell} title="No notifications" description="We'll let you know when something happens with your orders." />
      )}
      <div className="space-y-2">
        {notifications.map((n) => (
          <button
            key={n._id}
            onClick={() => !n.isRead && markRead(n._id)}
            className={`w-full text-left p-4 rounded-xl border transition ${n.isRead ? 'border-[var(--color-border)] dark:border-[var(--color-dark-border)]' : 'border-[var(--color-primary-500)] bg-[var(--color-primary-50)] dark:bg-white/5'}`}
          >
            <p className="font-medium text-sm">{n.title}</p>
            <p className="text-sm text-[var(--color-ink-muted)] mt-0.5">{n.message}</p>
            <p className="text-xs text-[var(--color-ink-muted)] mt-1.5">{new Date(n.createdAt).toLocaleString()}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
