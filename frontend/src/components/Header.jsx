import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, Heart, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { BrandLogo, formatBDT } from './BrandLogo';
import { api } from '../lib/api';

export function Header({ onOpenWishlist }) {
  const { lang, setLang, t, pick } = useLanguage();
  const { itemCount, setIsCartOpen, wishlist } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const searchDialogRef = useRef(null);
  const mobileDialogRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const d = searchDialogRef.current;
    if (!d) return;
    if (searchOpen && !d.open) d.showModal();
    else if (!searchOpen && d.open) d.close();
  }, [searchOpen]);

  useEffect(() => {
    const d = mobileDialogRef.current;
    if (!d) return;
    if (mobileMenuOpen && !d.open) d.showModal();
    else if (!mobileMenuOpen && d.open) d.close();
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const term = query.trim();
    const timer = setTimeout(async () => {
      if (!term) {
        setResults([]);
        return;
      }
      setSearching(true);
      try {
        const data = await api.getProducts({ search: term });
        setResults(data.slice(0, 6));
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const navItems = [
    { to: '/shop', label: t.nav.shop },
    { to: '/shop?featured=true', label: t.nav.collections },
    { to: '/plant-care', label: t.nav.plantCare },
    { to: '/about', label: t.nav.about },
    { to: '/about#contact', label: t.nav.contact },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 px-4 py-2 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs font-medium"
      >
        {t.nav.skipToContent}
      </a>

      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'liquid-glass border-b border-[#E9E2D5]/80 py-3'
            : 'bg-[#F7F5EF]/70 backdrop-blur-md border-b border-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          {/* Mobile menu trigger + Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.nav.menu}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 rounded-full border border-[#E9E2D5] flex items-center justify-center text-[#183D32] hover:bg-[#E9E2D5]/60 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/" aria-label="GREEN GROVE BD Home" className="shrink-0">
              <BrandLogo />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-xs uppercase tracking-[0.18em] font-medium transition-colors py-1 border-b ${
                    isActive
                      ? 'text-[#183D32] border-[#B49A65]'
                      : 'text-[#252923]/80 border-transparent hover:text-[#183D32] hover:border-[#A8B5A0]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Bilingual Switcher */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full border border-[#E9E2D5] bg-[#F7F5EF]/80 p-0.5 text-[11px] font-medium"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 py-1.5 rounded-full transition-colors ${
                  lang === 'en' ? 'bg-[#183D32] text-[#F7F5EF]' : 'text-[#252923]/75 hover:text-[#183D32]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                aria-pressed={lang === 'bn'}
                className={`px-2.5 py-1.5 rounded-full transition-colors ${
                  lang === 'bn' ? 'bg-[#183D32] text-[#F7F5EF]' : 'text-[#252923]/75 hover:text-[#183D32]'
                }`}
              >
                বাংলা
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.nav.searchTitle}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#252923] hover:bg-[#E9E2D5]/70 hover:text-[#183D32] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={t.footer.wishlistTitle}
              className="hidden sm:flex relative w-10 h-10 rounded-full items-center justify-center text-[#252923] hover:bg-[#E9E2D5]/70 hover:text-[#183D32] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B49A65]" />
              )}
            </button>

            <Link
              to="/admin"
              aria-label={t.nav.admin}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#252923] hover:bg-[#E9E2D5]/70 hover:text-[#183D32] transition-colors"
            >
              <User className="w-[18px] h-[18px]" />
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`${t.cart.title} (${itemCount})`}
              className="relative inline-flex items-center gap-2 pl-3 pr-3.5 h-10 rounded-full bg-[#183D32] text-[#F7F5EF] hover:bg-[#557A5C] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-semibold tabular-nums" aria-live="polite">
                {itemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Liquid-Glass Search Overlay Dialog */}
      <dialog
        ref={searchDialogRef}
        onClose={() => setSearchOpen(false)}
        onClick={(e) => {
          const r = searchDialogRef.current.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            setSearchOpen(false);
          }
        }}
        aria-labelledby="search-overlay-title"
        className="mx-auto mt-16 w-[min(92vw,720px)] rounded-3xl p-6 sm:p-8 liquid-glass text-[#252923] shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h1 id="search-overlay-title" className="text-sm uppercase tracking-[0.2em] font-semibold text-[#183D32]">
            {t.nav.searchTitle}
          </h1>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={t.nav.close}
            className="w-9 h-9 rounded-full border border-[#E9E2D5] flex items-center justify-center hover:bg-[#E9E2D5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <search>
          <form onSubmit={handleSearchSubmit} className="relative">
            <label htmlFor="global-search-input" className="visually-hidden">
              {t.nav.searchTitle}
            </label>
            <Search className="w-5 h-5 text-[#557A5C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="global-search-input"
              type="search"
              autofocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              autocorrect="off"
              autocapitalize="none"
              spellCheck="false"
              className="w-full pl-12 pr-28 py-3.5 rounded-full bg-white/85 border border-[#E9E2D5] text-sm text-[#252923] placeholder:text-[#252923]/45"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-5 py-2 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs font-medium tracking-wider uppercase hover:bg-[#557A5C]"
            >
              {t.nav.shop}
            </button>
          </form>
        </search>

        <div className="mt-5 space-y-2 max-h-80 overflow-y-auto">
          {searching && <p className="text-xs text-[#557A5C] py-2">Searching conservatory...</p>}
          {!searching && query.trim() && results.length === 0 && (
            <p className="text-sm text-[#252923]/65 py-3">{t.shop.noResults}</p>
          )}
          {results.map((prod) => (
            <Link
              key={prod.id}
              to={`/product/${prod.slug}`}
              onClick={() => setSearchOpen(false)}
              className="flex items-center justify-between gap-4 p-2.5 rounded-2xl hover:bg-white/75 transition-colors border border-transparent hover:border-[#E9E2D5]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={(prod.images && prod.images[0]) || '/images/cat-golden.jpg'}
                  alt={pick(prod, 'name')}
                  className="w-12 h-14 rounded-xl object-cover bg-[#E9E2D5]"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#183D32] truncate">{pick(prod, 'name')}</p>
                  <p className="text-xs italic text-[#557A5C] truncate">{prod.botanical_name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-semibold text-[#252923]">{formatBDT(prod.price_bdt)}</span>
                <ArrowRight className="w-4 h-4 text-[#557A5C]" />
              </div>
            </Link>
          ))}
        </div>
      </dialog>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        onClose={() => setMobileMenuOpen(false)}
        onClick={(e) => {
          const r = mobileDialogRef.current.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            setMobileMenuOpen(false);
          }
        }}
        aria-label="Mobile Navigation"
        className="ml-0 mr-auto my-0 h-dvh max-h-dvh w-[min(86vw,340px)] p-6 bg-[#F7F5EF] text-[#252923] border-r border-[#E9E2D5] shadow-2xl"
      >
        <div className="flex flex-col h-full justify-between">
          <div>
            <div className="flex items-center justify-between pb-5 border-b border-[#E9E2D5]">
              <BrandLogo />
              <button
                type="button"
                autofocus
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.nav.close}
                className="w-10 h-10 rounded-full border border-[#E9E2D5] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 px-3 rounded-xl text-base font-medium text-[#183D32] hover:bg-[#E9E2D5]/60 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWishlist();
                }}
                className="text-left py-3.5 px-3 rounded-xl text-base font-medium text-[#183D32] hover:bg-[#E9E2D5]/60 transition-colors"
              >
                {t.footer.wishlistTitle} ({wishlist.length})
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 px-3 rounded-xl text-base font-medium text-[#557A5C] hover:bg-[#E9E2D5]/60 transition-colors"
              >
                {t.nav.admin}
              </Link>
            </nav>
          </div>

          <div className="pt-5 border-t border-[#E9E2D5] text-xs text-[#252923]/65 space-y-1">
            <p>{t.about.studioAddress}</p>
            <p>{t.about.studioPhone}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
