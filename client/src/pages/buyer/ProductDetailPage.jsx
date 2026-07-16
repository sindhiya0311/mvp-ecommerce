import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingCart, Minus, Plus, Store, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { productApi } from '../../api/productApi';
import { wishlistApi } from '../../api/wishlistApi';
import ImageGallery from '../../components/product/ImageGallery';
import StarRating from '../../components/ui/StarRating';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ReviewSection from '../../components/product/ReviewSection';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    setLoading(true);
    productApi.getProductBySlug(slug).then((res) => setProduct(res.data.product)).finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'buyer' && product) {
      wishlistApi.getWishlist().then((res) => setWishlisted(res.data.wishlist.some((p) => p._id === product._id)));
    }
  }, [isAuthenticated, user, product]);

  const toggleWishlist = async () => {
    if (!isAuthenticated) return toast.error('Please log in to save items');
    try {
      if (wishlisted) {
        await wishlistApi.removeFromWishlist(product._id);
        setWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistApi.addToWishlist(product._id);
        setWishlisted(true);
        toast.success('Added to wishlist');
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) return toast.error('Please log in to add items to your cart');
    if (user?.role !== 'buyer') return toast.error('Only buyer accounts can shop');
    try {
      await addToCart(product._id, qty);
    } catch { /* handled */ }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary-500)]" />
      </div>
    );
  }

  if (!product) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center">Product not found.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid lg:grid-cols-2 gap-12">
        <ImageGallery images={product.images} />

        <div>
          <Link to={`/products?category=${product.category?._id}`} className="text-xs font-medium text-[var(--color-primary-500)] uppercase tracking-wide">
            {product.category?.name}
          </Link>
          <h1 className="font-display font-bold text-3xl mt-2">{product.name}</h1>
          <div className="flex items-center gap-3 mt-3">
            <StarRating rating={product.ratings} showValue count={product.numReviews} />
            <span className="text-sm text-[var(--color-ink-muted)]">·</span>
            <Link to={`/products?seller=${product.seller?._id}`} className="text-sm text-[var(--color-ink-muted)] flex items-center gap-1">
              <Store className="w-3.5 h-3.5" /> {product.seller?.sellerProfile?.storeName || product.seller?.name}
            </Link>
          </div>

          <div className="flex items-baseline gap-3 mt-5">
            <span className="font-display font-bold text-4xl">${product.finalPrice?.toFixed(2)}</span>
            {product.discount > 0 && (
              <>
                <span className="text-lg text-[var(--color-ink-muted)] line-through">${product.price?.toFixed(2)}</span>
                <Badge variant="accent">-{product.discount}%</Badge>
              </>
            )}
          </div>

          <p className="text-sm mt-2">
            {product.stock === 0 ? (
              <span className="text-[var(--color-danger-500)] font-medium">Out of stock</span>
            ) : product.stock <= product.lowStockThreshold ? (
              <span className="text-[var(--color-accent-600)] font-medium">Only {product.stock} left in stock</span>
            ) : (
              <span className="text-[var(--color-success-500)] font-medium">In stock</span>
            )}
          </p>

          <p className="text-[var(--color-ink-muted)] mt-6 leading-relaxed">{product.description}</p>

          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {product.tags.map((t) => <Badge key={t} variant="neutral">{t}</Badge>)}
            </div>
          )}

          <div className="flex items-center gap-4 mt-8">
            <div className="flex items-center border border-[var(--color-border)] dark:border-[var(--color-dark-border)] rounded-xl">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center"><Minus className="w-4 h-4" /></button>
              <span className="w-10 text-center font-medium">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="w-10 h-10 flex items-center justify-center"><Plus className="w-4 h-4" /></button>
            </div>
            <Button onClick={handleAddToCart} disabled={product.stock === 0} icon={ShoppingCart} className="flex-1">
              Add to cart
            </Button>
            <button
              onClick={toggleWishlist}
              className="w-11 h-11 rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] flex items-center justify-center shrink-0"
            >
              <Heart className={`w-5 h-5 ${wishlisted ? 'fill-[var(--color-danger-500)] text-[var(--color-danger-500)]' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-16 max-w-3xl">
        <h2 className="font-display font-bold text-xl mb-6">Customer reviews</h2>
        <ReviewSection product={product} onUpdated={setProduct} />
      </div>
    </div>
  );
}
