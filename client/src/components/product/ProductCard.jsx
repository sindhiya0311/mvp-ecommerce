import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import StarRating from '../ui/StarRating';
import Badge from '../ui/Badge';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product, isWishlisted, onToggleWishlist }) {
  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  const stockPercent = Math.min(100, (product.stock / 50) * 100);
  const stockColor =
    product.stock === 0 ? 'bg-[var(--color-danger-500)]' : product.stock <= 5 ? 'bg-[var(--color-accent-500)]' : 'bg-[var(--color-success-500)]';

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error('Please log in to add items to your cart');
    if (user?.role !== 'buyer') return toast.error('Only buyer accounts can shop');
    try {
      await addToCart(product._id, 1);
    } catch {
      /* toast handled in context */
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error('Please log in to save items');
    onToggleWishlist?.(product._id);
  };

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-[var(--color-surface-elevated)] dark:bg-white/[0.02] overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col"
    >
      <div className="relative aspect-square overflow-hidden bg-black/5">
        <img
          src={product.images?.[0]?.url}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {product.discount > 0 && (
          <Badge variant="accent" className="absolute top-2.5 left-2.5">
            -{product.discount}%
          </Badge>
        )}
        <button
          onClick={handleWishlist}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 dark:bg-black/60 backdrop-blur flex items-center justify-center hover:scale-110 transition"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[var(--color-danger-500)] text-[var(--color-danger-500)]' : 'text-[var(--color-ink)]'}`} />
        </button>
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white text-sm font-semibold">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <span className="text-xs text-[var(--color-ink-muted)] uppercase tracking-wide">{product.brand}</span>
        <h3 className="font-medium text-sm line-clamp-2 leading-snug">{product.name}</h3>
        <StarRating rating={product.ratings} count={product.numReviews} size={12} />
        <div className="flex items-baseline gap-2 mt-1">
          <span className="font-display font-bold text-lg">${product.finalPrice?.toFixed(2)}</span>
          {product.discount > 0 && (
            <span className="text-xs text-[var(--color-ink-muted)] line-through">${product.price?.toFixed(2)}</span>
          )}
        </div>
        <div className="w-full h-1 rounded-full bg-black/5 dark:bg-white/10 mt-1 overflow-hidden">
          <div className={`h-full ${stockColor} transition-all`} style={{ width: `${stockPercent}%` }} />
        </div>
        <button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="mt-2 w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-[var(--color-primary-500)] text-white text-sm font-medium hover:bg-[var(--color-primary-600)] transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="w-4 h-4" /> Add to cart
        </button>
      </div>
    </Link>
  );
}
