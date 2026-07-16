import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] dark:border-[var(--color-dark-border)] mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-[var(--color-primary-500)] flex items-center justify-center">
              <span className="text-white font-display font-bold text-xs">M</span>
            </div>
            <span className="font-display font-bold">Marketflow</span>
          </div>
          <p className="text-sm text-[var(--color-ink-muted)]">A marketplace for independent sellers to reach real customers.</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
            <li><Link to="/products" className="hover:text-[var(--color-primary-500)]">All products</Link></li>
            <li><Link to="/categories" className="hover:text-[var(--color-primary-500)]">Categories</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Sell</h4>
          <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
            <li><Link to="/register?role=seller" className="hover:text-[var(--color-primary-500)]">Become a seller</Link></li>
            <li><Link to="/seller/dashboard" className="hover:text-[var(--color-primary-500)]">Seller dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
            <li>About</li>
            <li>Support</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--color-border)] dark:border-[var(--color-dark-border)] py-5 text-center text-xs text-[var(--color-ink-muted)]">
        © {new Date().getFullYear()} Marketflow. Built as a portfolio project.
      </div>
    </footer>
  );
}
