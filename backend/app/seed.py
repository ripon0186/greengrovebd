from sqlalchemy.orm import Session

from .auth import hash_password
from .config import get_settings
from .models import AdminUser, Category, Product, Review

settings = get_settings()


def ensure_admin_user(db: Session) -> None:
    existing = db.query(AdminUser).filter(AdminUser.email == settings.ADMIN_EMAIL).first()
    if not existing:
        admin = AdminUser(
            email=settings.ADMIN_EMAIL,
            full_name="Green Grove Curator",
            password_hash=hash_password(settings.ADMIN_PASSWORD),
            is_active=True,
        )
        db.add(admin)
        db.commit()


def seed_catalog(db: Session) -> None:
    ensure_admin_user(db)

    if db.query(Category).count() > 0:
        return

    categories_data = [
        {
            "slug": "classic-money-plant",
            "name_en": "Classic Money Plant",
            "name_bn": "ক্লাসিক মানি প্ল্যান্ট",
            "description_en": "Timeless emerald foliage prized for effortless indoor elegance and resilience.",
            "description_bn": "সহজ যত্ন ও চিরসবুজ পাতার জন্য সুপরিচিত ক্লাসিক মানি প্ল্যান্ট।",
            "image_url": "/images/cat-classic.jpg",
            "sort_order": 1,
        },
        {
            "slug": "golden-money-plant",
            "name_en": "Golden Money Plant",
            "name_bn": "গোল্ডেন মানি প্ল্যান্ট",
            "description_en": "Sunlit heart-shaped leaves ribboned with warm golden-yellow variegation.",
            "description_bn": "সোনালী হলুদ আভাযুক্ত হৃদয়াকৃতির পাতার গোল্ডেন পথোস।",
            "image_url": "/images/cat-golden.jpg",
            "sort_order": 2,
        },
        {
            "slug": "marble-queen",
            "name_en": "Marble Queen",
            "name_bn": "মার্বেল কুইন",
            "description_en": "Creamy alabaster marbling across deep botanical green foliage.",
            "description_bn": "সাদা ও গাঢ় সবুজের মার্বেল নকশায় অনন্য মার্বেল কুইন।",
            "image_url": "/images/cat-marble-queen.jpg",
            "sort_order": 3,
        },
        {
            "slug": "neon-money-plant",
            "name_en": "Neon Money Plant",
            "name_bn": "নিয়ন মানি প্ল্যান্ট",
            "description_en": "Luminous chartreuse leaves that brighten minimalist interiors.",
            "description_bn": "উজ্জ্বল লাইম-সবুজ পাতার নিয়ন মানি প্ল্যান্ট।",
            "image_url": "/images/cat-neon.jpg",
            "sort_order": 4,
        },
        {
            "slug": "jade-money-plant",
            "name_en": "Jade Money Plant",
            "name_bn": "জেড মানি প্ল্যান্ট",
            "description_en": "Deep, velvety emerald leaves ideal for low-to-medium interior light.",
            "description_bn": "গাঢ় পান্না সবুজ পাতার জেড মানি প্ল্যান্ট, কম আলোতেও সতেজ থাকে।",
            "image_url": "/images/cat-jade.jpg",
            "sort_order": 5,
        },
        {
            "slug": "variegated-money-plant",
            "name_en": "Variegated Money Plant",
            "name_bn": "ভ্যারিগেটেড মানি প্ল্যান্ট",
            "description_en": "Sculptural N'Joy, Manjula, and Pearls & Jade collector cultivars.",
            "description_bn": "এন'জয়, মঞ্জুলা ও ভ্যারিগেটেড কালেক্টর জাতসমূহ।",
            "image_url": "/images/cat-variegated.jpg",
            "sort_order": 6,
        },
        {
            "slug": "hanging-plants",
            "name_en": "Hanging Plants",
            "name_bn": "ঝুলন্ত গাছ",
            "description_en": "Cascading vines curated in linen-suspended architectural planters.",
            "description_bn": "সিলিং বা ব্যালকনির জন্য লম্বা লতানো ঝুলন্ত মানি প্ল্যান্ট।",
            "image_url": "/images/cat-hanging.jpg",
            "sort_order": 7,
        },
        {
            "slug": "rooted-cuttings",
            "name_en": "Rooted Cuttings",
            "name_bn": "শিকড়যুক্ত কাটিং",
            "description_en": "Propagated stems with thriving roots in artisan glass vessels.",
            "description_bn": "সুস্থ শিকড়যুক্ত কাটিং ও হ্যান্ড-ব্লোন গ্লাস ভেসেল।",
            "image_url": "/images/cat-cuttings.jpg",
            "sort_order": 8,
        },
        {
            "slug": "premium-collections",
            "name_en": "Premium Collections",
            "name_bn": "প্রিমিয়াম কালেকশন",
            "description_en": "Specimen-grade mature vines paired with hand-thrown stoneware.",
            "description_bn": "হাতে তৈরি সিরামিক টবসহ প্রিমিয়াম পরিণত মানি প্ল্যান্ট।",
            "image_url": "/images/hero-botanical.jpg",
            "sort_order": 9,
        },
        {
            "slug": "decorative-plant-pots",
            "name_en": "Decorative Plant Pots",
            "name_bn": "ডেকোরেটিভ টব",
            "description_en": "Matte stoneware, fluted ceramics, and drainage saucers in earth tones.",
            "description_bn": "ম্যাট সিরামিক ও ফ্লুটেড নকশার আধুনিক ইন্ডোর টব।",
            "image_url": "/images/cat-pots.jpg",
            "sort_order": 10,
        },
        {
            "slug": "plant-accessories",
            "name_en": "Plant Accessories",
            "name_bn": "গাছের সরঞ্জাম",
            "description_en": "Brushed brass watering vessels, misters, moss poles, and aroid mixes.",
            "description_bn": "পিতলের ওয়াটারিং ক্যান, মিস্টার, মস পোল ও অ্যারয়েড মাটি।",
            "image_url": "/images/cat-accessories.jpg",
            "sort_order": 11,
        },
    ]

    slug_to_cat = {}
    for item in categories_data:
        cat = Category(**item)
        db.add(cat)
        db.flush()
        slug_to_cat[cat.slug] = cat

    default_pots = [
        {"id": "ceramic-cream", "name_en": "Matte Cream Ceramic", "name_bn": "ম্যাট ক্রিম সিরামিক", "price_delta": 0},
        {"id": "ceramic-forest", "name_en": "Deep Forest Stoneware", "name_bn": "ডিপ ফরেস্ট স্টোনওয়্যার", "price_delta": 250},
        {"id": "nursery-grow", "name_en": "Nursery Grow Pot Only", "name_bn": "শুধুমাত্র নার্সারি পট", "price_delta": -200},
    ]

    products_data = [
        {
            "slug": "atelier-golden-pothos-pedestal",
            "category_id": slug_to_cat["golden-money-plant"].id,
            "name_en": "Atelier Golden Money Plant",
            "name_bn": "আতেলিয়ের গোল্ডেন মানি প্ল্যান্ট",
            "botanical_name": "Epipremnum aureum",
            "short_desc_en": "Cascading golden-flecked vines potted in signature forest ceramic.",
            "short_desc_bn": "সোনালী আভাযুক্ত লতানো পাতা, সিগনেচার ফরেস্ট সিরামিক টবসহ।",
            "description_en": (
                "Our signature Epipremnum aureum specimen features lush, heart-shaped leaves dappled with warm amber-gold variegation. "
                "Acclimated in Dhaka's indoor light conditions and potted in a breathable aroid substrate with slow-release nutrition."
            ),
            "description_bn": (
                "আমাদের সিগনেচার গোল্ডেন মানি প্ল্যান্টে রয়েছে উজ্জ্বল সোনালী-হলুদ নকশাদার হৃদয়াকৃতির পাতা। "
                "ঢাকার ঘরোয়া আলো ও আবহাওয়ার সাথে মানানসই করে যত্নে বড় করা এবং বাতাস চলাচলযোগ্য অ্যারয়েড মাটিতে রোপণ করা।"
            ),
            "price_bdt": 1450,
            "compare_at_bdt": 1750,
            "stock": 24,
            "is_featured": True,
            "is_bestseller": True,
            "is_new_arrival": False,
            "plant_size_en": "Medium-Large (14–18 in trailing vines)",
            "plant_size_bn": "মাঝারি-বড় (১৪–১৮ ইঞ্চি ঝুলন্ত লতা)",
            "pot_options": default_pots,
            "light_req_en": "Bright, indirect light (tolerates medium shade)",
            "light_req_bn": "উজ্জ্বল পরোক্ষ আলো (মাঝারি ছায়াতেও মানিয়ে নেয়)",
            "water_req_en": "Every 7–10 days when top 2 inches feel dry",
            "water_req_bn": "প্রতি ৭–১০ দিনে উপরের ২ ইঞ্চি মাটি শুকালে",
            "humidity_en": "45% – 70% RH",
            "humidity_bn": "৪৫% – ৭০% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/cat-golden.jpg", "/images/hero-botanical.jpg"],
            "rating_avg": 4.9,
            "review_count": 2,
        },
        {
            "slug": "marble-queen-fluted-edition",
            "category_id": slug_to_cat["marble-queen"].id,
            "name_en": "Marble Queen Collector Edition",
            "name_bn": "মার্বেল কুইন কালেক্টর এডিশন",
            "botanical_name": "Epipremnum aureum 'Marble Queen'",
            "short_desc_en": "Alabaster and emerald marbled foliage in fluted off-white stoneware.",
            "short_desc_bn": "সাদা ও গাঢ় সবুজের মার্বেল পাতা এবং ফ্লুটেড ক্রিম সিরামিক টব।",
            "description_en": (
                "Prized by collectors for its painterly ivory and deep forest mottling, the Marble Queen brings quiet editorial drama to shelves and study desks. "
                "Paired with a hand-finished fluted stoneware pot and matching drainage saucer."
            ),
            "description_bn": (
                "মার্বেল কুইন পথোসের প্রতিটি পাতায় রয়েছে সাদা ও গাঢ় সবুজের প্রাকৃতিক তুলির টান। "
                "বুকশেলফ বা স্টাডি টেবিলের সৌন্দর্য বাড়াতে ফ্লুটেড স্টোনওয়্যার টব ও সসারসহ পরিবেশিত।"
            ),
            "price_bdt": 1850,
            "compare_at_bdt": 2150,
            "stock": 16,
            "is_featured": True,
            "is_bestseller": True,
            "is_new_arrival": False,
            "plant_size_en": "Medium (10–14 in full canopy)",
            "plant_size_bn": "মাঝারি (১০–১৪ ইঞ্চি ঘন পাতা)",
            "pot_options": default_pots,
            "light_req_en": "Bright, filtered indirect light to preserve marbling",
            "light_req_bn": "মার্বেল নকশা ধরে রাখতে উজ্জ্বল পরোক্ষ আলো",
            "water_req_en": "Every 7–9 days; avoid soggy soil",
            "water_req_bn": "প্রতি ৭–৯ দিনে; জলাবদ্ধতা এড়িয়ে চলুন",
            "humidity_en": "50% – 70% RH",
            "humidity_bn": "৫০% – ৭০% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/cat-marble-queen.jpg", "/images/care-editorial.jpg"],
            "rating_avg": 5.0,
            "review_count": 2,
        },
        {
            "slug": "neon-chartreuse-pothos",
            "category_id": slug_to_cat["neon-money-plant"].id,
            "name_en": "Neon Chartreuse Money Plant",
            "name_bn": "নিয়ন চার্ট্রুজ মানি প্ল্যান্ট",
            "botanical_name": "Epipremnum aureum 'Neon'",
            "short_desc_en": "Electric lime-gold leaves that illuminate shaded living corners.",
            "short_desc_bn": "উজ্জ্বল লাইম-সবুজ পাতা যা ঘরের কোণ আলোকিত করে তোলে।",
            "description_en": (
                "A striking architectural accent, our Neon Money Plant radiates luminous chartreuse foliage against neutral plaster and travertine interiors. "
                "Fast-growing, forgiving, and thoroughly rooted in nutrient-rich coco-perlite blend."
            ),
            "description_bn": (
                "আধুনিক মিনিমালিস্ট অন্দরসজ্জার জন্য নিয়ন মানি প্ল্যান্ট একটি অনন্য সংযোজন। "
                "এর প্রাণবন্ত লাইম-সবুজ পাতা হালকা ক্রিম বা বেইজ দেয়ালের পাশে চমৎকার ফুটে ওঠে।"
            ),
            "price_bdt": 1350,
            "compare_at_bdt": None,
            "stock": 20,
            "is_featured": True,
            "is_bestseller": True,
            "is_new_arrival": True,
            "plant_size_en": "Medium (10–14 in trailing)",
            "plant_size_bn": "মাঝারি (১০–১৪ ইঞ্চি ঝুলন্ত)",
            "pot_options": default_pots,
            "light_req_en": "Medium to bright indirect light",
            "light_req_bn": "মাঝারি থেকে উজ্জ্বল পরোক্ষ আলো",
            "water_req_en": "Allow top 1.5 inches to dry between waterings",
            "water_req_bn": "উপরের ১.৫ ইঞ্চি মাটি শুকালে পানি দিন",
            "humidity_en": "45% – 65% RH",
            "humidity_bn": "৪৫% – ৬৫% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/cat-neon.jpg"],
            "rating_avg": 4.8,
            "review_count": 1,
        },
        {
            "slug": "classic-emerald-money-plant",
            "category_id": slug_to_cat["classic-money-plant"].id,
            "name_en": "Classic Heritage Money Plant",
            "name_bn": "ক্লাসিক হেরিটেজ মানি প্ল্যান্ট",
            "botanical_name": "Epipremnum aureum",
            "short_desc_en": "Beloved evergreen heart-leaf vine in warm sand ceramic.",
            "short_desc_bn": "উষ্ণ বেইজ সিরামিক টবে চিরসবুজ হৃদয়-পাতার মানি প্ল্যান্ট।",
            "description_en": (
                "Our Heritage Classic Money Plant celebrates timeless Dhaka balcony and living-room greenery with a refined studio vessel. "
                "Hardy, forgiving for first-time plant parents, and lushly trailing."
            ),
            "description_bn": (
                "ঘর ও অফিসের পরিবেশ সতেজ রাখতে ক্লাসিক হেরিটেজ মানি প্ল্যান্ট সেরা পছন্দ। "
                "নতুন বাগানপ্রেমীদের জন্যও এটি অত্যন্ত সহজলভ্য ও টেকসই।"
            ),
            "price_bdt": 1150,
            "compare_at_bdt": 1350,
            "stock": 35,
            "is_featured": False,
            "is_bestseller": True,
            "is_new_arrival": False,
            "plant_size_en": "Small-Medium (8–12 in)",
            "plant_size_bn": "ছোট-মাঝারি (৮–১২ ইঞ্চি)",
            "pot_options": default_pots,
            "light_req_en": "Low to bright indirect light",
            "light_req_bn": "কম থেকে উজ্জ্বল পরোক্ষ আলো",
            "water_req_en": "Once weekly or when top soil dries",
            "water_req_bn": "সপ্তাহে একবার বা উপরের মাটি শুকালে",
            "humidity_en": "40% – 70% RH",
            "humidity_bn": "৪০% – ৭০% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/cat-classic.jpg"],
            "rating_avg": 4.9,
            "review_count": 1,
        },
        {
            "slug": "emerald-jade-pothos-charcoal",
            "category_id": slug_to_cat["jade-money-plant"].id,
            "name_en": "Deep Jade Money Plant",
            "name_bn": "ডিপ জেড মানি প্ল্যান্ট",
            "botanical_name": "Epipremnum aureum 'Jade'",
            "short_desc_en": "Glossy solid-emerald cultivar crafted for low-light bedrooms & studios.",
            "short_desc_bn": "কম আলোর বেডরুম বা স্টুডিওর জন্য গাঢ় পান্না সবুজ জেড পথোস।",
            "description_en": (
                "Rich in chlorophyll and velvety in sheen, the Jade Pothos thrives effortlessly in lower indoor light where heavily variegated varieties slow down. "
                "Presented in a matte charcoal-slate pot."
            ),
            "description_bn": (
                "গাঢ় সবুজ পাতায় প্রচুর ক্লোরোফিল থাকায় জেড মানি প্ল্যান্ট কম আলোতেও দ্রুত বেড়ে ওঠে। "
                "ম্যাট চারকোল সিরামিক টবসহ আপনার শোবার ঘর বা অফিস ডেস্কের জন্য আদর্শ।"
            ),
            "price_bdt": 1290,
            "compare_at_bdt": None,
            "stock": 18,
            "is_featured": False,
            "is_bestseller": False,
            "is_new_arrival": True,
            "plant_size_en": "Medium (10–14 in)",
            "plant_size_bn": "মাঝারি (১০–১৪ ইঞ্চি)",
            "pot_options": default_pots,
            "light_req_en": "Low to bright indirect light",
            "light_req_bn": "কম থেকে উজ্জ্বল পরোক্ষ আলো",
            "water_req_en": "Every 8–12 days",
            "water_req_bn": "প্রতি ৮–১২ দিনে একবার",
            "humidity_en": "40% – 65% RH",
            "humidity_bn": "৪০% – ৬৫% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/cat-jade.jpg"],
            "rating_avg": 4.8,
            "review_count": 1,
        },
        {
            "slug": "njoy-variegated-sage-pot",
            "category_id": slug_to_cat["variegated-money-plant"].id,
            "name_en": "N'Joy Variegated Money Plant",
            "name_bn": "এন'জয় ভ্যারিগেটেড মানি প্ল্যান্ট",
            "botanical_name": "Epipremnum aureum 'N'Joy'",
            "short_desc_en": "Crisp white and forest green color-blocked compact trailing leaves.",
            "short_desc_bn": "সাদা ও গাঢ় সবুজ ব্লক-নকশার কমপ্যাক্ট ভ্যারিগেটেড পাতা।",
            "description_en": (
                "Compact, sculptural, and cleanly patterned, the N'Joy Money Plant pairs pure white patches with deep botanical green. "
                "Ideal for bedside tables, console styling, and curated gift boxes."
            ),
            "description_bn": (
                "এন'জয় মানি প্ল্যান্টের ছোট ও নিখুঁত সাদা-সবুজ পাতা একে এক জীবন্ত শিল্পকর্মে পরিণত করে। "
                "গিফট বক্স কিংবা বেডসাইড টেবিল সাজানোর জন্য চমৎকার।"
            ),
            "price_bdt": 1650,
            "compare_at_bdt": 1900,
            "stock": 14,
            "is_featured": True,
            "is_bestseller": False,
            "is_new_arrival": True,
            "plant_size_en": "Compact (7–10 in)",
            "plant_size_bn": "কমপ্যাক্ট (৭–১০ ইঞ্চি)",
            "pot_options": default_pots,
            "light_req_en": "Bright, indirect light",
            "light_req_bn": "উজ্জ্বল পরোক্ষ আলো",
            "water_req_en": "Every 7–10 days",
            "water_req_bn": "প্রতি ৭–১০ দিনে",
            "humidity_en": "50% – 70% RH",
            "humidity_bn": "৫০% – ৭০% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/cat-variegated.jpg"],
            "rating_avg": 4.9,
            "review_count": 1,
        },
        {
            "slug": "manjula-rare-cultivar",
            "category_id": slug_to_cat["variegated-money-plant"].id,
            "name_en": "Manjula Rare Money Plant",
            "name_bn": "মঞ্জুলা রেয়ার মানি প্ল্যান্ট",
            "botanical_name": "Epipremnum aureum 'Manjula'",
            "short_desc_en": "Wavy, broad heart leaves splashed with silver, cream, and emerald.",
            "short_desc_bn": "রূপালী, ক্রিম ও পান্না সবুজের ঢেউখেলানো বিরল মঞ্জুলা পথোস।",
            "description_en": (
                "Patented by the University of Florida and cherished by collectors worldwide, Manjula boasts wide, slightly cupped leaves with unpredictable silver-cream brushwork."
            ),
            "description_bn": (
                "সংগ্রাহকদের প্রিয় বিরল মঞ্জুলা ভ্যারাইটির প্রতিটি প্রশস্ত পাতায় রয়েছে রূপালী ও ক্রিম রঙের দারুণ বৈচিত্র্য।"
            ),
            "price_bdt": 2450,
            "compare_at_bdt": 2800,
            "stock": 9,
            "is_featured": True,
            "is_bestseller": False,
            "is_new_arrival": True,
            "plant_size_en": "Medium (8–11 in)",
            "plant_size_bn": "মাঝারি (৮–১১ ইঞ্চি)",
            "pot_options": default_pots,
            "light_req_en": "Bright, indirect morning light",
            "light_req_bn": "সকালের উজ্জ্বল পরোক্ষ আলো",
            "water_req_en": "When top 2 inches feel dry",
            "water_req_bn": "উপরের ২ ইঞ্চি মাটি শুকালে",
            "humidity_en": "50% – 75% RH",
            "humidity_bn": "৫০% – ৭৫% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/product-manjula.jpg"],
            "rating_avg": 5.0,
            "review_count": 1,
        },
        {
            "slug": "cascading-linen-hanging-pothos",
            "category_id": slug_to_cat["hanging-plants"].id,
            "name_en": "Cascading Linen Hanging Pothos",
            "name_bn": "ক্যাসকেডিং লিনেন হ্যাঙ্গিং পথোস",
            "botanical_name": "Epipremnum aureum",
            "short_desc_en": "24-inch trailing vines in woven linen & brushed brass hanger.",
            "short_desc_bn": "২৪ ইঞ্চি লম্বা লতানো গাছ ও ব্রাশড ব্রাস-লিনেন হ্যাঙ্গার।",
            "description_en": (
                "Curated for sunlit windows, reading nooks, and balconies. Includes mature cascading vines potted in a lightweight matte cream planter suspended by natural linen cords."
            ),
            "description_bn": (
                "জানালা বা বারান্দার জন্য আদর্শ ঝুলন্ত মানি প্ল্যান্ট। প্রাকৃতিক লিনেন ও পিতলের হ্যাঙ্গারে প্রস্তুত।"
            ),
            "price_bdt": 2250,
            "compare_at_bdt": 2600,
            "stock": 12,
            "is_featured": False,
            "is_bestseller": True,
            "is_new_arrival": False,
            "plant_size_en": "Large Trailing (22–28 in vines)",
            "plant_size_bn": "বড় ঝুলন্ত (২২–২৮ ইঞ্চি লতা)",
            "pot_options": [
                {"id": "linen-cream", "name_en": "Cream Hanging Planter", "name_bn": "ক্রিম হ্যাঙ্গিং প্ল্যান্টার", "price_delta": 0},
                {"id": "brass-upgrade", "name_en": "Solid Brass Chain Upgrade", "name_bn": "সলিড ব্রাস চেইন", "price_delta": 350},
            ],
            "light_req_en": "Bright, indirect window light",
            "light_req_bn": "জানালার কাছাকাছি উজ্জ্বল পরোক্ষ আলো",
            "water_req_en": "Weekly soak & drain",
            "water_req_bn": "সপ্তাহে একবার ভালোভাবে পানি দিন",
            "humidity_en": "45% – 70% RH",
            "humidity_bn": "৪৫% – ৭০% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/cat-hanging.jpg"],
            "rating_avg": 4.9,
            "review_count": 1,
        },
        {
            "slug": "apothecary-rooted-cuttings-trio",
            "category_id": slug_to_cat["rooted-cuttings"].id,
            "name_en": "Apothecary Rooted Cuttings Trio",
            "name_bn": "অ্যাপোথেকারি শিকড়যুক্ত কাটিং ট্রিও",
            "botanical_name": "Epipremnum aureum Assortment",
            "short_desc_en": "Three water-rooted cultivars in hand-blown amber & clear glass vases.",
            "short_desc_bn": "হাতে তৈরি গ্লাস ভেসেলে ৩টি জাতের সুস্থ শিকড়যুক্ত কাটিং।",
            "description_en": (
                "Experience hydro-botanical minimalism with three established cuttings (Golden, Marble Queen, Neon) delivered in crystal and amber propagation vessels on a travertine coaster."
            ),
            "description_bn": (
                "মাটি ছাড়াই পানিতে সহজ পরিচর্যার জন্য গোল্ডেন, মার্বেল কুইন ও নিয়ন জাতের ৩টি শিকড়যুক্ত কাটিং গ্লাস ভেসেলসহ।"
            ),
            "price_bdt": 1590,
            "compare_at_bdt": None,
            "stock": 22,
            "is_featured": False,
            "is_bestseller": False,
            "is_new_arrival": True,
            "plant_size_en": "3 Stem Cuttings + Glass Vases",
            "plant_size_bn": "৩টি কাটিং ও গ্লাস ভেসেল",
            "pot_options": [
                {"id": "amber-clear", "name_en": "Amber & Clear Glass Set", "name_bn": "অ্যাম্বার ও ক্লিয়ার গ্লাস সেট", "price_delta": 0},
                {"id": "travertine-tray", "name_en": "With Travertine Coaster", "name_bn": "ট্রাভার্টিন ট্রে সহ", "price_delta": 400},
            ],
            "light_req_en": "Bright indirect desk light",
            "light_req_bn": "ডেস্কের উজ্জ্বল পরোক্ষ আলো",
            "water_req_en": "Refresh filtered water every 7 days",
            "water_req_bn": "প্রতি ৭ দিনে পরিষ্কার পানি পরিবর্তন করুন",
            "humidity_en": "40% – 70% RH",
            "humidity_bn": "৪০% – ৭০% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/cat-cuttings.jpg"],
            "rating_avg": 4.9,
            "review_count": 1,
        },
        {
            "slug": "grand-sanctuary-pedestal-set",
            "category_id": slug_to_cat["premium-collections"].id,
            "name_en": "Grand Sanctuary Pedestal Set",
            "name_bn": "গ্র্যান্ড স্যাঙ্কচুয়ারি পেডেস্টাল সেট",
            "botanical_name": "Epipremnum aureum Specimen",
            "short_desc_en": "Specimen-grade mature vine in sculpted matte ceramic pedestal pot.",
            "short_desc_bn": "ম্যাট সিরামিক পেডেস্টাল টবে বড় ও ঘন স্পেসিমেন মানি প্ল্যান্ট।",
            "description_en": (
                "Our flagship architectural centerpiece for foyers, penthouses, and executive suites. Grown over 14 months for dense crown fullness and long trailing cascades."
            ),
            "description_bn": (
                "ড্রয়িংরুম, ফোয়ার বা এক্সিকিউটিভ অফিসের জন্য আমাদের ফ্ল্যাগশিপ প্রিমিয়াম কালেকশন।"
            ),
            "price_bdt": 3850,
            "compare_at_bdt": 4400,
            "stock": 7,
            "is_featured": True,
            "is_bestseller": False,
            "is_new_arrival": False,
            "plant_size_en": "Grand Specimen (30+ in cascade)",
            "plant_size_bn": "গ্র্যান্ড স্পেসিমেন (৩০+ ইঞ্চি লতা)",
            "pot_options": [
                {"id": "cream-pedestal", "name_en": "Sculpted Cream Pedestal", "name_bn": "ক্রিম পেডেস্টাল পট", "price_delta": 0},
                {"id": "forest-pedestal", "name_en": "Forest Glaze Pedestal", "name_bn": "ফরেস্ট গ্লেজ পেডেস্টাল", "price_delta": 450},
            ],
            "light_req_en": "Bright, diffused architectural daylight",
            "light_req_bn": "উজ্জ্বল পরোক্ষ প্রাকৃতিক আলো",
            "water_req_en": "Every 7–10 days",
            "water_req_bn": "প্রতি ৭–১০ দিনে",
            "humidity_en": "45% – 70% RH",
            "humidity_bn": "৪৫% – ৭০% আর্দ্রতা",
            "pet_friendly": False,
            "images": ["/images/hero-botanical.jpg", "/images/lifestyle-banner.jpg"],
            "rating_avg": 5.0,
            "review_count": 1,
        },
        {
            "slug": "fluted-stoneware-planter-trio",
            "category_id": slug_to_cat["decorative-plant-pots"].id,
            "name_en": "Atelier Fluted Ceramic Pot",
            "name_bn": "আতেলিয়ের ফ্লুটেড সিরামিক টব",
            "botanical_name": "Hand-Finished Ceramic Vessel",
            "short_desc_en": "Breathable kiln-fired ceramic pot with drainage hole and saucer.",
            "short_desc_bn": "ড্রেনেজ ছিদ্র ও সসারসহ হাতে ফিনিশ করা ম্যাট সিরামিক টব।",
            "description_en": (
                "Designed specifically for aroids, this 6.5-inch breathable ceramic vessel features a precision drainage hole and matching glazed drip saucer."
            ),
            "description_bn": (
                "মানি প্ল্যান্টের শিকড়ের সুস্থতার জন্য সঠিক ড্রেনেজ ছিদ্র ও সসারসহ ৬.৫ ইঞ্চি ম্যাট সিরামিক টব।"
            ),
            "price_bdt": 950,
            "compare_at_bdt": 1150,
            "stock": 40,
            "is_featured": False,
            "is_bestseller": False,
            "is_new_arrival": False,
            "plant_size_en": "6.5 in Diameter x 6 in Height",
            "plant_size_bn": "৬.৫ ইঞ্চি ব্যাস × ৬ ইঞ্চি উচ্চতা",
            "pot_options": [
                {"id": "cream", "name_en": "Cream White", "name_bn": "ক্রিম হোয়াইট", "price_delta": 0},
                {"id": "sage", "name_en": "Botanical Sage", "name_bn": "বোটানিক্যাল সেজ", "price_delta": 0},
                {"id": "forest", "name_en": "Deep Forest", "name_bn": "ডিপ ফরেস্ট", "price_delta": 100},
            ],
            "light_req_en": "Indoor & shaded patio use",
            "light_req_bn": "ঘরের ভেতর ও ছায়াযুক্ত বারান্দায় ব্যবহারযোগ্য",
            "water_req_en": "Integrated drainage hole + saucer",
            "water_req_bn": "ড্রেনেজ হোল ও সসার অন্তর্ভুক্ত",
            "humidity_en": "Kiln-fired ceramic",
            "humidity_bn": "উচ্চতাপে পোড়ানো সিরামিক",
            "pet_friendly": True,
            "images": ["/images/cat-pots.jpg"],
            "rating_avg": 4.9,
            "review_count": 1,
        },
        {
            "slug": "brass-botanical-care-kit",
            "category_id": slug_to_cat["plant-accessories"].id,
            "name_en": "Brass Botanical Care Ritual Kit",
            "name_bn": "ব্রাস বোটানিক্যাল কেয়ার কিট",
            "botanical_name": "Brass Can, Mister & Moss Pole",
            "short_desc_en": "Brushed brass watering can, frosted mister, and coco-coir moss pole.",
            "short_desc_bn": "পিতলের ওয়াটারিং ক্যান, মিস্টার স্প্রে এবং কোকো-কয়ার মস পোল।",
            "description_en": (
                "Elevate daily plant care into a tranquil ritual. Features a gooseneck brushed-brass watering vessel, fine-mist glass atomizer, and natural coconut-coir climbing pole."
            ),
            "description_bn": (
                "গাছের প্রতিদিনের যত্নকে আনন্দময় করতে ব্রাশড ব্রাস ওয়াটারিং ক্যান, গ্লাস মিস্টার ও মস পোল সেট।"
            ),
            "price_bdt": 2150,
            "compare_at_bdt": 2450,
            "stock": 15,
            "is_featured": False,
            "is_bestseller": False,
            "is_new_arrival": True,
            "plant_size_en": "900ml Can + 300ml Mister + 24in Pole",
            "plant_size_bn": "৯০০ মিলি ক্যান + ৩০০ মিলি মিস্টার + ২৪ ইঞ্চি পোল",
            "pot_options": [
                {"id": "full-kit", "name_en": "Complete 3-Piece Kit", "name_bn": "সম্পূর্ণ ৩-পিস কিট", "price_delta": 0},
                {"id": "can-only", "name_en": "Brass Watering Can Only", "name_bn": "শুধুমাত্র ব্রাস ওয়াটারিং ক্যান", "price_delta": -750},
            ],
            "light_req_en": "All indoor plants",
            "light_req_bn": "সকল ইন্ডোর গাছের উপযোগী",
            "water_req_en": "Precision gooseneck pour",
            "water_req_bn": "নিখুঁত গোজনেক স্পাউট",
            "humidity_en": "Fine mist atomization",
            "humidity_bn": "সূক্ষ্ম কুয়াশা স্প্রে",
            "pet_friendly": True,
            "images": ["/images/cat-accessories.jpg"],
            "rating_avg": 5.0,
            "review_count": 1,
        },
    ]

    created_products = []
    for pdata in products_data:
        prod = Product(**pdata)
        db.add(prod)
        db.flush()
        created_products.append(prod)

    reviews_seed = [
        {
            "product_id": created_products[0].id,
            "customer_name": "Tasnim Rahman",
            "location": "Gulshan 2, Dhaka",
            "rating": 5,
            "comment_en": "The packaging felt like unboxing a luxury skincare brand. The Golden Money Plant arrived completely unharmed and lush.",
            "comment_bn": "প্যাকেজিং দেখে মনে হয়েছে কোনো লাক্সারি ব্র্যান্ডের পার্সেল খুলছি। গোল্ডেন মানি প্ল্যান্টটি একদম সতেজ অবস্থায় পৌঁছেছে।",
        },
        {
            "product_id": created_products[0].id,
            "customer_name": "Farhan Chowdhury",
            "location": "Banani, Dhaka",
            "rating": 5,
            "comment_en": "Healthy root system, clean soil with zero fungus gnats, and the deep forest ceramic pot looks timeless in my study.",
            "comment_bn": "সুস্থ শিকড় এবং পরিষ্কার মাটি। ফরেস্ট গ্রিন সিরামিক টবটি আমার স্টাডি রুমে দারুণ মানিয়েছে।",
        },
        {
            "product_id": created_products[1].id,
            "customer_name": "Nusrat Jahan",
            "location": "Dhanmondi, Dhaka",
            "rating": 5,
            "comment_en": "My Marble Queen has the cleanest white variegation I have seen in Bangladesh. Worth every taka.",
            "comment_bn": "বাংলাদেশে এত সুন্দর সাদা ভ্যারিগেটেড মার্বেল কুইন আগে দেখিনি। সত্যিই অসাধারণ।",
        },
        {
            "product_id": created_products[2].id,
            "customer_name": "Zayan Karim",
            "location": "Uttara, Dhaka",
            "rating": 5,
            "comment_en": "Neon Pothos completely lifted our dining corner. Same-day Dhaka delivery was punctual and polite.",
            "comment_bn": "নিয়ন পথোসটি আমাদের ডাইনিং রুমের লুক বদলে দিয়েছে। ডেলিভারিও ছিল খুবই সময়নিষ্ঠ।",
        },
        {
            "product_id": created_products[6].id,
            "customer_name": "MeherAfroz Anika",
            "location": "Nasirabad, Chattogram",
            "rating": 5,
            "comment_en": "Delivered safely to Chattogram! The Manjula leaves are gorgeous and cupped like little porcelain bowls.",
            "comment_bn": "চট্টগ্রামে একদম অক্ষত অবস্থায় ডেলিভারি পেয়েছি। মঞ্জুলা পাতাগুলো সত্যিই অনন্য।",
        },
    ]

    for rev in reviews_seed:
        db.add(Review(**rev))

    db.commit()
