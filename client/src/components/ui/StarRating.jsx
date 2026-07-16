import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, size = 14, showValue = false, count }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={size}
            className={n <= Math.round(rating) ? 'fill-[var(--color-accent-500)] text-[var(--color-accent-500)]' : 'text-[var(--color-border)] dark:text-[var(--color-dark-border)]'}
          />
        ))}
      </div>
      {showValue && <span className="text-xs text-[var(--color-ink-muted)]">{rating.toFixed(1)}</span>}
      {typeof count === 'number' && <span className="text-xs text-[var(--color-ink-muted)]">({count})</span>}
    </div>
  );
}
