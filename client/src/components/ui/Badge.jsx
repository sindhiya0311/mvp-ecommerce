const variants = {
  success: 'bg-[var(--color-success-100)] text-[var(--color-success-500)]',
  danger: 'bg-[var(--color-danger-100)] text-[var(--color-danger-500)]',
  accent: 'bg-[var(--color-accent-100)] text-[var(--color-accent-600)]',
  primary: 'bg-[var(--color-primary-50)] text-[var(--color-primary-600)]',
  neutral: 'bg-black/5 dark:bg-white/10 text-[var(--color-ink-muted)]',
};

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
