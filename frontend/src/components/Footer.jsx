import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail, MapPin, Phone, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';
import { api } from '../lib/api';

export function Footer() {
  const { lang, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMsg('');
    try {
      await api.subscribeNewsletter({ email: email.trim(), language: lang });
      setStatusMsg(t.sections.newsletterSuccess);
      setEmail('');
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="relative bg-[#183D32] text-[#F7F5EF] overflow-hidden">
      {/* Subtle architectural botanical motif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute -right-16 -bottom-16 w-96 h-96 text-[#A8B5A0]/10"
        fill="none"
      >
        <path
          d="M200 370V70M200 220C200 130 280 80 350 80C350 160 280 225 200 220ZM200 280C200 205 125 160 60 160C60 230 120 285 200 280Z"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#F7F5EF]/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo light />
            <p className="text-sm text-[#F7F5EF]/75 leading-relaxed max-w-sm">{t.footer.story}</p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full border border-[#F7F5EF]/25 flex items-center justify-center hover:bg-[#B49A65] hover:border-[#B49A65] hover:text-[#183D32] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full border border-[#F7F5EF]/25 flex items-center justify-center hover:bg-[#B49A65] hover:border-[#B49A65] hover:text-[#183D32] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${t.about.studioEmail}`}
                aria-label="Email"
                className="w-10 h-10 rounded-full border border-[#F7F5EF]/25 flex items-center justify-center hover:bg-[#B49A65] hover:border-[#B49A65] hover:text-[#183D32] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs uppercase tracking-[0.22em] text-[#B49A65] font-semibold">
              {t.footer.shopHeading}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#F7F5EF]/80">
              <li>
                <Link to="/shop" className="hover:text-[#B49A65] transition-colors">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=golden-money-plant" className="hover:text-[#B49A65] transition-colors">
                  {lang === 'bn' ? 'গোল্ডেন মানি প্ল্যান্ট' : 'Golden Money Plant'}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=marble-queen" className="hover:text-[#B49A65] transition-colors">
                  {lang === 'bn' ? 'মার্বেল কুইন' : 'Marble Queen'}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=decorative-plant-pots" className="hover:text-[#B49A65] transition-colors">
                  {lang === 'bn' ? 'ডেকোরেটিভ টব' : 'Decorative Pots'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Care & Support */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs uppercase tracking-[0.22em] text-[#B49A65] font-semibold">
              {t.footer.supportHeading}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#F7F5EF]/80">
              <li>
                <Link to="/plant-care" className="hover:text-[#B49A65] transition-colors">
                  {t.nav.plantCare}
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#B49A65] transition-colors">
                  {t.checkout.trackLookupTitle}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#B49A65] transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li className="pt-1 flex items-start gap-2 text-xs text-[#F7F5EF]/70">
                <MapPin className="w-4 h-4 shrink-0 text-[#B49A65] mt-0.5" />
                <span>{t.about.studioAddress}</span>
              </li>
              <li className="flex items-center gap-2 text-xs text-[#F7F5EF]/70">
                <Phone className="w-4 h-4 shrink-0 text-[#B49A65]" />
                <span>{t.about.studioPhone}</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs uppercase tracking-[0.22em] text-[#B49A65] font-semibold">
              {t.sections.newsletterTitle}
            </h2>
            <p className="text-xs text-[#F7F5EF]/70 leading-relaxed">{t.sections.newsletterSub}</p>
            <form onSubmit={handleSubscribe} className="space-y-2.5 pt-1">
              <label htmlFor="footer-newsletter" className="visually-hidden">
                {t.sections.newsletterPlaceholder}
              </label>
              <div className="flex items-center rounded-full bg-[#F7F5EF]/10 border border-[#F7F5EF]/20 p-1">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.sections.newsletterPlaceholder}
                  className="w-full bg-transparent px-3.5 py-2 text-xs text-[#F7F5EF] placeholder:text-[#F7F5EF]/50 border-0 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label={t.sections.newsletterBtn}
                  className="shrink-0 w-9 h-9 rounded-full bg-[#B49A65] text-[#183D32] flex items-center justify-center hover:bg-[#F7F5EF] transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              {statusMsg && (
                <p role="status" className="text-xs text-[#A8B5A0]">
                  {statusMsg}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F7F5EF]/60">
          <p>
            © {new Date().getFullYear()} {t.brand}. {t.footer.rights}
          </p>
          <p>{t.footer.madeIn}</p>
        </div>
      </div>
    </footer>
  );
}
