import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryApi } from '../../api/categoryApi';
import Skeleton from '../../components/ui/Skeleton';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryApi.getCategories().then((res) => setCategories(res.data.categories)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-2xl mb-6">All categories</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[4/3]" />)
          : categories.map((c) => (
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
    </div>
  );
}
