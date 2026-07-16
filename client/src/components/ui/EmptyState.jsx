export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary-50)] dark:bg-white/5 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6 text-[var(--color-primary-500)]" />
        </div>
      )}
      <h3 className="font-display font-semibold text-lg text-[var(--color-ink)] dark:text-[var(--color-dark-ink)]">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[var(--color-ink-muted)] mt-1.5 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
