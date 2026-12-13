import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Sun, Droplets, Ruler, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { formatBDT } from './BrandLogo';

export function QuickViewDialog({ product, onClose }) {
  const dialogRef = useRef(null);
  const { lang, t, pick } = useLanguage();
  const { addItem, setIsCartOpen } = useCart();
  const [selectedPotIdx, setSelectedPotIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (product) {
      setSelectedPotIdx(0);
      setQty(1);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product]);

  if (!product) {
    return <dialog ref={dialogRef} className="hidden" aria-hidden="true" />;
  }

  const pots = product.pot_options && product.pot_options.length > 0 ? product.pot_options : [];
  const chosenPot = pots[selectedPotIdx] || null;
  const unitPrice = Math.max(100, Number(product.price_bdt) + Number(chosenPot?.price_delta || 0));
  const name = pick(product, 'name');
  const desc = pick(product, 'description');

  const handleBackdropClick = (e) => {
    const rect = dialogRef.current.getBoundingClientRect();
    const outside =
      e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
    if (outside) onClose();
  };

  const handleAddAndOpen = () => {
    addItem(product, chosenPot, qty);
    onClose();
    setIsCartOpen(true);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="qv-title"
      className="m-auto w-[min(92vw,880px)] rounded-3xl p-0 bg-[#F7F5EF] text-[#252923] border border-[#E9E2D5] shadow-2xl overflow-hidden"
    >
      <div className="grid md:grid-cols-2">
        <div className="bg-[#E9E2D5]/50 aspect-[4/4] md:aspect-auto md:h-full max-h-[460px] overflow-hidden">
          <img
            src={(product.images && product.images[0]) || '/images/cat-golden.jpg'}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between relative">
          <button
            type="button"
            onClick={onClose}
            autofocus
            aria-label={t.nav.close}
            className="absolute top-4 right-4 w-10 h-10 rounded-full border border-[#E9E2D5] flex items-center justify-center text-[#252923] hover:bg-[#E9E2D5] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#557A5C] font-medium">
              {product.botanical_name}
            </p>
            <h1 id="qv-title" className="text-2xl font-semibold text-[#183D32] mt-1 pr-8">
              {name}
            </h1>
            <p className="text-xl font-semibold text-[#252923] mt-2">{formatBDT(unitPrice)}</p>
            <p className="text-sm text-[#252923]/75 mt-3 leading-relaxed line-clamp-3">{desc}</p>

            {/* Quick specs */}
            <div className="grid grid-cols-3 gap-2 mt-5 p-3 rounded-2xl bg-[#E9E2D5]/45 text-xs">
              <div className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-1 text-[#557A5C] font-medium">
                  <Sun className="w-3.5 h-3.5" /> {t.product.light}
                </span>
                <span className="text-[#252923]/80 line-clamp-2">{pick(product, 'light_req')}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-1 text-[#557A5C] font-medium">
                  <Droplets className="w-3.5 h-3.5" /> {t.product.water}
                </span>
                <span className="text-[#252923]/80 line-clamp-2">{pick(product, 'water_req')}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-1 text-[#557A5C] font-medium">
                  <Ruler className="w-3.5 h-3.5" /> {t.product.size}
                </span>
                <span className="text-[#252923]/80 line-clamp-2">{pick(product, 'plant_size')}</span>
              </div>
            </div>

            {pots.length > 0 && (
              <div className="mt-4">
                <span className="block text-xs font-medium uppercase tracking-wider text-[#252923]/70 mb-2">
                  {t.product.potOption}
                </span>
                <div className="flex flex-wrap gap-2">
                  {pots.map((pot, idx) => (
                    <button
                      key={pot.id}
                      type="button"
                      onClick={() => setSelectedPotIdx(idx)}
                      className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                        selectedPotIdx === idx
                          ? 'bg-[#183D32] text-[#F7F5EF] border-[#183D32]'
                          : 'bg-transparent text-[#252923] border-[#E9E2D5] hover:border-[#183D32]'
                      }`}
                    >
                      {lang === 'bn' ? pot.name_bn : pot.name_en}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-[#E9E2D5] flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E9E2D5] rounded-full bg-white/60">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-base hover:text-[#183D32]"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-medium">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 20, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-base hover:text-[#183D32]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAddAndOpen}
                className="flex-1 py-3 px-6 rounded-full bg-[#183D32] text-[#F7F5EF] text-sm font-medium tracking-wide hover:bg-[#557A5C] transition-colors disabled:opacity-45"
              >
                {t.product.addToCart} · {formatBDT(unitPrice * qty)}
              </button>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#183D32] hover:text-[#557A5C] py-1"
            >
              <span>{t.product.viewDetails}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
