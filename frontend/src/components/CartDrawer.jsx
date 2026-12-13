import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { formatBDT } from './BrandLogo';

export function CartDrawer() {
  const dialogRef = useRef(null);
  const { lang, t } = useLanguage();
  const { items, isCartOpen, setIsCartOpen, updateQuantity, removeItem, subtotal } = useCart();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCartOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isCartOpen && dialog.open) {
      dialog.close();
    }
  }, [isCartOpen]);

  const deliveryEstimate = subtotal === 0 ? 0 : subtotal >= 3500 ? 0 : 90;
  const total = subtotal + deliveryEstimate;

  const handleBackdropClick = (e) => {
    const rect = dialogRef.current.getBoundingClientRect();
    const outside =
      e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
    if (outside) setIsCartOpen(false);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={() => setIsCartOpen(false)}
      onClick={handleBackdropClick}
      aria-labelledby="cart-drawer-title"
      className="ml-auto mr-0 my-0 h-dvh max-h-dvh w-[min(100vw,440px)] p-0 liquid-glass text-[#252923] border-l border-[#E9E2D5] shadow-2xl"
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E9E2D5]/80">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#183D32]" />
            <h1 id="cart-drawer-title" className="text-lg font-semibold text-[#183D32]">
              {t.cart.title}
            </h1>
          </div>
          <button
            type="button"
            autofocus
            onClick={() => setIsCartOpen(false)}
            aria-label={t.nav.close}
            className="w-10 h-10 rounded-full border border-[#E9E2D5] flex items-center justify-center hover:bg-[#E9E2D5]/70 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#E9E2D5]/70 flex items-center justify-center text-[#183D32] mb-4">
                <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
              </div>
              <p className="text-base font-medium text-[#252923]">{t.cart.empty}</p>
              <p className="text-sm text-[#252923]/65 mt-2 max-w-xs leading-relaxed">
                {t.cart.emptySub}
              </p>
              <Link
                to="/shop"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#557A5C] transition-colors"
              >
                <span>{t.cart.exploreBtn}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 p-3.5 rounded-2xl bg-[#F7F5EF]/90 border border-[#E9E2D5]"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="w-20 h-24 rounded-xl overflow-hidden bg-[#E9E2D5] shrink-0"
                >
                  <img
                    src={item.image}
                    alt={lang === 'bn' ? item.name_bn : item.name_en}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-semibold text-[#183D32] hover:underline truncate"
                      >
                        {lang === 'bn' ? item.name_bn : item.name_en}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`${t.cart.remove} ${lang === 'bn' ? item.name_bn : item.name_en}`}
                        className="text-[#252923]/45 hover:text-[#8C4A3E] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#557A5C] mt-0.5">
                      {lang === 'bn' ? item.pot_name_bn : item.pot_name_en}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#E9E2D5] rounded-full bg-white/70">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, -1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center hover:text-[#183D32]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center hover:text-[#183D32]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#252923]">
                      {formatBDT(item.unit_price_bdt * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#E9E2D5] bg-[#F7F5EF]/95 space-y-3">
            {subtotal >= 3500 && (
              <p className="text-xs text-[#557A5C] font-medium bg-[#A8B5A0]/20 px-3 py-2 rounded-xl text-center">
                {t.cart.freeDeliveryNote}
              </p>
            )}
            <div className="flex justify-between text-sm text-[#252923]/75">
              <span>{t.cart.subtotal}</span>
              <span>{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-[#252923]/75">
              <span>{t.cart.deliveryEstimate}</span>
              <span>{deliveryEstimate === 0 ? '৳0' : formatBDT(deliveryEstimate)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#183D32] pt-2 border-t border-[#E9E2D5]">
              <span>{t.cart.total}</span>
              <span>{formatBDT(total)}</span>
            </div>

            <Link
              to="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#183D32] text-[#F7F5EF] text-sm font-medium tracking-wide hover:bg-[#557A5C] transition-colors"
            >
              <span>{t.cart.checkoutBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </dialog>
  );
}
