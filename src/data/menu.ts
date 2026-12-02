export type Category = 'Seasonal' | 'Espresso' | 'Cold Brew' | 'Matcha';

export type SizeOption = 'Single' | 'Double' | '8 oz' | '12 oz' | '16 oz';
export type MilkOption = 'Black' | 'Whole' | 'Oat' | 'Almond';
export type IceOption = 'Less' | 'Regular' | 'No Ice';

export interface ModifierChoice<T extends string> {
  label: T;
  priceDelta: number;
}

export interface TastingProfile {
  sweetness: number; // 1..5
  body: number;      // 1..5
  acidity: number;   // 1..5
}

export interface MenuItem {
  id: string;
  kind: 'drink' | 'pastry';
  name: string;
  badge: string;
  shortNotes: string;
  description: string;
  basePrice: number;
  image: string;
  categories: Category[];
  featured?: boolean;
  origin: string;
  roast: string;
  tastingNotes: string;
  profile: TastingProfile;
  sizes: ModifierChoice<SizeOption>[];
  defaultSize?: SizeOption;
  milks: ModifierChoice<MilkOption>[];
  defaultMilk?: MilkOption;
  supportsIce: boolean;
  defaultIce?: IceOption;
}

export interface CartItem {
  key: string;
  itemId: string;
  name: string;
  subtitle: string;
  image: string;
  unitPrice: number;
  qty: number;
  kind: 'drink' | 'pastry';
  isFreeReward?: boolean;
  size?: SizeOption;
  milk?: MilkOption;
  ice?: IceOption;
  origin?: string;
  tastingNotes?: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  shortName: string;
  barName: string;
  distance: string;
  waitMinutes: number;
  address: string;
}

export interface PaymentMethod {
  id: string;
  provider: string;
  detail: string;
}

export interface TastingEntry {
  id: string;
  origin: string;
  notes: string;
  date: string;
  score: string;
}

export type OrderStage = 1 | 2 | 3 | 4;

export interface ActiveOrder {
  code: string;
  storeName: string;
  barName: string;
  stage: OrderStage;
  isAutoAdvancing: boolean;
  drinkStampsEarned: number;
  primaryOrigin: string;
  primaryNotes: string;
  baristaName: string;
  baristaInitials: string;
  baristaRole: string;
  telemetry: string;
  placedTime: string;
  readyTime: string;
  etaMinutes: number;
  total: number;
  itemSummary: string;
}

export interface CompletedOrderSummary {
  code: string;
  storeName: string;
  itemSummary: string;
  stampsCredited: number;
  completedAt: string;
}

export interface PassportState {
  stamps: number; // 0..9
  freePourOvers: number;
  edition: number;
}

export interface AppState {
  storeId: string;
  pickupSlot: string;
  paymentMethodId: string;
  baristaNote: string;
  favorites: string[];
  cart: CartItem[];
  activeOrder: ActiveOrder | null;
  lastCompletedOrder: CompletedOrderSummary | null;
  passport: PassportState;
  journal: TastingEntry[];
  nextOrderNumber: number;
}

export const TAX_RATE = 0.085;

export const CATEGORIES: Category[] = ['Seasonal', 'Espresso', 'Cold Brew', 'Matcha'];

export const PICKUP_SLOTS = ['ASAP · 4 min', '9:30 AM', '9:45 AM'] as const;

export const ICE_OPTIONS: IceOption[] = ['Less', 'Regular', 'No Ice'];

export const STORES: StoreLocation[] = [
  {
    id: 'cedar-st',
    name: 'Cedar St. Roastery',
    shortName: 'Cedar St.',
    barName: 'Cedar St. Express Bar',
    distance: '0.3 mi',
    waitMinutes: 4,
    address: '142 Cedar St, Roastery Counter',
  },
  {
    id: 'mercer-bar',
    name: 'Mercer Roastery Bar',
    shortName: 'Mercer St.',
    barName: 'Mercer Express Window',
    distance: '0.8 mi',
    waitMinutes: 6,
    address: '88 Mercer St, Corner Courtyard',
  },
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'apple-pay', provider: 'Apple Pay', detail: 'Card ending 4821' },
  { id: 'visa-1904', provider: 'Visa', detail: 'Card ending 1904' },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'iced-brown-sugar-cortado',
    kind: 'drink',
    name: 'Iced Brown Sugar Cortado',
    badge: 'House Favorite',
    shortNotes: 'Double ristretto · Oat · Muscovado',
    description:
      'Double ristretto over smoked muscovado syrup, velvety oat milk, and clear block ice.',
    basePrice: 5.75,
    image: '/images/cortado-hero.webp',
    categories: ['Seasonal', 'Espresso'],
    featured: true,
    origin: 'Ethiopia Guji · Washed',
    roast: 'Light-Med',
    tastingNotes: 'Bergamot · Peach · Honey',
    profile: { sweetness: 4, body: 3, acidity: 3 },
    sizes: [
      { label: '8 oz', priceDelta: -0.5 },
      { label: '12 oz', priceDelta: 0 },
      { label: '16 oz', priceDelta: 0.75 },
    ],
    defaultSize: '12 oz',
    milks: [
      { label: 'Whole', priceDelta: 0 },
      { label: 'Oat', priceDelta: 0.6 },
      { label: 'Almond', priceDelta: 0.6 },
    ],
    defaultMilk: 'Oat',
    supportsIce: true,
    defaultIce: 'Regular',
  },
  {
    id: 'honey-oat-flat-white',
    kind: 'drink',
    name: 'Honey Oat Flat White',
    badge: 'House Blend',
    shortNotes: 'Wildflower · Velvety Oat',
    description:
      'Silky microfoamed oat milk folded over a syrupy double shot and raw wildflower honey.',
    basePrice: 5.5,
    image: '/images/flatwhite.webp',
    categories: ['Seasonal', 'Espresso'],
    origin: 'House Blend · Washed',
    roast: 'Medium',
    tastingNotes: 'Wildflower · Toasted Oat · Caramel',
    profile: { sweetness: 4, body: 4, acidity: 2 },
    sizes: [
      { label: '8 oz', priceDelta: -0.5 },
      { label: '12 oz', priceDelta: 0 },
      { label: '16 oz', priceDelta: 0.75 },
    ],
    defaultSize: '12 oz',
    milks: [
      { label: 'Whole', priceDelta: 0 },
      { label: 'Oat', priceDelta: 0 },
      { label: 'Almond', priceDelta: 0.6 },
    ],
    defaultMilk: 'Oat',
    supportsIce: false,
  },
  {
    id: 'yuzu-espresso-tonic',
    kind: 'drink',
    name: 'Yuzu Espresso Tonic',
    badge: 'Iced Citrus',
    shortNotes: 'Bright · Sparkling',
    description:
      'Chilled single-origin espresso layered over botanical tonic water and fresh aromatic yuzu peel.',
    basePrice: 6.0,
    image: '/images/yuzu-tonic.webp',
    categories: ['Seasonal', 'Cold Brew'],
    origin: 'Kenya Nyeri · Washed',
    roast: 'Light',
    tastingNotes: 'Yuzu · Grapefruit · Cane Sugar',
    profile: { sweetness: 3, body: 2, acidity: 5 },
    sizes: [
      { label: '12 oz', priceDelta: 0 },
      { label: '16 oz', priceDelta: 0.75 },
    ],
    defaultSize: '12 oz',
    milks: [],
    supportsIce: true,
    defaultIce: 'Regular',
  },
  {
    id: 'single-origin-espresso',
    kind: 'drink',
    name: 'Single-Origin Espresso',
    badge: 'Roaster Pick',
    shortNotes: 'Bergamot · Dense Crema',
    description:
      'Precision 18g extraction of washed Ethiopian Guji pulled at 93°C for bright stone-fruit clarity.',
    basePrice: 4.25,
    image: '/images/welcome-hero.webp',
    categories: ['Espresso'],
    origin: 'Ethiopia Guji · Washed',
    roast: 'Light-Med',
    tastingNotes: 'Bergamot · White Peach · Cocoa',
    profile: { sweetness: 3, body: 4, acidity: 4 },
    sizes: [
      { label: 'Single', priceDelta: -0.75 },
      { label: 'Double', priceDelta: 0 },
    ],
    defaultSize: 'Double',
    milks: [],
    supportsIce: false,
  },
  {
    id: 'slow-steep-cold-brew',
    kind: 'drink',
    name: 'Slow-Steep Cold Brew',
    badge: '18h Steep',
    shortNotes: 'Cocoa · Clean Finish',
    description:
      'Colombian Pink Bourbon steeped cold for 18 hours and filtered through paper for a velvet finish.',
    basePrice: 5.0,
    image: '/images/cortado-hero.webp',
    categories: ['Cold Brew'],
    origin: 'Colombia Huila · Pink Bourbon',
    roast: 'Medium',
    tastingNotes: 'Red Currant · Panela · Dark Cocoa',
    profile: { sweetness: 3, body: 4, acidity: 2 },
    sizes: [
      { label: '12 oz', priceDelta: 0 },
      { label: '16 oz', priceDelta: 0.75 },
    ],
    defaultSize: '12 oz',
    milks: [
      { label: 'Black', priceDelta: 0 },
      { label: 'Whole', priceDelta: 0 },
      { label: 'Oat', priceDelta: 0.6 },
    ],
    defaultMilk: 'Black',
    supportsIce: true,
    defaultIce: 'Regular',
  },
  {
    id: 'uji-matcha-cloud',
    kind: 'drink',
    name: 'Uji Matcha Cloud',
    badge: 'First Harvest',
    shortNotes: 'Ceremonial · Velvety',
    description:
      'Hand-whisked ceremonial Uji matcha poured cold over oat milk and a lightly sweetened cream cloud.',
    basePrice: 6.25,
    image: '/images/flatwhite.webp',
    categories: ['Matcha'],
    origin: 'Kyoto Uji · First Harvest',
    roast: 'Shade-Grown',
    tastingNotes: 'Sweet Grass · Pistachio · Cream',
    profile: { sweetness: 3, body: 4, acidity: 2 },
    sizes: [
      { label: '12 oz', priceDelta: 0 },
      { label: '16 oz', priceDelta: 0.75 },
    ],
    defaultSize: '12 oz',
    milks: [
      { label: 'Whole', priceDelta: 0 },
      { label: 'Oat', priceDelta: 0.6 },
      { label: 'Almond', priceDelta: 0.6 },
    ],
    defaultMilk: 'Oat',
    supportsIce: true,
    defaultIce: 'Regular',
  },
];

export const PASTRY_ITEM: MenuItem = {
  id: 'cardamom-morning-bun',
  kind: 'pastry',
  name: 'Cardamom Morning Bun',
  badge: 'Baked Daily',
  shortNotes: 'Warmed · Pearl Sugar',
  description: 'Hand-twisted Swedish brioche knotted with freshly crushed green cardamom and pearl sugar.',
  basePrice: 4.5,
  image: '/images/cardamom-bun.webp',
  categories: [],
  origin: 'In-House Bakery',
  roast: 'Warmed',
  tastingNotes: 'Green Cardamom · Brown Butter',
  profile: { sweetness: 4, body: 4, acidity: 1 },
  sizes: [],
  milks: [],
  supportsIce: false,
};

export const FREE_POUROVER_ITEM: MenuItem = {
  id: 'free-guji-v60',
  kind: 'drink',
  name: 'Ethiopia Guji V60 Pour-Over',
  badge: 'Passport Reward',
  shortNotes: 'Single-Origin · Free Reward',
  description: 'Complimentary hand-poured V60 brewed from our featured Ethiopia Guji washed lot.',
  basePrice: 0,
  image: '/images/welcome-hero.webp',
  categories: [],
  origin: 'Ethiopia Guji · Washed',
  roast: 'Light',
  tastingNotes: 'Bergamot · Jasmine · Peach',
  profile: { sweetness: 4, body: 2, acidity: 4 },
  sizes: [],
  milks: [],
  supportsIce: false,
};

export const INITIAL_APP_STATE: AppState = {
  storeId: 'cedar-st',
  pickupSlot: 'ASAP · 4 min',
  paymentMethodId: 'apple-pay',
  baristaNote: 'Light cinnamon dust on top, please',
  favorites: [],
  cart: [
    {
      key: 'iced-brown-sugar-cortado|12 oz|Oat|Regular|paid',
      itemId: 'iced-brown-sugar-cortado',
      name: 'Iced Brown Sugar Cortado',
      subtitle: '12 oz · Oat · Regular Ice',
      image: '/images/cortado-hero.webp',
      unitPrice: 6.35,
      qty: 1,
      kind: 'drink',
      size: '12 oz',
      milk: 'Oat',
      ice: 'Regular',
      origin: 'Ethiopia Guji · Washed',
      tastingNotes: 'Bergamot · Peach · Honey',
    },
    {
      key: 'cardamom-morning-bun||||paid',
      itemId: 'cardamom-morning-bun',
      name: 'Cardamom Morning Bun',
      subtitle: 'Warmed · Pearl Sugar',
      image: '/images/cardamom-bun.webp',
      unitPrice: 4.5,
      qty: 1,
      kind: 'pastry',
    },
  ],
  activeOrder: {
    code: '#RR-408',
    storeName: 'Cedar St. Roastery',
    barName: 'Cedar St. Express Bar',
    stage: 3,
    isAutoAdvancing: false,
    drinkStampsEarned: 1,
    primaryOrigin: 'Ethiopia Guji · Washed',
    primaryNotes: 'Bergamot · Peach · Honey',
    baristaName: 'Maya K.',
    baristaInitials: 'MK',
    baristaRole: 'Head Barista',
    telemetry: '93°C · 28s · 18g',
    placedTime: '9:14 AM',
    readyTime: '~9:18 AM',
    etaMinutes: 3,
    total: 11.77,
    itemSummary: 'Iced Brown Sugar Cortado + Cardamom Morning Bun',
  },
  lastCompletedOrder: null,
  passport: {
    stamps: 7,
    freePourOvers: 0,
    edition: 4,
  },
  journal: [
    {
      id: 'j-guji',
      origin: 'Ethiopia Guji · Washed',
      notes: 'Bergamot · Peach · Honey',
      date: 'Dec 01',
      score: '4.9 / 5',
    },
    {
      id: 'j-huila',
      origin: 'Colombia Huila · Pink Bourbon',
      notes: 'Red Currant · Panela · Cocoa',
      date: 'Nov 28',
      score: '4.8 / 5',
    },
  ],
  nextOrderNumber: 409,
};
