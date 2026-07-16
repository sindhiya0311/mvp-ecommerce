import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useState } from 'react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await login(data);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      const from = location.state?.from?.pathname;
      if (from) navigate(from);
      else if (user.role === 'seller') navigate('/seller/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display font-bold text-2xl">Welcome back</h1>
          <p className="text-sm text-[var(--color-ink-muted)] mt-1">Log in to continue to Marketflow</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-6 bg-[var(--color-surface-elevated)] dark:bg-white/[0.02]">
          <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" icon={Lock} placeholder="••••••••" error={errors.password?.message} {...register('password')} />
          <Button type="submit" className="w-full" loading={loading}>Log in</Button>
        </form>
        <p className="text-center text-sm text-[var(--color-ink-muted)] mt-6">
          Don't have an account? <Link to="/register" className="text-[var(--color-primary-500)] font-medium">Sign up</Link>
        </p>
        <div className="mt-6 text-xs text-[var(--color-ink-muted)] bg-black/5 dark:bg-white/5 rounded-xl p-3 text-center">
          Demo: buyer@demo.com · seller1@demo.com · admin@demo.com — password: password123
        </div>
      </div>
    </div>
  );
}
