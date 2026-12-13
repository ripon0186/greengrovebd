import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { QuickViewDialog } from '../components/QuickViewDialog';

export function ShopPage() {
  const { t, pick } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'featured';
  const featured = searchParams.get('featured') || '';
  const inStockOnly = searchParams.get('in_stock') === 'true';

  useEffect(() => {
    document.title = `${t.shop.title} | ${t.brand}`;
  }, [t]);

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getProducts({
        category: selectedCategory,
        search: searchQuery,
        sort,
        featured: featured === 'true' ? 'true' : '',
        in_stock: inStockOnly ? 'true' : '',
      })
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchQuery, sort, featured, inStockOnly]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      {/* Editorial Header */}
      <div className="border-b border-[#E9E2D5] pb-8 mb-8">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[#557A5C] font-semibold">
          {t.brand}
        </span>
        <h1 className="text-3xl sm:text-5xl font-light text-[#183D32] mt-2 tracking-tight">
          {t.shop.title}
        </h1>
        <p className="text-sm sm:text-base text-[#252923]/75 mt-2.5 max-w-2xl">{t.shop.subtitle}</p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 mb-6" role="navigation" aria-label="Categories">
        <button
          type="button"
          onClick={() => updateParam('category', '')}
          className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide border transition-colors ${
            !selectedCategory
              ? 'bg-[#183D32] text-[#F7F5EF] border-[#183D32]'
              : 'bg-white/60 text-[#252923] border-[#E9E2D5] hover:border-[#183D32]'
          }`}
        >
          {t.shop.allCategories}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => updateParam('category', cat.slug)}
            className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide border transition-colors ${
              selectedCategory === cat.slug
                ? 'bg-[#183D32] text-[#F7F5EF] border-[#183D32]'
                : 'bg-white/60 text-[#252923] border-[#E9E2D5] hover:border-[#183D32]'
            }`}
          >
            {pick(cat, 'name')} ({cat.product_count})
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-[#E9E2D5]/45 border border-[#E9E2D5] mb-8">
        <search className="flex-1 max-w-md">
          <div className="relative">
            <label htmlFor="shop-search" className="visually-hidden">
              {t.nav.searchPlaceholder}
            </label>
            <Search className="w-4 h-4 text-[#557A5C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="shop-search"
              type="search"
              value={searchQuery}
              onChange={(e) => updateParam('search', e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
            />
          </div>
        </search>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#252923] cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => updateParam('in_stock', e.target.checked ? 'true' : '')}
              className="accent-[#183D32] w-4 h-4"
            />
            <span>{t.shop.inStockOnly}</span>
          </label>

          <div className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#557A5C]" />
            <label htmlFor="shop-sort" className="visually-hidden">
              {t.shop.sortBy}
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3.5 py-2 rounded-full bg-[#F7F5EF] border border-[#E9E2D5] text-xs font-medium text-[#252923]"
            >
              <option value="featured">{t.shop.sortFeatured}</option>
              <option value="price_asc">{t.shop.sortPriceAsc}</option>
              <option value="price_desc">{t.shop.sortPriceDesc}</option>
              <option value="newest">{t.shop.sortNewest}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-xs uppercase tracking-[0.18em] text-[#557A5C] font-medium mb-6">
        {t.shop.showing} {products.length} {t.shop.items}
      </p>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-2xl bg-[#E9E2D5]/70 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 rounded-3xl border border-[#E9E2D5] bg-white/40">
          <p className="text-base text-[#252923]/75">{t.shop.noResults}</p>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="mt-5 px-6 py-3 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.16em] font-medium"
          >
            {t.shop.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      )}

      <QuickViewDialog product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
