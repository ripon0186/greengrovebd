import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Sprout, Star, Instagram } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { QuickViewDialog } from '../components/QuickViewDialog';

export function HomePage() {
  const { lang, t, pick } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    document.title = `${t.brand} — ${t.brandTagline}`;
  }, [t]);

  useEffect(() => {
    Promise.all([
      api.getCategories().catch(() => []),
      api.getProducts().catch(() => []),
      api.getFeaturedReviews().catch(() => []),
    ]).then(([cats, prods, revs]) => {
      setCategories(cats);
      setProducts(prods);
      setReviews(revs);
    });
  }, []);

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_bestseller).slice(0, 4);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);

  const whyIcons = [Sprout, Leaf, ShieldCheck, Sparkles];

  const galleryShots = [
    { src: '/images/hero-botanical.jpg', caption: 'Gulshan Residence · Golden Pedestal' },
    { src: '/images/cat-marble-queen.jpg', caption: 'Banani Studio · Marble Queen' },
    { src: '/images/cat-cuttings.jpg', caption: 'Apothecary Hydro-Propagation' },
    { src: '/images/cat-hanging.jpg', caption: 'Dhanmondi Terrace · Linen Hanger' },
    { src: '/images/cat-variegated.jpg', caption: "N'Joy in Matte Sage Stoneware" },
    { src: '/images/cat-golden.jpg', caption: 'Forest Ceramic Signature Series' },
  ];

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterMsg('');
    try {
      await api.subscribeNewsletter({ email: newsletterEmail.trim(), language: lang });
      setNewsletterMsg(t.sections.newsletterSuccess);
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMsg(err.message);
    }
  };

  return (
    <div className="bg-[#F7F5EF]">
      {/* 1. LUXURY HERO SECTION */}
      <section className="relative min-h-[82vh] lg:min-h-[88vh] flex items-center overflow-hidden bg-[#E9E2D5]">
        <img
          src="/images/hero-botanical.jpg"
          alt="Golden Money Plant in sculpted fluted cream ceramic pot on travertine plinth"
          fetchpriority="high"
          loading="eager"
          width="1600"
          height="900"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Soft editorial scrim for magazine legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#F7F5EF]/94 via-[#F7F5EF]/72 to-transparent lg:w-3/4"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-20 lg:py-28">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.26em] text-[#557A5C] font-semibold mb-5">
              <span className="w-8 h-px bg-[#B49A65]" />
              <span>{t.hero.eyebrow}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-light tracking-[-0.02em] leading-[1.08] text-[#183D32]">
              {t.hero.headline}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#252923]/80 leading-relaxed font-normal max-w-md">
              {t.hero.subheading}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#557A5C] transition-all duration-300 shadow-lg shadow-[#183D32]/15"
              >
                <span>{t.hero.ctaExplore}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#183D32]/35 bg-[#F7F5EF]/75 backdrop-blur-md text-[#183D32] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#183D32] hover:text-[#F7F5EF] transition-all duration-300"
              >
                <span>{t.hero.ctaStory}</span>
              </Link>
            </div>

            <p className="mt-10 text-[11px] uppercase tracking-[0.22em] text-[#557A5C] font-medium">
              {t.hero.scrollNote}
            </p>
          </div>
        </div>
      </section>

      {/* 2. FEATURED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#B49A65] font-semibold">
              01 · Atelier Curations
            </span>
            <h2 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2 tracking-tight">
              {t.sections.featuredCollections}
            </h2>
            <p className="text-sm sm:text-base text-[#252923]/70 mt-2 max-w-xl">
              {t.sections.featuredCollectionsSub}
            </p>
          </div>
          <Link
            to="/shop?featured=true"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#183D32] hover:text-[#557A5C] shrink-0"
          >
            <span>{t.nav.shop}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORIES (11 Botanical Chapters) */}
      <section className="bg-[#E9E2D5]/55 border-y border-[#E9E2D5] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-12">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#557A5C] font-semibold">
              02 · Botanical Taxonomy
            </span>
            <h2 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2 tracking-tight">
              {t.sections.categories}
            </h2>
            <p className="text-sm sm:text-base text-[#252923]/70 mt-2">
              {t.sections.categoriesSub}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group relative rounded-2xl overflow-hidden bg-[#F7F5EF] border border-[#E9E2D5] hover:border-[#557A5C] transition-all duration-500"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#E9E2D5]">
                  <img
                    src={cat.image_url || '/images/cat-golden.jpg'}
                    alt={pick(cat, 'name')}
                    loading="lazy"
                    width="480"
                    height="640"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="p-4 bg-[#F7F5EF]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-medium text-[#183D32] group-hover:text-[#557A5C] transition-colors truncate">
                      {pick(cat, 'name')}
                    </h3>
                    <ArrowRight className="w-4 h-4 text-[#B49A65] shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                  <p className="text-xs text-[#252923]/60 mt-1 line-clamp-1">
                    {pick(cat, 'description')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. BEST SELLING PLANTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#B49A65] font-semibold">
              03 · Most Coveted
            </span>
            <h2 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2 tracking-tight">
              {t.sections.bestSelling}
            </h2>
            <p className="text-sm sm:text-base text-[#252923]/70 mt-2 max-w-xl">
              {t.sections.bestSellingSub}
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#183D32] hover:text-[#557A5C]"
          >
            <span>{t.hero.ctaExplore}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      </section>

      {/* 5. BOTANICAL LIFESTYLE BANNER */}
      <section className="relative overflow-hidden bg-[#183D32] text-[#F7F5EF]">
        <div className="grid lg:grid-cols-2 items-center">
          <div className="aspect-[16/10] lg:aspect-auto lg:h-[520px] overflow-hidden">
            <img
              src="/images/lifestyle-banner.jpg"
              alt="Sunlit living room corner styled with trailing money plant"
              loading="lazy"
              width="1200"
              height="680"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="px-6 sm:px-12 lg:px-16 py-14 lg:py-20 space-y-6">
            <span className="inline-block text-[11px] uppercase tracking-[0.24em] text-[#B49A65] font-semibold">
              Green Grove Atelier
            </span>
            <h2 className="text-3xl sm:text-4xl font-light leading-tight tracking-tight">
              {t.sections.lifestyleTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#F7F5EF]/80 leading-relaxed max-w-lg">
              {t.sections.lifestyleSub}
            </p>
            <div className="pt-2">
              <Link
                to="/shop?category=premium-collections"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F7F5EF] text-[#183D32] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#B49A65] transition-colors"
              >
                <span>{t.sections.lifestyleCta}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#557A5C] font-semibold">
              04 · Fresh From The Conservatory
            </span>
            <h2 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2 tracking-tight">
              {t.sections.newArrivals}
            </h2>
            <p className="text-sm sm:text-base text-[#252923]/70 mt-2 max-w-xl">
              {t.sections.newArrivalsSub}
            </p>
          </div>
          <Link
            to="/shop?sort=newest"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#183D32] hover:text-[#557A5C]"
          >
            <span>{t.shop.sortNewest}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      </section>

      {/* 7. WHY CHOOSE GREEN GROVE BD */}
      <section className="bg-[#E9E2D5]/45 border-y border-[#E9E2D5] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#B49A65] font-semibold">
              05 · The Atelier Standard
            </span>
            <h2 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2 tracking-tight">
              {t.sections.whyTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#252923]/70 mt-2">{t.sections.whySub}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.whyItems.map((item, idx) => {
              const Icon = whyIcons[idx % whyIcons.length];
              return (
                <div
                  key={item.title}
                  className="p-7 rounded-2xl bg-[#F7F5EF] border border-[#E9E2D5] flex flex-col gap-4"
                >
                  <div className="w-11 h-11 rounded-full bg-[#183D32]/8 text-[#183D32] flex items-center justify-center">
                    <Icon className="w-5 h-5 stroke-[1.5]" />
                  </div>
                  <h3 className="text-base font-semibold text-[#183D32]">{item.title}</h3>
                  <p className="text-sm text-[#252923]/72 leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. PLANT CARE GUIDE PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center bg-[#E9E2D5]/45 border border-[#E9E2D5] rounded-3xl overflow-hidden">
          <div className="lg:col-span-6 h-full min-h-[320px] overflow-hidden">
            <img
              src="/images/care-editorial.jpg"
              alt="Close-up of marbled Epipremnum aureum foliage in daylight"
              loading="lazy"
              width="900"
              height="650"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 space-y-5">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#557A5C] font-semibold">
              {t.care.readTime}
            </span>
            <h2 className="text-3xl sm:text-4xl font-light text-[#183D32] tracking-tight">
              {t.sections.carePreviewTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#252923]/75 leading-relaxed">
              {t.sections.carePreviewSub}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5]">
                <p className="font-semibold text-[#183D32]">
                  {lang === 'bn' ? 'আলো ও ভ্যারিগেশন' : 'Light & Variegation'}
                </p>
                <p className="text-[#252923]/70 mt-1">
                  {lang === 'bn'
                    ? 'উজ্জ্বল পরোক্ষ আলো মার্বেল নকশা উজ্জ্বল রাখে।'
                    : 'Bright indirect light preserves creamy marbling.'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5]">
                <p className="font-semibold text-[#183D32]">
                  {lang === 'bn' ? 'শিকড়ের সুস্থতা' : 'Root Aeration'}
                </p>
                <p className="text-[#252923]/70 mt-1">
                  {lang === 'bn'
                    ? 'উপরের ২ ইঞ্চি মাটি শুকালে তবেই পানি দিন।'
                    : 'Allow top 1–2 inches of soil to dry before watering.'}
                </p>
              </div>
            </div>
            <div className="pt-2">
              <Link
                to="/plant-care"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#557A5C] transition-colors"
              >
                <span>{t.sections.careReadFull}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CUSTOMER REVIEWS */}
      <section className="bg-[#E9E2D5]/35 border-t border-[#E9E2D5] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#B49A65] font-semibold">
              06 · Verified Patrons
            </span>
            <h2 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2 tracking-tight">
              {t.sections.reviewsTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#252923]/70 mt-2">{t.sections.reviewsSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev) => (
              <blockquote
                key={rev.id}
                className="p-7 rounded-2xl bg-[#F7F5EF] border border-[#E9E2D5] flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#B49A65]" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#252923]/85 leading-relaxed">
                    “{lang === 'bn' && rev.comment_bn ? rev.comment_bn : rev.comment_en}”
                  </p>
                </div>
                <footer className="pt-3 border-t border-[#E9E2D5] text-xs">
                  <p className="font-semibold text-[#183D32]">{rev.customer_name}</p>
                  <p className="text-[#557A5C]">{rev.location}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 10. INSTAGRAM / SOCIAL GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#557A5C] font-semibold inline-flex items-center gap-1.5">
              <Instagram className="w-3.5 h-3.5" /> Community Sanctuary
            </span>
            <h2 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2 tracking-tight">
              {t.sections.galleryTitle}
            </h2>
            <p className="text-sm text-[#252923]/70 mt-1.5">{t.sections.gallerySub}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {galleryShots.map((shot, i) => (
            <div
              key={i}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#E9E2D5]"
            >
              <img
                src={shot.src}
                alt={shot.caption}
                loading="lazy"
                width="360"
                height="480"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[#183D32]/55 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3.5">
                <span className="text-[11px] text-[#F7F5EF] leading-snug">{shot.caption}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 11. NEWSLETTER SUBSCRIPTION (Selective Liquid Glass Panel) */}
      <section className="relative py-20 lg:py-24 px-4 sm:px-6 lg:px-10 overflow-hidden bg-[#E9E2D5]">
        <img
          src="/images/care-editorial.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 max-w-2xl mx-auto rounded-3xl p-8 sm:p-12 liquid-glass text-center">
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#183D32] font-semibold">
            Private Conservatory List
          </span>
          <h2 className="text-2xl sm:text-3xl font-light text-[#183D32] mt-2">
            {t.sections.newsletterTitle}
          </h2>
          <p className="text-sm text-[#252923]/75 mt-2.5 max-w-md mx-auto">
            {t.sections.newsletterSub}
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <label htmlFor="home-newsletter-email" className="visually-hidden">
              {t.sections.newsletterPlaceholder}
            </label>
            <input
              id="home-newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder={t.sections.newsletterPlaceholder}
              className="flex-1 px-5 py-3.5 rounded-full bg-white/85 border border-[#E9E2D5] text-sm text-[#252923]"
            />
            <button
              type="submit"
              className="px-7 py-3.5 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#557A5C] transition-colors shrink-0"
            >
              {t.sections.newsletterBtn}
            </button>
          </form>

          {newsletterMsg && (
            <p role="status" className="mt-3 text-xs font-medium text-[#183D32]">
              {newsletterMsg}
            </p>
          )}
        </div>
      </section>

      <QuickViewDialog product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
