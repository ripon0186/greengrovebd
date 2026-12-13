import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bug,
  Droplets,
  FlaskConical,
  Leaf,
  Scissors,
  Sparkles,
  Sun,
  Thermometer,
  ArrowRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const CARE_CHAPTERS = [
  {
    id: 'intro',
    icon: Leaf,
    title_en: '1. Introduction to Money Plant (Epipremnum aureum)',
    title_bn: '১. মানি প্ল্যান্ট পরিচিতি (Epipremnum aureum)',
    body_en:
      'Native to tropical Mo’orea in French Polynesia and widely naturalized across Southeast Asia, Epipremnum aureum—also known as Golden Pothos or Devil’s Ivy—belongs to the Araceae family. Both the Royal Horticultural Society (RHS) and Missouri Botanical Garden recognize it as an evergreen climbing vine prized for heart-shaped foliage and aerial roots that flourish indoors.',
    body_bn:
      'অ্যারাসি (Araceae) পরিবারের অন্তর্ভুক্ত এপিপ্রেমনাম অরিয়াম (মানি প্ল্যান্ট) মূলত ক্রান্তীয় অঞ্চলের চিরসবুজ লতানো উদ্ভিদ। RHS এবং মিসৌরি বোটানিক্যাল গার্ডেনের তথ্য অনুযায়ী, হৃদয়াকৃতির পাতা ও ঘরোয়া পরিবেশে টিকে থাকার অসাধারণ ক্ষমতার কারণে এটি বিশ্বের অন্যতম জনপ্রিয় ইন্ডোর গাছ।',
    tip_en: 'Botanical safety: RHS & Missouri Botanical Garden note all parts are toxic if ingested by pets or children.',
    tip_bn: 'সতর্কতা: মানি প্ল্যান্টের পাতা ও রস খেলে পোষা প্রাণী বা শিশুর জন্য ক্ষতিকর হতে পারে।',
  },
  {
    id: 'light',
    icon: Sun,
    title_en: '2. Ideal Lighting',
    title_bn: '২. আদর্শ আলো',
    body_en:
      'Per Missouri Botanical Garden and RHS guidance, Money Plants thrive in bright, indirect light—such as near an east- or north-facing window with sheer drapery. While solid-green cultivars like Jade tolerate lower light, variegated types (Marble Queen, Golden, N’Joy) fade toward plain green in deep shade. Protect foliage from harsh direct afternoon sun, which scorches leaves.',
    body_bn:
      'উজ্জ্বল কিন্তু পরোক্ষ আলো মানি প্ল্যান্টের জন্য সেরা। জানালার পর্দার আড়াল দিয়ে আসা আলোয় মার্বেল কুইন বা গোল্ডেন জাতের ভ্যারিগেশন সুন্দর থাকে। সরাসরি কড়া রোদ পাতা পুড়িয়ে দেয়, আবার অতিরিক্ত ছায়ায় সাদা-হলুদ নকশা হারিয়ে যেতে পারে।',
    tip_en: 'Rotate your ceramic planter 90° every two weeks for balanced canopy symmetry.',
    tip_bn: 'গাছের সব দিকে সমান বৃদ্ধি পেতে প্রতি দুই সপ্তাহে টবটি একটু করে ঘুরিয়ে দিন।',
  },
  {
    id: 'watering',
    icon: Droplets,
    title_en: '3. Watering Guide',
    title_bn: '৩. পানি দেওয়ার সঠিক নিয়ম',
    body_en:
      'Clemson Cooperative Extension and RHS recommend allowing the top 1 to 2 inches (2.5–5 cm) of potting mix to dry out between thorough waterings. Water until excess drains freely out of the bottom hole, then empty the saucer after 15 minutes. Reduce frequency during Dhaka’s cooler winter months (November–February) when transpiration slows.',
    body_bn:
      'মাটির উপরের ১ থেকে ২ ইঞ্চি শুকালে তবেই ভালোভাবে পানি দিন। টবের নিচের ছিদ্র দিয়ে অতিরিক্ত পানি বের হয়ে গেলে সসার থেকে জমে থাকা পানি ফেলে দিন। শীতকালে (নভেম্বর–ফেব্রুয়ারি) পানি দেওয়ার ব্যবধান বাড়িয়ে দিন।',
    tip_en: 'Never let roots sit in standing water—poor oxygenation is the primary trigger of root rot.',
    tip_bn: 'টবের তলায় কখনোই পানি জমতে দেবেন না—এতে শিকড় পচে যেতে পারে।',
  },
  {
    id: 'soil',
    icon: Sparkles,
    title_en: '4. Soil & Substrate Requirements',
    title_bn: '৪. আদর্শ মাটি ও পটিং মিক্স',
    body_en:
      'As an epiphytic aroid, Epipremnum aureum requires an airy, well-draining, peat- or coco-coir-rich potting mix rather than dense garden clay. Blending 50% quality indoor potting soil or coco-peat, 25% perlite or pumice, and 25% orchid bark or compost creates moisture retention alongside rapid root aeration.',
    body_bn:
      'মানি প্ল্যান্টের শিকড়ের জন্য ঝুরঝুরে ও বাতাস চলাচলযোগ্য অ্যারয়েড মিক্স প্রয়োজন। ৫০% কোকো-পিট বা পটিং সয়েল, ২৫% পার্লাইট এবং ২৫% ভার্মিকম্পোস্ট ও কাঠের গুঁড়ো বা চারকোল মিশিয়ে আদর্শ মাটি তৈরি করা যায়।',
    tip_en: 'Always choose containers with integrated drainage holes.',
    tip_bn: 'সবসময় নিচে ড্রেনেজ ছিদ্রযুক্ত সিরামিক বা মাটির টব ব্যবহার করুন।',
  },
  {
    id: 'temp',
    icon: Thermometer,
    title_en: '5. Temperature & Humidity',
    title_bn: '৫. তাপমাত্রা ও আর্দ্রতা',
    body_en:
      'Clemson Extension notes optimal indoor growth between 18°C and 29°C (65°F–85°F), making Bangladesh’s ambient climate naturally hospitable. Avoid temperatures below 10°C (50°F), cold AC drafts, or hot air vents. Ideal relative humidity sits at 50%–70%, though Money Plants adapt well to standard homes; a pebble tray helps during dry winter air.',
    body_bn:
      '১৮°C থেকে ২৯°C তাপমাত্রায় মানি প্ল্যান্ট সবচেয়ে ভালো বাড়ে, যা বাংলাদেশের ঘরোয়া পরিবেশের সাথে চমৎকার মানানসই। সরাসরি এসির ঠান্ডা বাতাসের নিচে রাখবেন না। ৫০%–৭০% আর্দ্রতা আদর্শ, শুষ্ক মৌসুমে পাশে পানির পেবল ট্রে রাখতে পারেন।',
    tip_en: 'Wipe dust gently from leaves with a damp microfiber cloth monthly to boost photosynthesis.',
    tip_bn: 'মাসে একবার ভেজা নরম কাপড় দিয়ে পাতার ধুলো মুছে দিন।',
  },
  {
    id: 'fertilizer',
    icon: FlaskConical,
    title_en: '6. Fertilizer Guide',
    title_bn: '৬. সার প্রয়োগের নিয়ম',
    body_en:
      'Money Plants are light feeders. During active spring and monsoon/summer growth (March–September), feed every 4 to 8 weeks using a balanced liquid houseplant fertilizer (such as 10-10-10 or 20-20-20) diluted to half or quarter strength. Withhold fertilizer completely during winter dormancy to prevent mineral salt buildup and leaf-tip burn.',
    body_bn:
      'বসন্ত ও বর্ষায় সক্রিয় বৃদ্ধির সময় (মার্চ–সেপ্টেম্বর) প্রতি ৪ থেকে ৮ সপ্তাহ পর পর সুষম তরল সার অর্ধেক বা এক-চতুর্থাংশ মাত্রায় পাতলা করে দিন। শীতকালে সার দেওয়া বন্ধ রাখুন।',
    tip_en: 'Flush the soil with plain water once per season to rinse away accumulated fertilizer salts.',
    tip_bn: 'মাটিতে লবণ জমা রোধ করতে ঋতুভেদে একবার পরিষ্কার পানি দিয়ে টব ধুয়ে নিন।',
  },
  {
    id: 'propagation',
    icon: Scissors,
    title_en: '7. Propagation Methods',
    title_bn: '৭. নতুন চারা তৈরি (প্রোপাগেশন)',
    body_en:
      'Both RHS and Clemson highlight stem cuttings as the simplest propagation method. Using sterilized shears, cut a healthy vine just below a brown root node (keeping 2–3 leaves per cutting). Root in clean room-temperature water—changing water weekly—or directly in moist coco-perlite mix. Transfer water-rooted stems to soil once roots reach 2–3 inches.',
    body_bn:
      'পরিষ্কার কাঁচি দিয়ে নোড (পাতার গোড়ার গিঁট) বরাবর কেটে সহজেই মানি প্ল্যান্টের চারা তৈরি করা যায়। কাটিং পরিষ্কার পানিতে রাখুন এবং প্রতি সপ্তাহে পানি বদলান। শিকড় ২–৩ ইঞ্চি লম্বা হলে হালকা মাটিতে রোপণ করুন।',
    tip_en: 'Always include at least one node submerged—roots grow from nodes, never from bare leaf petioles.',
    tip_bn: 'শিকড় সবসময় নোড বা গিঁট থেকেই বের হয়, তাই পানিতে বা মাটিতে নোড ডুবে থাকা নিশ্চিত করুন।',
  },
  {
    id: 'yellow-leaves',
    icon: AlertTriangle,
    title_en: '8. Yellow Leaves & Common Plant Problems',
    title_bn: '৮. পাতা হলুদ হওয়া ও সাধারণ সমস্যা',
    body_en:
      'Yellowing leaves signal stress—most often overwatering and early root rot, though natural aging of the oldest basal leaves, sudden temperature drafts, or severe under-watering can also trigger chlorosis. Prune fully yellow leaves cleanly at the stem, inspect root firmness (healthy roots are firm cream-white; rotted roots are dark and mushy), and adjust watering intervals.',
    body_bn:
      'পাতা হলুদ হওয়ার প্রধান কারণ অতিরিক্ত পানি ও শিকড় পচা, এছাড়া বয়সজনিত কারণে নিচের পুরনো ১-২টি পাতাও হলুদ হতে পারে। হলুদ পাতা ছেঁটে ফেলুন, মাটির আর্দ্রতা পরীক্ষা করুন এবং প্রয়োজনে সুস্থ কাটিং পানিতে সংরক্ষণ করুন।',
    tip_en: 'Crispy brown leaf edges usually indicate dry air or mineral buildup rather than root rot.',
    tip_bn: 'পাতার কিনারা শুকিয়ে বাদামী হলে বুঝবেন বাতাসে আর্দ্রতা কম বা সারের মাত্রা বেশি হয়েছে।',
  },
  {
    id: 'pests',
    icon: Bug,
    title_en: '9. Pest Control & Indoor Care Tips',
    title_bn: '৯. পোকামাকড় দমন ও ঘরোয়া টিপস',
    body_en:
      'Though resilient indoors, stressed pothos can occasionally host mealybugs (white cottony clusters in leaf axils), spider mites (fine webbing in dry air), or scale insects. Isolate affected plants immediately, dab mealybugs with 70% isopropyl alcohol on a cotton swab, and treat foliage thoroughly with cold-pressed neem oil or insecticidal soap.',
    body_bn:
      'মিলিবাগ (সাদা তুলার মতো পোকা) বা স্পাইডার মাইট দেখা দিলে আক্রান্ত গাছ আলাদা করুন। তুলোয় অ্যালকোহল ভিজিয়ে পোকা মুছে ফেলুন এবং নিম তেল বা মৃদু ইনসেক্টিসাইডাল সোপ স্প্রে করুন।',
    tip_en: 'Training vines upward on a coco-coir moss pole encourages larger, mature leaves.',
    tip_bn: 'কোকো-কয়ার মস পোলে লতা তুলে দিলে পাতাগুলো তুলনামূলক বড় ও ঘন হয়।',
  },
];

export function PlantCarePage() {
  const { lang, t } = useLanguage();

  useEffect(() => {
    document.title = `${t.care.title} | ${t.brand}`;
  }, [t]);

  return (
    <div className="bg-[#F7F5EF]">
      {/* Editorial Hero */}
      <section className="border-b border-[#E9E2D5] bg-[#E9E2D5]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block text-[11px] uppercase tracking-[0.24em] text-[#557A5C] font-semibold">
              {t.care.eyebrow}
            </span>
            <h1 className="text-3xl sm:text-5xl font-light text-[#183D32] tracking-tight leading-tight">
              {t.care.title}
            </h1>
            <p className="text-sm sm:text-base text-[#252923]/80 leading-relaxed max-w-2xl">
              {t.care.subtitle}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              {['Royal Horticultural Society (RHS)', 'Missouri Botanical Garden', 'Clemson Cooperative Extension', 'New York Botanical Garden'].map(
                (src) => (
                  <span
                    key={src}
                    className="px-3.5 py-1.5 rounded-full bg-[#F7F5EF] border border-[#E9E2D5] text-[11px] font-medium text-[#183D32]"
                  >
                    {src}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-[#E9E2D5] shadow-sm">
              <img
                src="/images/care-editorial.jpg"
                alt="Variegated Epipremnum aureum leaves"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Care Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {CARE_CHAPTERS.map((ch) => {
            const Icon = ch.icon;
            return (
              <article
                key={ch.id}
                className="p-7 rounded-3xl bg-white/70 border border-[#E9E2D5] flex flex-col justify-between gap-5 hover:border-[#A8B5A0] transition-colors"
              >
                <div className="space-y-3.5">
                  <div className="w-11 h-11 rounded-full bg-[#183D32]/10 text-[#183D32] flex items-center justify-center">
                    <Icon className="w-5 h-5 stroke-[1.5]" />
                  </div>
                  <h2 className="text-lg font-semibold text-[#183D32] leading-snug">
                    {lang === 'bn' ? ch.title_bn : ch.title_en}
                  </h2>
                  <p className="text-sm text-[#252923]/80 leading-relaxed">
                    {lang === 'bn' ? ch.body_bn : ch.body_en}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#E9E2D5]/45 border border-[#E9E2D5] text-xs text-[#183D32] font-medium leading-relaxed">
                  {lang === 'bn' ? ch.tip_bn : ch.tip_en}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#183D32] text-[#F7F5EF] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#557A5C] transition-colors"
          >
            <span>{t.hero.ctaExplore}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
