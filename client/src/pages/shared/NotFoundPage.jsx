import { Link } from 'react-router-dom';
import { CompassIcon } from 'lucide-react';
import Button from '../../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary-50)] dark:bg-white/5 flex items-center justify-center mb-5">
        <CompassIcon className="w-7 h-7 text-[var(--color-primary-500)]" />
      </div>
      <h1 className="font-display font-bold text-3xl mb-2">Page not found</h1>
      <p className="text-[var(--color-ink-muted)] mb-6">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/"><Button>Back to home</Button></Link>
    </div>
  );
}
