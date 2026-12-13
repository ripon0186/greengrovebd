import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, PackageSearch, ShieldAlert, Truck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { api } from '../lib/api';
import { formatBDT } from '../components/BrandLogo';

const DISTRICTS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Gazipur',
  'Narayanganj',
  'Cumilla',
];

export function CheckoutPage() {
  const { lang, t } = useLanguage();
  const { items, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod] = useState('cod');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Order lookup
  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    document.title = `${t.checkout.title} | ${t.brand}`;
  }, [t]);

  const deliveryFee =
    items.length === 0 ? 0 : subtotal >= 3500 ? 0 : district === 'Dhaka' ? 90 : 180;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setErrorMsg('');

    try {
      const order = await api.createOrder({
        customer_name: customerName,
        phone,
        address,
        district,
        area,
        instructions,
        payment_method: paymentMethod,
        items: items.map((i) => ({
          product_id: i.product_id,
          pot_option_id: i.pot_option_id,
          quantity: i.quantity,
        })),
      });
      setConfirmedOrder(order);
      clearCart();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setLookupError('');
    setLookupResult(null);
    try {
      const res = await api.getOrderByCode(lookupCode.trim());
      setLookupResult(res);
    } catch (err) {
      setLookupError(err.message);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="rounded-3xl bg-[#F7F5EF] border border-[#E9E2D5] p-8 sm:p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#183D32]/10 text-[#183D32] flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h1 className="text-3xl font-light text-[#183D32]">{t.checkout.successTitle}</h1>
          <p className="text-sm text-[#252923]/75 mt-2">{t.checkout.successSubtitle}</p>

          <div className="mt-7 p-5 rounded-2xl bg-[#E9E2D5]/55 border border-[#E9E2D5]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#557A5C] font-semibold">
              {t.checkout.orderIdLabel}
            </p>
            <p className="text-2xl font-semibold tracking-wider text-[#183D32] mt-1 select-all">
              {confirmedOrder.order_code}
            </p>
            <p className="text-xs text-[#252923]/65 mt-2">{t.checkout.trackNote}</p>
          </div>

          <div className="mt-6 text-left space-y-2 text-sm border-t border-[#E9E2D5] pt-5">
            <div className="flex justify-between">
              <span className="text-[#252923]/70">{t.checkout.customerName}</span>
              <span className="font-medium text-[#183D32]">{confirmedOrder.customer_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#252923]/70">{t.checkout.district}</span>
              <span className="font-medium">
                {confirmedOrder.area}, {confirmedOrder.district}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#252923]/70">{t.cart.total}</span>
              <span className="font-semibold text-[#183D32]">{formatBDT(confirmedOrder.total_bdt)}</span>
            </div>
          </div>

          <Link
            to="/shop"
            className="mt-8 inline-block px-8 py-3.5 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#557A5C] transition-colors"
          >
            {t.cart.continueShopping}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      <div className="border-b border-[#E9E2D5] pb-8 mb-10">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[#557A5C] font-semibold">
          {t.brand}
        </span>
        <h1 className="text-3xl sm:text-4xl font-light text-[#183D32] mt-2">{t.checkout.title}</h1>
        <p className="text-sm text-[#252923]/75 mt-2">{t.checkout.subtitle}</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Left: Checkout Form */}
        <div className="lg:col-span-7 space-y-8">
          {items.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white/60 border border-[#E9E2D5] text-center">
              <p className="text-base text-[#252923]/80">{t.cart.empty}</p>
              <Link
                to="/shop"
                className="mt-5 inline-block px-7 py-3 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em]"
              >
                {t.cart.exploreBtn}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="p-6 sm:p-8 rounded-3xl bg-white/75 border border-[#E9E2D5] space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="co-name" className="block text-xs font-semibold text-[#183D32] mb-1.5">
                      {t.checkout.customerName} *
                    </label>
                    <input
                      id="co-name"
                      name="customer_name"
                      autoComplete="name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm min-h-[48px]"
                    />
                  </div>

                  <div>
                    <label htmlFor="co-phone" className="block text-xs font-semibold text-[#183D32] mb-1.5">
                      {t.checkout.phone} *
                    </label>
                    <input
                      id="co-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      required
                      placeholder="017XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm min-h-[48px]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="co-district" className="block text-xs font-semibold text-[#183D32] mb-1.5">
                      {t.checkout.district} *
                    </label>
                    <select
                      id="co-district"
                      name="district"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm min-h-[48px]"
                    >
                      {DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="co-area" className="block text-xs font-semibold text-[#183D32] mb-1.5">
                      {t.checkout.area} *
                    </label>
                    <input
                      id="co-area"
                      name="area"
                      required
                      placeholder="Gulshan 2 / Dhanmondi / Agrabad"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm min-h-[48px]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="co-address" className="block text-xs font-semibold text-[#183D32] mb-1.5">
                    {t.checkout.address} *
                  </label>
                  <textarea
                    id="co-address"
                    name="address"
                    autoComplete="street-address"
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="co-notes" className="block text-xs font-semibold text-[#183D32] mb-1.5">
                    {t.checkout.instructions}
                  </label>
                  <input
                    id="co-notes"
                    name="instructions"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm min-h-[48px]"
                  />
                </div>
              </div>

              {/* Payment Methods (Strict honesty: only COD is active; bKash & Nagad explicitly marked gateway-pending) */}
              <fieldset className="p-6 sm:p-8 rounded-3xl bg-white/75 border border-[#E9E2D5] space-y-4">
                <legend className="text-sm font-semibold uppercase tracking-[0.16em] text-[#183D32] px-1">
                  {t.checkout.paymentTitle}
                </legend>

                <label className="flex items-start gap-3.5 p-4 rounded-2xl border-2 border-[#183D32] bg-[#F7F5EF] cursor-pointer">
                  <input
                    type="radio"
                    name="payment_method"
                    value="cod"
                    checked
                    readOnly
                    className="mt-1 accent-[#183D32]"
                  />
                  <div>
                    <span className="text-sm font-semibold text-[#183D32] block">{t.checkout.codLabel}</span>
                    <span className="text-xs text-[#252923]/75">{t.checkout.codDesc}</span>
                  </div>
                </label>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div
                    aria-disabled="true"
                    className="p-4 rounded-2xl border border-[#E9E2D5] bg-[#E9E2D5]/35 opacity-75"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#252923]">{t.checkout.bkashLabel}</span>
                      <Lock className="w-3.5 h-3.5 text-[#557A5C]" />
                    </div>
                    <p className="text-[11px] text-[#8C4A3E] mt-1">{t.checkout.gatewayUnavailable}</p>
                  </div>

                  <div
                    aria-disabled="true"
                    className="p-4 rounded-2xl border border-[#E9E2D5] bg-[#E9E2D5]/35 opacity-75"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#252923]">{t.checkout.nagadLabel}</span>
                      <Lock className="w-3.5 h-3.5 text-[#557A5C]" />
                    </div>
                    <p className="text-[11px] text-[#8C4A3E] mt-1">{t.checkout.gatewayUnavailable}</p>
                  </div>
                </div>
              </fieldset>

              {errorMsg && (
                <div role="alert" className="p-4 rounded-2xl bg-[#8C4A3E]/10 text-[#8C4A3E] text-sm flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-8 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#557A5C] transition-colors disabled:opacity-50"
              >
                {submitting ? t.checkout.placing : `${t.checkout.placeOrder} · ${formatBDT(total)}`}
              </button>
            </form>
          )}

          {/* Track Existing Order */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#E9E2D5]/45 border border-[#E9E2D5] space-y-4">
            <div className="flex items-center gap-2 text-[#183D32]">
              <PackageSearch className="w-5 h-5" />
              <h2 className="text-base font-semibold">{t.checkout.trackLookupTitle}</h2>
            </div>

            <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="track-order-id" className="visually-hidden">
                {t.checkout.trackPlaceholder}
              </label>
              <input
                id="track-order-id"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder={t.checkout.trackPlaceholder}
                className="flex-1 px-4 py-3 rounded-full bg-[#F7F5EF] border border-[#E9E2D5] text-sm"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.16em] font-medium"
              >
                {t.checkout.trackBtn}
              </button>
            </form>

            {lookupError && <p className="text-xs text-[#8C4A3E]">{lookupError}</p>}
            {lookupResult && (
              <div className="p-4 rounded-2xl bg-[#F7F5EF] border border-[#E9E2D5] text-sm space-y-1.5">
                <div className="flex justify-between font-semibold text-[#183D32]">
                  <span>{lookupResult.order_code}</span>
                  <span className="uppercase text-xs px-2.5 py-0.5 rounded-full bg-[#A8B5A0]/30">
                    {lookupResult.status}
                  </span>
                </div>
                <p className="text-xs text-[#252923]/75">
                  {lookupResult.customer_name} · {lookupResult.area}, {lookupResult.district}
                </p>
                <p className="text-xs font-medium">{formatBDT(lookupResult.total_bdt)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[#E9E2D5]/55 border border-[#E9E2D5] space-y-5 sticky top-24">
          <h2 className="text-lg font-semibold text-[#183D32]">{t.checkout.summaryTitle}</h2>

          <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image}
                    alt={lang === 'bn' ? item.name_bn : item.name_en}
                    className="w-12 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-[#183D32] truncate">
                      {lang === 'bn' ? item.name_bn : item.name_en}
                    </p>
                    <p className="text-xs text-[#557A5C]">
                      {lang === 'bn' ? item.pot_name_bn : item.pot_name_en} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold shrink-0">
                  {formatBDT(item.unit_price_bdt * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E9E2D5] pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#252923]/75">
              <span>{t.cart.subtotal}</span>
              <span>{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#252923]/75">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#557A5C]" />
                {t.cart.deliveryEstimate} ({district})
              </span>
              <span>{deliveryFee === 0 ? '৳0' : formatBDT(deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-lg font-semibold text-[#183D32] pt-3 border-t border-[#E9E2D5]">
              <span>{t.cart.total}</span>
              <span>{formatBDT(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
