import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { formatBDT } from './BrandLogo';

export function WishlistDialog({ open, onClose }) {
  const dialogRef = useRef(null);
  const { lang, t } = useLanguage();
  const { wishlist, toggleWishlist } = useCart();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        const r = dialogRef.current.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          onClose();
        }
      }}
      aria-labelledby="wishlist-title"
      className="m-auto w-[min(92vw,520px)] rounded-3xl p-6 sm:p-7 bg-[#F7F5EF] text-[#252923] border border-[#E9E2D5] shadow-2xl"
    >
      <div className="flex items-center justify-between pb-4 border-b border-[#E9E2D5]">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#183D32]" />
          <h1 id="wishlist-title" className="text-lg font-semibold text-[#183D32]">
            {t.footer.wishlistTitle}
          </h1>
        </div>
        <button
          type="button"
          autofocus
          onClick={onClose}
          aria-label={t.nav.close}
          className="w-9 h-9 rounded-full border border-[#E9E2D5] flex items-center justify-center hover:bg-[#E9E2D5]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-5 space-y-3 max-h-80 overflow-y-auto">
        {wishlist.length === 0 ? (
          <p className="text-sm text-[#252923]/65 py-6 text-center">
            {lang === 'bn' ? 'আপনার উইশলিস্টে কোনো গাছ সংরক্ষিত নেই।' : 'No botanical specimens saved yet.'}
          </p>
        ) : (
          wishlist.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/75 border border-[#E9E2D5]"
            >
              <Link to={`/product/${item.slug}`} onClick={onClose} className="flex items-center gap-3 min-w-0">
                <img src={item.image} alt={item.name_en} className="w-12 h-14 rounded-xl object-cover" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#183D32] truncate">
                    {lang === 'bn' ? item.name_bn : item.name_en}
                  </p>
                  <p className="text-xs text-[#557A5C]">{formatBDT(item.price_bdt)}</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(item)}
                aria-label={t.cart.remove}
                className="p-2 text-[#252923]/45 hover:text-[#8C4A3E]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </dialog>
  );
}
