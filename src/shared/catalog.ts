export interface ServerProduct {
  id: string;
  brand: string;
  name: string;
  volume: string;
  unitPriceCents: number;
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 49000; // 490 MAD
export const STANDARD_SHIPPING_COST_CENTS = 3900;   // 39 MAD
export const MAX_ITEM_QUANTITY = 20;

export const SERVER_CATALOG: ServerProduct[] = [
  {
    id: 'gel-riz-brun',
    brand: 'YCHZ',
    name: 'جل مقشر للوجه بالأرز الأسمر',
    volume: '50 g',
    unitPriceCents: 19000,
  },
  {
    id: 'serum-retinal',
    brand: 'medicube',
    name: 'سيروم الريتينال المُنَعِّم للوجه',
    volume: '15 ml',
    unitPriceCents: 26900,
  },
  {
    id: 'serum-retinol',
    brand: 'celimax',
    name: 'سيروم الريتينول لشد البشرة',
    volume: '15 ml',
    unitPriceCents: 29000,
  },
  {
    id: 'creme-eclat',
    brand: 'celimax',
    name: 'كريم مرطب ومفتّح للبشرة',
    volume: '35 ml',
    unitPriceCents: 26000,
  },
  {
    id: 'masque-collagene',
    brand: 'medicube',
    name: 'ماسك الكولاجين الليلي',
    volume: '75 ml',
    unitPriceCents: 32000,
  },
  {
    id: 'baume-pdrn',
    brand: 'medicube',
    name: 'بلسم الكولاجين الوردي PDRN متعدد الاستخدامات',
    volume: '10 g',
    unitPriceCents: 24900,
  },
];

export const ADMIN_EMAIL = 'ismailaitahmid479@gmail.com';
