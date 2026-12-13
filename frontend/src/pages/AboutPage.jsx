import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function AboutPage() {
  const { lang, t } = useLanguage();
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = `${t.nav.about} | ${t.brand}`;
  }, [t]);

  return (
    <div className="bg-[#F7F5EF]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#B49A65] font-semibold">
            {t.about.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-light text-[#183D32] leading-tight tracking-tight">
            {t.about.title}
          </h1>
          <div className="space-y-4 text-sm sm:text-base text-[#252923]/80 leading-relaxed">
            <p>{t.about.p1}</p>
            <p>{t.about.p2}</p>
            <p>{t.about.p3}</p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden border border-[#E9E2D5]">
            <img
              src="/images/cat-hanging.jpg"
              alt="Green Grove BD Hanging Money Plant Atelier"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section id="contact" className="bg-[#E9E2D5]/45 border-t border-[#E9E2D5] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-light text-[#183D32]">{t.about.contactTitle}</h2>
            <div className="space-y-4 text-sm text-[#252923]/80">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#183D32] shrink-0 mt-0.5" />
                <span>{t.about.studioAddress}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#183D32] shrink-0 mt-0.5" />
                <span>{t.about.studioHours}</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#183D32] shrink-0 mt-0.5" />
                <span>{t.about.studioPhone}</span>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#183D32] shrink-0 mt-0.5" />
                <span>{t.about.studioEmail}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="p-6 sm:p-8 rounded-3xl bg-[#F7F5EF] border border-[#E9E2D5] space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#183D32] mb-1">
                    {t.checkout.customerName}
                  </label>
                  <input
                    id="contact-name"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E9E2D5] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#183D32] mb-1">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E9E2D5] text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#183D32] mb-1">
                  {lang === 'bn' ? 'বার্তা' : 'Message'}
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E9E2D5] text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#557A5C] transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'বার্তা পাঠান' : 'Send Concierge Note'}</span>
              </button>
              {sent && (
                <p role="status" className="text-xs font-medium text-[#557A5C]">
                  {lang === 'bn'
                    ? 'আপনার বার্তা গ্রহণ করা হয়েছে। আমাদের কনজারভেটরি টিম শীঘ্রই যোগাযোগ করবে।'
                    : 'Your note has been received by our Gulshan botanical concierge.'}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
