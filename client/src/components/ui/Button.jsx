import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-[var(--color-primary-500)] text-white hover:bg-[var(--color-primary-600)] shadow-sm shadow-indigo-500/20',
  secondary:
    'bg-transparent border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-ink)] dark:text-[var(--color-dark-ink)] hover:bg-black/5 dark:hover:bg-white/5',
  accent: 'bg-[var(--color-accent-500)] text-white hover:bg-[var(--color-accent-600)]',
  danger: 'bg-[var(--color-danger-500)] text-white hover:bg-red-700',
  ghost: 'bg-transparent text-[var(--color-ink)] dark:text-[var(--color-dark-ink)] hover:bg-black/5 dark:hover:bg-white/5',
};

const sizes = {
  sm: 'text-sm px-3 py-1.5 rounded-lg',
  md: 'text-sm px-4 py-2.5 rounded-xl',
  lg: 'text-base px-6 py-3 rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {!loading && Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
}
