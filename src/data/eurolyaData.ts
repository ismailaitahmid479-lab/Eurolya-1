export type ProductCategory = 'all' | 'nettoyage' | 'serums' | 'hydratation' | 'nuit';

export interface EurolyaProduct {
  id: string;
  handle: string;
  brand: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  price: number;
  oldSupplierPrice: number;
  volume: string;
  oldVariantLabel: string;
  shortBenefit: string;
  description: string;
  skinTypes: string;
  keyActives: string[];
  routineStep: string;
  usage: string;
  precautions: string;
  image: string;
  gallery: string[];
  tag?: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  location: string;
  product: string;
  date: string;
  rating: number;
  text: string;
  photo: string;
}

export const STORE_MEDIA = {
  logo: '/src/assets/store-photos/logo-eurolya.png',
  editorialGlow: '/src/assets/store-photos/editorial-1.jpg',
  communitySpotlight: '/src/assets/store-photos/editorial-3.jpg',
  featuredBuyerPhoto: '/src/assets/store-photos/review-sophie.jpg',
};

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FREE_SHIPPING_THRESHOLD = 490;
export const STANDARD_SHIPPING_COST = 39;
export const SUPPORT_EMAIL = 'bonjour@eurolya.com';
export const WHATSAPP_NUMBER = '212629294611';
export const WHATSAPP_DISPLAY = '+212 629-294611';
export const COMPANY_NAME = 'EUROLYA المغرب';
export const COMPANY_CITY = 'الدار البيضاء';
export const COMPANY_ADDRESS = 'الدار البيضاء، المملكة المغربية';
export const FOUNDER_NAME = 'سلمى بنعلي';
export const FOUNDER_ROLE = 'مؤسسة EUROLYA · الدار البيضاء';

export const formatPrice = (amount: number): string =>
  `${Math.round(amount)} د.م.`;

export interface WhatsAppOrderPayload {
  orderRef?: string;
  customerName?: string;
  phone?: string;
  city?: string;
  items: { name: string; quantity: number; lineTotal: number }[];
  shippingCost: number;
  total: number;
}

export const buildWhatsAppOrderUrl = (payload: WhatsAppOrderPayload): string => {
  const lines: string[] = [
    payload.orderRef
      ? `مرحباً EUROLYA، أريد تأكيد طلبي رقم ${payload.orderRef}:`
      : 'مرحباً EUROLYA، أريد تقديم طلب جديد:',
  ];
  if (payload.customerName?.trim()) {
    lines.push(`الاسم: ${payload.customerName.trim()}`);
  }
  if (payload.phone?.trim()) {
    lines.push(`الهاتف: ${payload.phone.trim()}`);
  }
  if (payload.city?.trim()) {
    lines.push(`المدينة: ${payload.city.trim()}`);
  }
  lines.push('', 'المنتجات:');
  for (const item of payload.items) {
    lines.push(`- ${item.name} × ${item.quantity} (${formatPrice(item.lineTotal)})`);
  }
  lines.push(
    '',
    `التوصيل: ${payload.shippingCost === 0 ? 'مجاني' : formatPrice(payload.shippingCost)}`,
    `المجموع عند الاستلام: ${formatPrice(payload.total)}`,
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
};

export const formatEuro = formatPrice;

export const CATEGORY_FILTERS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'جميع المنتجات' },
  { id: 'serums', label: 'السيرومات' },
  { id: 'hydratation', label: 'الترطيب والتفتيح' },
  { id: 'nettoyage', label: 'التنظيف والتقشير' },
  { id: 'nuit', label: 'العناية الليلية والشفاه' },
];

export const PRODUCTS: EurolyaProduct[] = [
  {
    id: 'gel-riz-brun',
    handle: 'gel-exfoliant-visage-au-riz-brun-hydratant-et-lissant',
    brand: 'YCHZ',
    name: 'جل مقشر للوجه بالأرز الأسمر',
    category: 'nettoyage',
    categoryLabel: 'تنظيف وإشراقة',
    price: 190,
    oldSupplierPrice: 187,
    volume: '50 g',
    oldVariantLabel: '50 g',
    shortBenefit:
      'يزيل الخلايا الميتة بلطف بفضل ماء نخالة الأرز الأسمر والنياسيناميد.',
    description:
      'يساعد جل التقشير Peel Shot PS بالأرز الأسمر على إزالة الخلايا الميتة والشوائب لتنعيم ملمس البشرة دون تجفيفها. غني بماء نخالة الأرز الأسمر والنياسيناميد ليمنح وجهك نعومة ونظافة وإشراقة واضحة.',
    skinTypes: 'جميع أنواع البشرة',
    keyActives: ['ماء الأرز الأسمر', 'نياسيناميد', 'مقشرات لطيفة'],
    routineStep: 'الخطوة 1 · تقشير لطيف',
    usage:
      'ضعي كمية صغيرة على بشرة جافة أو رطبة قليلاً، دلّكي بحركات دائرية لمدة 30 ثانية مع تجنّب محيط العينين، ثم اشطفي بالماء الفاتر. يُستعمل من مرة إلى مرتين في الأسبوع.',
    precautions:
      'للاستعمال الخارجي فقط. تجنّبي ملامسة العينين مباشرة وباعدي بين الاستعمالات إذا كانت بشرتك حساسة.',
    image: '/src/assets/real-products/gel-riz-brun-1.webp',
    gallery: [
      '/src/assets/real-products/gel-riz-brun-1.webp',
      '/src/assets/images/gel_riz_brun_ar_1797899653411.jpg',
      '/src/assets/images/gel_riz_brun_howto_ar_1797995585033.jpg',
      '/src/assets/real-products/gel-riz-brun-2.webp',
      '/src/assets/real-products/gel-riz-brun-8.webp',
      '/src/assets/real-products/gel-riz-brun-9.webp',
    ],
  },
  {
    id: 'serum-retinal',
    handle: 'serum-visage-retinal-lissant',
    brand: 'medicube',
    name: 'سيروم الريتينال المُنَعِّم للوجه',
    category: 'serums',
    categoryLabel: 'سيروم مركّز',
    price: 269,
    oldSupplierPrice: 262,
    volume: '15 ml',
    oldVariantLabel: '15 ml',
    shortBenefit:
      'معزّز للامتلاء والملمس بـ 0.15% ريتينال ومركب 4X-Retinoid و5% فوليوفيلين.',
    description:
      'يجمع سيروم Vita A Retinal Volume Booster من medicube بين 0.15% ريتينال و2.9% من مركب 4X-Retinoid و5% فوليوفيلين لتنعيم مظهر الخطوط الدقيقة وتحسين امتلاء البشرة وإشراقتها.',
    skinTypes: 'البشرة العادية والمختلطة أو ذات الخطوط',
    keyActives: ['ريتينال 0.15%', 'فوليوفيلين 5%', '4X-Retinoid 2.9%'],
    routineStep: 'الخطوة 2 · عناية مركّزة',
    usage:
      'في المساء، ضعي كمية صغيرة على المناطق المستهدفة فوق بشرة نظيفة وجافة قبل الكريم المرطب. ابدئي بمرتين في الأسبوع ثم زيدي التدريج حسب تحمّل بشرتك.',
    precautions:
      'من الضروري وضع واقٍ من الشمس SPF 30+ كل صباح طوال فترة استعمال هذا السيروم.',
    image: '/src/assets/real-products/serum-retinal-1.webp',
    gallery: [
      '/src/assets/real-products/serum-retinal-1.webp',
      '/src/assets/images/serum_retinal_ar_1797899654920.jpg',
      '/src/assets/images/serum_retinal_stats_ar_1797995604856.jpg',
    ],
    tag: 'أساسي',
  },
  {
    id: 'serum-retinol',
    handle: 'serum-visage-au-retinol-1',
    brand: 'celimax',
    name: 'سيروم الريتينول لشد البشرة',
    category: 'serums',
    categoryLabel: 'سيروم ليلي',
    price: 290,
    oldSupplierPrice: 285,
    volume: '15 ml',
    oldVariantLabel: '15 ml',
    shortBenefit:
      'عناية لشد البشرة Retinol Shot بـ 0.1% ريتينول، 9 ببتيدات و1% بانثينول.',
    description:
      'يمزج سيروم Retinol Shot Tightening Serum من celimax بين 0.1% ريتينول نقي ومركب 9 ببتيدات و1% بانثينول لمساعدة البشرة على التجدد ليلاً والحفاظ على مرونتها ومشدوديتها.',
    skinTypes: 'البشرة الناضجة أو الباهتة أو قليلة المرونة',
    keyActives: ['ريتينول 0.1%', 'مركب 9 ببتيدات', 'بانثينول 1%'],
    routineStep: 'الخطوة 2 · شد البشرة',
    usage:
      'خلال الأسبوعين الأولين، ضعي قطرة صغيرة (4 مم) ليلة بعد ليلة على بشرة جافة. بعد تأقلم البشرة، يمكن الانتقال تدريجياً للاستعمال كل مساء.',
    precautions:
      'لا تجمعي هذا السيروم في نفس المساء مع سيروم الريتينال أو مقشر قوي. يُنصح باستخدام واقي الشمس صباحاً.',
    image: '/src/assets/real-products/serum-retinol-1.webp',
    gallery: [
      '/src/assets/real-products/serum-retinol-1.webp',
      '/src/assets/images/serum_retinol_ar_1797899655822.jpg',
      '/src/assets/images/serum_retinol_ingr_ar_v2_1797995604586.jpg',
    ],
  },
  {
    id: 'creme-eclat',
    handle: 'creme-hydratante-eclaircissante-pores-et-taches',
    brand: 'celimax',
    name: 'كريم مرطب ومفتّح للبشرة',
    category: 'hydratation',
    categoryLabel: 'المسام والبقع',
    price: 260,
    oldSupplierPrice: 262,
    volume: '35 ml',
    oldVariantLabel: '35 ml',
    shortBenefit:
      'يوحّد لون البشرة ويقلل مظهر المسام بـ 5% نياسيناميد و5% حمض الترانيكساميك.',
    description:
      'يجمع كريم Pore + Dark Spot Brightening Cream TX-Extreme من celimax بين 5% نياسيناميد و5% حمض الترانيكساميك و1% Melazero V2 و0.1% سيراميد NP لترطيب عميق وتفتيح البقع وتنعيم المسام.',
    skinTypes: 'جميع أنواع البشرة وخصوصاً المعرّضة للبقع والمسام الواسعة',
    keyActives: [
      'نياسيناميد 5%',
      'حمض الترانيكساميك 5%',
      'Melazero V2 1%',
      'سيراميد NP 0.1%',
    ],
    routineStep: 'الخطوة 3 · ترطيب وتفتيح',
    usage:
      'صباحاً ومساءً، ضعي كمية مناسبة على الوجه والرقبة بعد السيروم، ودلّكي بلطف حتى تمتصه البشرة بالكامل.',
    precautions:
      'أكملي روتينك الصباحي بواقي شمس للحفاظ على تجانس لون البشرة وحمايتها.',
    image: '/src/assets/real-products/creme-eclat-1.webp',
    gallery: [
      '/src/assets/real-products/creme-eclat-1.webp',
      '/src/assets/images/creme_eclat_ar_1797899656293.jpg',
      '/src/assets/images/creme_eclat_ingr_ar_1797995583718.jpg',
      '/src/assets/images/hero_banner_creme_1797898723004.jpg',
      '/src/assets/real-products/creme-eclat-2.jpg',
      '/src/assets/real-products/creme-eclat-10.webp',
      '/src/assets/real-products/creme-eclat-13.jpg',
    ],
  },
  {
    id: 'masque-collagene',
    handle: 'masque-de-nuit-au-collagene',
    brand: 'medicube',
    name: 'ماسك الكولاجين الليلي',
    category: 'nuit',
    categoryLabel: 'عناية ليلية · مع فرشاة سيليكون',
    price: 320,
    oldSupplierPrice: 327,
    volume: '75 ml',
    oldVariantLabel: '75 ml',
    shortBenefit:
      'ماسك غني بالكولاجين والنياسيناميد والسيراميد NP مع فرشاة تطبيق من السيليكون.',
    description:
      'يكوّن ماسك Collagen Night Wrapping Mask من medicube طبقة شفافة خفيفة أثناء النوم لحبس الترطيب وتنعيم البشرة حتى الصباح. يأتي مرفقاً بفرشاة سيليكون ناعمة لتوزيع متساوٍ.',
    skinTypes: 'البشرة الجافة أو المرهقة أو التي تحتاج لترطيب عميق',
    keyActives: ['مستخلص الكولاجين', 'نياسيناميد', 'سيراميد NP'],
    routineStep: 'الخطوة 4 · تجديد ليلي',
    usage:
      'كآخر خطوة في روتين المساء، وزّعي طبقة متساوية بالفرشاة مع تجنّب العينين والحاجبين. اتركيه يجف لمدة 15 دقيقة قبل النوم، وفي الصباح أزيلي الطبقة بلطف ثم اشطفي وجهك.',
    precautions:
      'تجنّبي وضعه على بشرة متهيجة أو مجروحة. نظّفي الفرشاة بالماء النقي بعد كل استعمال.',
    image: '/src/assets/real-products/masque-collagene-1.webp',
    gallery: [
      '/src/assets/real-products/masque-collagene-1.webp',
      '/src/assets/images/masque_collagene_ar_1797995578437.jpg',
      '/src/assets/images/masque_collagene_ingr_ar_1797995580990.jpg',
      '/src/assets/images/hero_banner_masque_1797898724060.jpg',
    ],
    tag: 'الأكثر طلباً',
  },
  {
    id: 'baume-pdrn',
    handle: 'baume-multi-volume-collagene-pdrn',
    brand: 'medicube',
    name: 'بلسم الكولاجين الوردي PDRN متعدد الاستخدامات',
    category: 'nuit',
    categoryLabel: 'عناية بالشفاه والمناطق الجافة',
    price: 249,
    oldSupplierPrice: 252,
    volume: '10 g',
    oldVariantLabel: '10 g',
    shortBenefit:
      'ستيك عملي بالكولاجين وPDRN و5% فوليوفيلين لإشراقة ممتلئة طوال اليوم.',
    description:
      'يرطّب بلسم PDRN Pink Collagen Volume Multi Balm من medicube الغني بـ 5% فوليوفيلين الشفاه والمناطق الحساسة للخطوط (محيط العين، خطوط الابتسامة، الرقبة) بلمسة ناعمة ومشرقة.',
    skinTypes: 'الشفاه الجافة وجميع أنواع البشرة',
    keyActives: ['فوليوفيلين 5%', 'كولاجين', 'PDRN'],
    routineStep: 'لمسة يومية · حماية وإشراقة',
    usage:
      'مرّري الستيك مباشرة على الشفاه أو محيط العين أو الخدين أو الرقبة متى شعرتِ بحاجة إلى ترطيب وإشراقة فورية.',
    precautions:
      'يُحفظ بعيداً عن الحرارة المرتفعة للحفاظ على قوام الستيك.',
    image: '/src/assets/real-products/baume-pdrn-1.webp',
    gallery: [
      '/src/assets/real-products/baume-pdrn-1.webp',
      '/src/assets/images/baume_pdrn_ar_1797899657868.jpg',
      '/src/assets/images/baume_pdrn_ingr_ar_1797995582174.jpg',
      '/src/assets/images/hero_banner_baume_1797898723773.jpg',
    ],
  },
];

export const FEATURED_TESTIMONIAL = {
  author: 'سناء م.',
  role: 'الدار البيضاء · طلب موثّق',
  date: 'قبل يومين',
  text: 'صراحة كنت مترددة قبل الطلب من EUROLYA، لكن بمجرد فتح الطرد عرفت أنني اتخذت القرار الصحيح. القوام خفيف جداً وبشرتي أصبحت أكثر إشراقة من الأيام الأولى، والتوصيل وصل بسرعة إلى الدار البيضاء.',
  photo: '/src/assets/store-photos/review-sophie.jpg',
};

export const VERIFIED_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'فاطمة الزهراء ب.',
    location: 'الرباط · طلب موثّق',
    product: 'سيروم الريتينال المُنَعِّم للوجه',
    date: 'قبل أسبوع',
    rating: 5,
    photo: '/src/assets/store-photos/review-1.jpg',
    text: 'كنت مترددة في البداية، لكن المنتجات فعلاً أصلية وبشرتي أصبحت أكثر نضارة ووضوحاً. سعيدة جداً بخدمة الدفع عند الاستلام.',
  },
  {
    id: 'rev-2',
    author: 'ياسمين ك.',
    location: 'الدار البيضاء · طلب موثّق',
    product: 'بلسم الكولاجين الوردي PDRN',
    date: 'قبل أسبوع',
    rating: 5,
    photo: '/src/assets/store-photos/review-2.jpg',
    text: 'قوام البلسم وراحته على البشرة والشفاه أقنعاني فوراً، ممتاز للاستعمال اليومي في الحقيبة خصوصاً مع جو البحر والشمس.',
  },
  {
    id: 'rev-3',
    author: 'كنزة ل.',
    location: 'مراكش · طلب موثّق',
    product: 'كريم مرطب ومفتّح للبشرة',
    date: 'قبل أسبوعين',
    rating: 5,
    photo: '/src/assets/store-photos/review-3.jpg',
    text: 'روتين بسيط وفعّال، وتبقى بشرتي مرطّبة ومرتاحة طوال اليوم حتى مع حرارة مراكش دون أي ملمس دهني.',
  },
  {
    id: 'rev-4',
    author: 'مريم أ.',
    location: 'طنجة · طلب موثّق',
    product: 'ماسك الكولاجين الليلي',
    date: 'قبل أسبوعين',
    rating: 5,
    photo: '/src/assets/store-photos/review-4.jpg',
    text: 'الجودة ممتازة مقارنة بالسعر، وفرشاة السيليكون تجعل وضع الماسك قبل النوم سهلاً وممتعاً جداً.',
  },
  {
    id: 'rev-5',
    author: 'هاجر ت.',
    location: 'فاس · طلب موثّق',
    product: 'سيروم الريتينول لشد البشرة',
    date: 'قبل 3 أسابيع',
    rating: 5,
    photo: '/src/assets/store-photos/review-5.jpg',
    text: 'وصل الطلب إلى فاس خلال ثلاثة أيام فقط وكل عبوة كانت مغلّفة بعناية ومحميّة بشكل ممتاز داخل الصندوق.',
  },
  {
    id: 'rev-6',
    author: 'إيمان س.',
    location: 'أكادير · طلب موثّق',
    product: 'جل مقشر للوجه بالأرز الأسمر',
    date: 'قبل 3 أسابيع',
    rating: 5,
    photo: '/src/assets/store-photos/review-6.jpg',
    text: 'اكتشاف رائع نصحتني به صديقة. لطيف جداً على البشرة ويزيل الخشونة دون أن يسبّب أي شد أو تحسّس.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-routine',
    question: 'كيف أختار بين سيروم الريتينال وسيروم الريتينول؟',
    answer:
      'يركّز سيروم Vita A Retinal من medicube (بتركيز 0.15%) على نعومة الملمس والخطوط الواضحة. أما سيروم Retinol Shot من celimax (بتركيز 0.1% مع الببتيدات) فيدعم شد البشرة بشكل تدريجي. يُفضّل عدم دمجهما في نفس المساء، مع وضع واقٍ من الشمس SPF 30+ كل صباح.',
  },
  {
    id: 'faq-shipping',
    question: 'ما هي مدة وتكلفة التوصيل في المغرب؟',
    answer:
      'يتم تحضير الطلبات خلال 24 إلى 48 ساعة عمل. التوصيل السريع مع التتبّع لجميع مدن المغرب (الدار البيضاء، الرباط، مراكش، طنجة، فاس، أكادير وغيرها) مجاني ابتداءً من 490 د.م.، وإلا فتكلفته 39 د.م.، بمدة توصيل متوسطة من 2 إلى 4 أيام عمل.',
  },
  {
    id: 'faq-payment',
    question: 'ما هي طرق الدفع المتاحة؟',
    answer:
      'نوفر خدمة الدفع نقداً عند الاستلام في جميع مدن المغرب دون أي دفع مسبق، كما يمكنك اختيار الدفع الإلكتروني بالبطاقة البنكية (Visa وMastercard وApple Pay).',
  },
  {
    id: 'faq-returns',
    question: 'ما هي سياسة الإرجاع والاستبدال؟',
    answer:
      'لديك مهلة 30 يوماً من تاريخ الاستلام لإرجاع أي منتج غير مفتوح وفي عبوته الأصلية. يكفي التواصل معنا عبر البريد الإلكتروني bonjour@eurolya.com مع ذكر رقم الطلب للحصول على خطوات الإرجاع.',
  },
  {
    id: 'faq-order',
    question: 'ما هو الترتيب الصحيح لاستعمال منتجات EUROLYA؟',
    answer:
      'في المساء: ابدئي بالجل المقشر بالأرز الأسمر (مرة إلى مرتين أسبوعياً)، ثم ضعي أحد السيرومين (الريتينال أو الريتينول) على بشرة جافة، وأخيراً كريم التفتيح من celimax أو ماسك الكولاجين الليلي من medicube. أما بلسم PDRN فيمكن استعماله بحرية طوال اليوم للشفاه والمناطق الجافة.',
  },
  {
    id: 'faq-selection',
    question: 'كيف تختارون منتجات المتجر؟',
    answer:
      'نجمع ستة مستحضرات أصلية ومعروفة من علامات (medicube وcelimax وYCHZ) بتركيبات متكاملة، ونختار كل منتج لوضوح تركيز مكوناته الفعّالة وراحته على البشرة ومكانه العملي في روتين بسيط.',
  },
];

export const BRAND_PILLARS = [
  {
    index: '01.',
    title: 'تركيبات دقيقة',
    description:
      'تركيزات واضحة ومكتوبة على كل عبوة: ريتينال 0.15%، ريتينول 0.1%، حمض الترانيكساميك 5% وفوليوفيلين 5%.',
  },
  {
    index: '02.',
    title: 'روتين واضح وبسيط',
    description:
      'ستة مستحضرات متكاملة مع ترتيب تطبيق سهل وإرشادات استعمال مكتوبة بلغة عربية مفهومة.',
  },
  {
    index: '03.',
    title: 'شفافية تامة',
    description:
      'أحجام حقيقية معروضة بدقة (15 ml، 35 ml، 50 g، 75 ml، 10 g)، أسعار واضحة بالدرهم المغربي وخدمة عملاء مباشرة.',
  },
  {
    index: '04.',
    title: 'أسعار عادلة',
    description:
      'تسعيرة مباشرة ومناسبة للسوق المغربي دون رسوم خفية أو عروض وهمية.',
  },
];
