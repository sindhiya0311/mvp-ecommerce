import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Truck } from 'lucide-react';
import { productApi } from '../../api/productApi';
import { categoryApi } from '../../api/categoryApi';
import ProductCard from '../../components/product/ProductCard';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { wishlistApi } from '../../api/wishlistApi';
import toast from 'react-hot-toast';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    Promise.all([
      productApi.getProducts({ sort: 'newest', limit: 8 }),
      categoryApi.getCategories(),
    ])
      .then(([p, c]) => {
        setProducts(p.data.products);
        setCategories(c.data.categories);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'buyer') {
      wishlistApi.getWishlist().then((res) => setWishlistIds(new Set(res.data.wishlist.map((p) => p._id))));
    }
  }, [isAuthenticated, user]);

  const toggleWishlist = async (productId) => {
    try {
      if (wishlistIds.has(productId)) {
        await wishlistApi.removeFromWishlist(productId);
        setWishlistIds((prev) => { const next = new Set(prev); next.delete(productId); return next; });
        toast.success('Removed from wishlist');
      } else {
        await wishlistApi.addToWishlist(productId);
        setWishlistIds((prev) => new Set(prev).add(productId));
        toast.success('Added to wishlist');
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-[var(--color-primary-50)] text-[var(--color-primary-600)] mb-5">
              <Sparkles className="w-3.5 h-3.5" /> Built for independent sellers
            </span>
            <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[1.1] tracking-tight">
              Every seller.<br />One marketplace.
            </h1>
            <p className="text-[var(--color-ink-muted)] mt-5 text-lg max-w-md">
              Discover thousands of products from independent sellers — or open your own storefront in minutes.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/products" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-primary-500)] text-white font-medium hover:bg-[var(--color-primary-600)] transition">
                Browse products <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/register?role=seller" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] font-medium hover:bg-black/5 dark:hover:bg-white/5 transition">
                Start selling
              </Link>
            </div>
            <div className="flex gap-6 mt-10 text-sm text-[var(--color-ink-muted)]">
              <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[var(--color-success-500)]" /> Buyer protection</div>
              <div className="flex items-center gap-2"><Truck className="w-4 h-4 text-[var(--color-success-500)]" /> Order tracking</div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid grid-cols-2 gap-4"
          >
            {products.slice(0, 4).map((p, i) => (
              <div key={p._id} className={`rounded-2xl overflow-hidden aspect-square bg-black/5 ${i === 1 ? 'mt-8' : i === 2 ? '-mt-4' : ''}`}>
                <img src={p.images?.[0]?.url} alt={p.name} className="w-full h-full object-cover" />
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="font-display font-bold text-2xl mb-6">Shop by category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((c) => (
            <Link key={c._id} to={`/products?category=${c._id}`} className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-black/5">
              <img src={c.image?.url} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 p-4">
                <p className="text-white font-semibold">{c.name}</p>
                <p className="text-white/80 text-xs">{c.productCount} products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-2xl">New arrivals</h2>
          <Link to="/products" className="text-sm font-medium text-[var(--color-primary-500)] flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : products.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  isWishlisted={wishlistIds.has(p._id)}
                  onToggleWishlist={toggleWishlist}
                />
              ))}
        </div>
      </section>
    </div>
  );
}
