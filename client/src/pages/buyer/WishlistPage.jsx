import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { wishlistApi } from '../../api/wishlistApi';
import ProductCard from '../../components/product/ProductCard';
import EmptyState from '../../components/ui/EmptyState';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';
import { Link } from 'react-router-dom';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => wishlistApi.getWishlist().then((res) => setWishlist(res.data.wishlist)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const remove = async (productId) => {
    try {
      await wishlistApi.removeFromWishlist(productId);
      setWishlist((prev) => prev.filter((p) => p._id !== productId));
      toast.success('Removed from wishlist');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-2xl mb-6 flex items-center gap-2">
        <Heart className="w-6 h-6" /> My wishlist
      </h1>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : wishlist.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save products you love so you can find them easily later."
          action={<Link to="/products"><Button>Browse products</Button></Link>}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {wishlist.map((p) => (
            <ProductCard key={p._id} product={p} isWishlisted onToggleWishlist={remove} />
          ))}
        </div>
      )}
    </div>
  );
}
