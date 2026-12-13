import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { formatBDT } from './BrandLogo';

export function ProductCard({ product, onQuickView }) {
  const { t, pick } = useLanguage();
  const { addItem, toggleWishlist, isWishlisted } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const name = pick(product, 'name');
  const shortDesc = pick(product, 'short_desc');
  const image = (product.images && product.images[0]) || '/images/cat-golden.jpg';
  const wishlisted = isWishlisted(product.id);
  const inStock = product.stock > 0;
  const hasDiscount = product.compare_at_bdt && product.compare_at_bdt > product.price_bdt;
  const discountPct = hasDiscount
    ? Math.round(((product.compare_at_bdt - product.price_bdt) / product.compare_at_bdt) * 100)
    : 0;

  const handleAdd = () => {
    if (!inStock) return;
    addItem(product, null, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group flex flex-col bg-[#F7F5EF] border border-[#E9E2D5] rounded-2xl overflow-hidden transition-all duration-500 hover:border-[#A8B5A0] hover:shadow-[0_18px_40px_-18px_rgba(24,61,50,0.18)]">
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#E9E2D5]/55">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={image}
            alt={name}
            loading="lazy"
            width="600"
            height="800"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 pointer-events-none">
          {hasDiscount && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wider uppercase bg-[#183D32] text-[#F7F5EF]">
              -{discountPct}% {t.product.saveLabel}
            </span>
          )}
          {!inStock && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wider uppercase bg-[#252923]/85 text-[#F7F5EF]">
              {t.product.outOfStock}
            </span>
          )}
        </div>

        {/* Wishlist & Quick View */}
        <div className="absolute top-3.5 right-3.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={`${wishlisted ? t.product.wishlistSaved : t.product.wishlistAdd}: ${name}`}
            aria-pressed={wishlisted}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm ${
              wishlisted
                ? 'bg-[#183D32] text-[#F7F5EF]'
                : 'bg-[#F7F5EF]/88 text-[#252923] hover:bg-[#183D32] hover:text-[#F7F5EF] backdrop-blur-md'
            }`}
          >
            <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`${t.product.quickView}: ${name}`}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F7F5EF]/88 text-[#252923] hover:bg-[#183D32] hover:text-[#F7F5EF] backdrop-blur-md transition-all duration-300 shadow-sm opacity-100 md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#557A5C] mb-1.5">
          <span className="truncate italic font-medium">{product.botanical_name}</span>
          <span className={inStock ? 'text-[#557A5C]' : 'text-[#8C4A3E]'}>
            {inStock
              ? product.stock <= 5
                ? t.product.lowStock
                : t.product.inStock
              : t.product.outOfStock}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-base sm:text-lg font-medium text-[#252923] hover:text-[#183D32] transition-colors line-clamp-1"
        >
          {name}
        </Link>

        <p className="text-xs sm:text-sm text-[#252923]/70 mt-1.5 line-clamp-2 leading-relaxed flex-1">
          {shortDesc}
        </p>

        <div className="mt-4 pt-3.5 border-t border-[#E9E2D5] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base sm:text-lg font-semibold text-[#183D32]">
              {formatBDT(product.price_bdt)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#252923]/45 line-through">
                {formatBDT(product.compare_at_bdt)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-medium tracking-wide transition-all duration-300 ${
              !inStock
                ? 'bg-[#E9E2D5] text-[#252923]/45 cursor-not-allowed'
                : justAdded
                ? 'bg-[#557A5C] text-[#F7F5EF]'
                : 'bg-[#183D32] text-[#F7F5EF] hover:bg-[#557A5C] active:scale-95'
            }`}
          >
            {justAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
            <span>{justAdded ? t.product.added : t.product.addToCart}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
