import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import { productApi } from '../../api/productApi';
import { wishlistApi } from '../../api/wishlistApi';
import ProductCard from '../../components/product/ProductCard';
import FilterSidebar from '../../components/product/FilterSidebar';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ products: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const { isAuthenticated, user } = useAuth();

  const filters = Object.fromEntries(searchParams.entries());

  const fetchProducts = useCallback(() => {
    setLoading(true);
    productApi
      .getProducts(filters)
      .then((res) => setResult(res.data))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'buyer') {
      wishlistApi.getWishlist().then((res) => setWishlistIds(new Set(res.data.wishlist.map((p) => p._id))));
    }
  }, [isAuthenticated, user]);

  const updateFilters = (next) => {
    const cleaned = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v !== undefined));
    setSearchParams(cleaned);
  };

  const toggleWishlist = async (productId) => {
    try {
      if (wishlistIds.has(productId)) {
        await wishlistApi.removeFromWishlist(productId);
        setWishlistIds((prev) => { const next = new Set(prev); next.delete(productId); return next; });
      } else {
        await wishlistApi.addToWishlist(productId);
        setWishlistIds((prev) => new Set(prev).add(productId));
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl">
            {filters.search ? `Results for "${filters.search}"` : 'All products'}
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)] mt-1">{result.total} products found</p>
        </div>
        <button
          onClick={() => setMobileFilters(true)}
          className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] text-sm font-medium"
        >
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </button>
      </div>

      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        <aside className="hidden lg:block">
          <FilterSidebar filters={filters} onChange={updateFilters} />
        </aside>

        {mobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFilters(false)} />
            <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-[var(--color-surface-elevated)] dark:bg-[var(--color-dark-surface-elevated)] p-5 overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold">Filters</h3>
                <button onClick={() => setMobileFilters(false)}><X className="w-5 h-5" /></button>
              </div>
              <FilterSidebar filters={filters} onChange={updateFilters} />
            </div>
          </div>
        )}

        <div>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
              {Array.from({ length: 9 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : result.products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No products found"
              description="Try adjusting your filters or search terms."
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                {result.products.map((p) => (
                  <ProductCard key={p._id} product={p} isWishlisted={wishlistIds.has(p._id)} onToggleWishlist={toggleWishlist} />
                ))}
              </div>
              {result.pages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: result.pages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => updateFilters({ ...filters, page: i + 1 })}
                      className={`w-9 h-9 rounded-lg text-sm font-medium ${
                        Number(filters.page || 1) === i + 1
                          ? 'bg-[var(--color-primary-500)] text-white'
                          : 'border border-[var(--color-border)] dark:border-[var(--color-dark-border)]'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
