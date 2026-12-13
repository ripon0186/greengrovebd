import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Droplets,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldAlert,
  Star,
  Sun,
  Truck,
  Wind,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { api } from '../lib/api';
import { formatBDT } from '../components/BrandLogo';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { lang, t, pick } = useLanguage();
  const { addItem, setIsCartOpen, toggleWishlist, isWishlisted } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedPotIdx, setSelectedPotIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review form state
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revSuccess, setRevSuccess] = useState('');

  useEffect(() => {
    setLoading(true);
    setActiveImageIdx(0);
    setSelectedPotIdx(0);
    setQty(1);
    api
      .getProduct(slug)
      .then((data) => {
        setProduct(data);
        document.title = `${lang === 'bn' ? data.name_bn : data.name_en} | ${t.brand}`;
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug, lang, t.brand]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="aspect-[3/4] rounded-3xl bg-[#E9E2D5]/70 animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 bg-[#E9E2D5]/70 rounded-lg animate-pulse" />
            <div className="h-6 w-1/3 bg-[#E9E2D5]/70 rounded-lg animate-pulse" />
            <div className="h-32 w-full bg-[#E9E2D5]/70 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-light text-[#183D32]">Specimen Not Found</h1>
        <Link
          to="/shop"
          className="mt-6 inline-block px-6 py-3 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em]"
        >
          {t.cart.exploreBtn}
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/cat-golden.jpg'];
  const pots = product.pot_options || [];
  const chosenPot = pots[selectedPotIdx] || null;
  const unitPrice = Math.max(100, Number(product.price_bdt) + Number(chosenPot?.price_delta || 0));
  const inStock = product.stock > 0;
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(product, chosenPot, qty);
    setAddedFeedback(true);
    setIsCartOpen(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    addItem(product, chosenPot, qty);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setRevSubmitting(true);
    setRevSuccess('');
    try {
      const created = await api.submitReview(product.slug, {
        customer_name: revName,
        location: revCity || 'Dhaka',
        rating: revRating,
        comment_en: revComment,
        comment_bn: lang === 'bn' ? revComment : '',
      });
      setProduct((prev) => ({
        ...prev,
        reviews: [created, ...(prev.reviews || [])],
        review_count: (prev.review_count || 0) + 1,
      }));
      setRevName('');
      setRevCity('');
      setRevComment('');
      setRevSuccess(lang === 'bn' ? 'আপনার রিভিউ যুক্ত হয়েছে!' : 'Thank you — your review is live.');
    } catch {
      // handled gracefully
    } finally {
      setRevSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#557A5C] mb-8">
        <Link to="/" className="hover:text-[#183D32]">
          {t.brand}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-[#183D32]">
          {t.nav.shop}
        </Link>
        {product.category_slug && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/shop?category=${product.category_slug}`} className="hover:text-[#183D32]">
              {pick(product, 'category_name')}
            </Link>
          </>
        )}
      </nav>

      <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[3/4] rounded-3xl overflow-hidden bg-[#E9E2D5]/55 border border-[#E9E2D5]">
            <img
              src={images[activeImageIdx] || images[0]}
              alt={pick(product, 'name')}
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-24 rounded-2xl overflow-hidden border-2 transition-all ${
                    activeImageIdx === idx ? 'border-[#183D32]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Purchase Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs uppercase tracking-[0.22em] text-[#557A5C] italic font-medium">
                {product.botanical_name}
              </p>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider ${
                  inStock ? 'bg-[#A8B5A0]/25 text-[#183D32]' : 'bg-[#8C4A3E]/15 text-[#8C4A3E]'
                }`}
              >
                {inStock ? `${t.product.inStock} (${product.stock})` : t.product.outOfStock}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2 tracking-tight">
              {pick(product, 'name')}
            </h1>

            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-2xl sm:text-3xl font-semibold text-[#183D32]">
                {formatBDT(unitPrice)}
              </span>
              {product.compare_at_bdt && product.compare_at_bdt > product.price_bdt && (
                <span className="text-base text-[#252923]/45 line-through">
                  {formatBDT(product.compare_at_bdt)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#252923]/80 leading-relaxed">
            {pick(product, 'description')}
          </p>

          {/* Pot Options */}
          {pots.length > 0 && (
            <div className="space-y-2.5">
              <span className="block text-xs uppercase tracking-[0.18em] font-semibold text-[#183D32]">
                {t.product.potOption}
              </span>
              <div className="flex flex-wrap gap-2.5">
                {pots.map((pot, idx) => {
                  const delta = Number(pot.price_delta || 0);
                  return (
                    <button
                      key={pot.id}
                      type="button"
                      onClick={() => setSelectedPotIdx(idx)}
                      className={`px-4 py-2.5 rounded-full text-xs font-medium border transition-colors ${
                        selectedPotIdx === idx
                          ? 'bg-[#183D32] text-[#F7F5EF] border-[#183D32]'
                          : 'bg-white/65 text-[#252923] border-[#E9E2D5] hover:border-[#183D32]'
                      }`}
                    >
                      {lang === 'bn' ? pot.name_bn : pot.name_en}
                      {delta !== 0 ? ` (${delta > 0 ? '+' : ''}${formatBDT(delta)})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="pt-2 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#E9E2D5] rounded-full bg-white/75 h-12 px-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#E9E2D5]/60"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 20, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#E9E2D5]/60"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="flex-1 min-w-[190px] h-12 px-7 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#557A5C] transition-colors disabled:opacity-45 inline-flex items-center justify-center gap-2"
              >
                {addedFeedback && <Check className="w-4 h-4" />}
                <span>
                  {addedFeedback ? t.product.added : `${t.product.addToCart} · ${formatBDT(unitPrice * qty)}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={t.product.wishlistAdd}
                aria-pressed={wishlisted}
                className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors ${
                  wishlisted
                    ? 'bg-[#183D32] text-[#F7F5EF] border-[#183D32]'
                    : 'bg-white/75 border-[#E9E2D5] text-[#252923] hover:border-[#183D32]'
                }`}
              >
                <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="w-full h-12 rounded-full border border-[#183D32] text-[#183D32] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#183D32] hover:text-[#F7F5EF] transition-colors disabled:opacity-45"
            >
              {t.product.buyNow}
            </button>
          </div>

          {/* Botanical Care Specifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
            <div className="p-4 rounded-2xl bg-[#E9E2D5]/45 border border-[#E9E2D5] flex items-start gap-3">
              <Ruler className="w-5 h-5 text-[#557A5C] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-[#183D32]">{t.product.size}</p>
                <p className="text-xs text-[#252923]/80 mt-1">{pick(product, 'plant_size')}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#E9E2D5]/45 border border-[#E9E2D5] flex items-start gap-3">
              <Sun className="w-5 h-5 text-[#557A5C] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-[#183D32]">{t.product.light}</p>
                <p className="text-xs text-[#252923]/80 mt-1">{pick(product, 'light_req')}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#E9E2D5]/45 border border-[#E9E2D5] flex items-start gap-3">
              <Droplets className="w-5 h-5 text-[#557A5C] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-[#183D32]">{t.product.water}</p>
                <p className="text-xs text-[#252923]/80 mt-1">{pick(product, 'water_req')}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#E9E2D5]/45 border border-[#E9E2D5] flex items-start gap-3">
              <Wind className="w-5 h-5 text-[#557A5C] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-[#183D32]">{t.product.humidity}</p>
                <p className="text-xs text-[#252923]/80 mt-1">{pick(product, 'humidity')}</p>
              </div>
            </div>
          </div>

          {/* Delivery & Botanical Safety */}
          <div className="space-y-2.5 text-xs text-[#252923]/75 pt-2">
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white/65 border border-[#E9E2D5]">
              <Truck className="w-4 h-4 text-[#183D32] shrink-0 mt-0.5" />
              <span>{t.product.deliveryInfo}</span>
            </div>
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white/65 border border-[#E9E2D5]">
              <ShieldAlert className="w-4 h-4 text-[#B49A65] shrink-0 mt-0.5" />
              <span>{product.pet_friendly ? t.product.petSafe : t.product.toxicityNote}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews + Write Review */}
      <section className="mt-20 pt-14 border-t border-[#E9E2D5]">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-light text-[#183D32]">
              {t.product.reviewsTitle} ({product.reviews?.length || 0})
            </h2>

            {product.reviews?.length === 0 ? (
              <p className="text-sm text-[#252923]/65">
                {lang === 'bn' ? 'এখনো কোনো রিভিউ নেই।' : 'Be the first patron to review this specimen.'}
              </p>
            ) : (
              <div className="space-y-4">
                {product.reviews.map((rev) => (
                  <div key={rev.id} className="p-5 rounded-2xl bg-white/65 border border-[#E9E2D5]">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#183D32]">{rev.customer_name}</p>
                        <p className="text-xs text-[#557A5C]">{rev.location}</p>
                      </div>
                      <div className="flex gap-0.5 text-[#B49A65]">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[#252923]/80 mt-3 leading-relaxed">
                      {lang === 'bn' && rev.comment_bn ? rev.comment_bn : rev.comment_en}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              className="p-6 sm:p-7 rounded-3xl bg-[#E9E2D5]/45 border border-[#E9E2D5] space-y-4"
            >
              <h3 className="text-lg font-medium text-[#183D32]">{t.product.writeReview}</h3>

              <div>
                <label htmlFor="rev-name" className="block text-xs font-medium mb-1">
                  {t.product.yourName}
                </label>
                <input
                  id="rev-name"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-city" className="block text-xs font-medium mb-1">
                    {t.product.yourCity}
                  </label>
                  <input
                    id="rev-city"
                    value={revCity}
                    onChange={(e) => setRevCity(e.target.value)}
                    placeholder="Gulshan, Dhaka"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="rev-rating" className="block text-xs font-medium mb-1">
                    {t.product.rating}
                  </label>
                  <select
                    id="rev-rating"
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} ★
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="rev-comment" className="block text-xs font-medium mb-1">
                  {t.product.yourComment}
                </label>
                <textarea
                  id="rev-comment"
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={revSubmitting}
                className="w-full py-3 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#557A5C] transition-colors"
              >
                {t.product.submitReview}
              </button>

              {revSuccess && (
                <p role="status" className="text-xs font-medium text-[#183D32]">
                  {revSuccess}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {product.related_products?.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E9E2D5]">
          <h2 className="text-2xl sm:text-3xl font-light text-[#183D32] mb-8">{t.product.relatedTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {product.related_products.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
