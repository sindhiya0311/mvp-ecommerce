import { useEffect, useState } from 'react';
import { categoryApi } from '../../api/categoryApi';

const SORT_OPTIONS = [
  { value: '', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popularity', label: 'Most Popular' },
  { value: 'discount', label: 'Biggest Discount' },
];

export default function FilterSidebar({ filters, onChange }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoryApi.getCategories().then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  const update = (key, value) => onChange({ ...filters, [key]: value, page: 1 });

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-semibold mb-3">Sort by</h4>
        <select
          value={filters.sort || ''}
          onChange={(e) => update('sort', e.target.value)}
          className="w-full rounded-lg border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-3 py-2 text-sm outline-none"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div>
        <h4 className="text-sm font-semibold mb-3">Category</h4>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="radio" name="category" checked={!filters.category} onChange={() => update('category', '')} />
            All categories
          </label>
          {categories.map((c) => (
            <label key={c._id} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="category"
                checked={filters.category === c._id}
                onChange={() => update('category', c._id)}
              />
              {c.name} <span className="text-[var(--color-ink-muted)]">({c.productCount})</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold mb-3">Price range</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => update('minPrice', e.target.value)}
            className="w-1/2 rounded-lg border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-2 py-1.5 text-sm outline-none"
          />
          <span className="text-[var(--color-ink-muted)]">–</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => update('maxPrice', e.target.value)}
            className="w-1/2 rounded-lg border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-2 py-1.5 text-sm outline-none"
          />
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold mb-3">Minimum rating</h4>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="rating"
                checked={String(filters.rating) === String(r)}
                onChange={() => update('rating', r)}
              />
              {r}+ stars
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="radio" name="rating" checked={!filters.rating} onChange={() => update('rating', '')} />
            Any rating
          </label>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={filters.inStock === 'true'}
          onChange={(e) => update('inStock', e.target.checked ? 'true' : '')}
        />
        In stock only
      </label>
    </div>
  );
}
