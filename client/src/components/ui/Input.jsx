import { forwardRef } from 'react';

const Input = forwardRef(({ label, error, icon: Icon, className = '', ...props }, ref) => {
  return (
    <label className="block">
      {label && (
        <span className="block text-sm font-medium text-[var(--color-ink)] dark:text-[var(--color-dark-ink)] mb-1.5">
          {label}
        </span>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-ink-muted)]" />
        )}
        <input
          ref={ref}
          className={`w-full rounded-xl border bg-[var(--color-surface-elevated)] dark:bg-[var(--color-dark-surface-elevated)] border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-[var(--color-ink)] dark:text-[var(--color-dark-ink)] px-4 py-2.5 text-sm outline-none transition focus:border-[var(--color-primary-500)] focus:ring-2 focus:ring-[var(--color-primary-500)]/20 placeholder:text-[var(--color-ink-muted)] ${
            Icon ? 'pl-9' : ''
          } ${error ? 'border-[var(--color-danger-500)]' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <span className="block text-xs text-[var(--color-danger-500)] mt-1">{error}</span>}
    </label>
  );
});

Input.displayName = 'Input';
export default Input;
