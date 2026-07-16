import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useState } from 'react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['buyer', 'seller']),
});

export default function RegisterPage() {
  const [params] = useSearchParams();
  const defaultRole = params.get('role') === 'seller' ? 'seller' : 'buyer';
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: defaultRole },
  });
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const role = watch('role');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await registerUser(data);
      toast.success(`Welcome to Marketflow, ${user.name.split(' ')[0]}!`);
      if (user.role === 'seller') navigate('/seller/dashboard');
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
          <h1 className="font-display font-bold text-2xl">Create your account</h1>
          <p className="text-sm text-[var(--color-ink-muted)] mt-1">Join Marketflow as a shopper or a seller</p>
        </div>
        <div className="flex rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-1 mb-4">
          <button
            type="button"
            onClick={() => setValue('role', 'buyer')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${role === 'buyer' ? 'bg-[var(--color-primary-500)] text-white' : ''}`}
          >
            I want to shop
          </button>
          <button
            type="button"
            onClick={() => setValue('role', 'seller')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${role === 'seller' ? 'bg-[var(--color-primary-500)] text-white' : ''}`}
          >
            I want to sell
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-6 bg-[var(--color-surface-elevated)] dark:bg-white/[0.02]">
          <Input label="Full name" icon={User} placeholder="Jane Doe" error={errors.name?.message} {...register('name')} />
          <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" icon={Lock} placeholder="At least 6 characters" error={errors.password?.message} {...register('password')} />
          {role === 'seller' && (
            <p className="text-xs text-[var(--color-ink-muted)] bg-[var(--color-accent-100)] rounded-lg p-2.5">
              Seller accounts require admin approval before products can be listed.
            </p>
          )}
          <Button type="submit" className="w-full" loading={loading}>Create account</Button>
        </form>
        <p className="text-center text-sm text-[var(--color-ink-muted)] mt-6">
          Already have an account? <Link to="/login" className="text-[var(--color-primary-500)] font-medium">Log in</Link>
        </p>
      </div>
    </div>
  );
}
