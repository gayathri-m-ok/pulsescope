// Paste your Google Apps Script Web App URL below (Deploy > New deployment > Web app > "Anyone").
// While empty, submissions resolve in demo mode and nothing is sent anywhere.
export const GOOGLE_SHEETS_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_GOOGLE_SHEETS_URL ||
  'https://script.google.com/macros/s/AKfycbysmDhR03VovJEPvSHYF4z7sqC-jPUrwb4PWkFTjBkcINKUgawSSaRvSaZ1zcstKNg/exec';

export async function submitToGoogleSheets(
  payload: Record<string, unknown>
): Promise<{ ok: boolean; demo: boolean }> {
  if (!GOOGLE_SHEETS_WEBHOOK_URL) {
    await new Promise((r) => setTimeout(r, 800));
    return { ok: true, demo: true };
  }

  try {
    await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        ...payload,
        timestamp: new Date().toISOString(),
      }),
    });

    return { ok: true, demo: false };
  } catch {
    return { ok: false, demo: false };
  }
}

export type VesselType = 'tube' | 'dropper' | 'jar' | 'bottle';

export interface Product {
  id: string;
  price: number;
  name: string;
  short: string;
  type: VesselType;
  tagline: string;
  sensory: string;
  ingredients: string[];
  promo: string[];
  jargon: string;
  c1: string;
  c2: string;
}

export const BRAND_PRODUCTS: Product[] = [
  {
    id: 'facewash',
    price: 18,
    name: 'Pure Amino Cloud Facewash',
    short: 'Facewash',
    type: 'tube',
    tagline: 'A soft cloud of foam that cleanses without tightness.',
    sensory: 'Pillowy foam, light green-tea scent, a rinse that leaves skin supple.',
    ingredients: ['Green Tea', 'Amino Acids', 'Centella'],
    promo: ['FLASH 60% OFF', 'BESTSELLER', '#1 VIRAL'],
    jargon: 'pH 5.5 • Sulfate-free • Cocamidopropyl betaine • Derm-tested 48h',
    c1: '#bde5c8',
    c2: '#4d9b6e',
  },
  {
    id: 'serum',
    price: 48,
    name: 'Lumina Peptide Hydra-Serum',
    short: 'Serum',
    type: 'dropper',
    tagline: 'Featherlight hydration with a dewy, even glow.',
    sensory: 'Silky, water-thin texture that sinks in within seconds.',
    ingredients: ['Peptides', 'Hyaluronic Acid', 'Rose Water'],
    promo: ['ONLY 3 LEFT', '60% OFF', 'LIMITED DROP'],
    jargon: '5-peptide complex • 3-weight HA • Niacinamide 4% • Clinically assessed',
    c1: '#e8d9ff',
    c2: '#7a5bd6',
  },
  {
    id: 'cream',
    price: 56,
    name: 'Ceramide Barrier Night Cream',
    short: 'Night Cream',
    type: 'jar',
    tagline: 'Overnight comfort that rebuilds a resilient barrier.',
    sensory: 'Cushiony balm that melts into a calm, velvety finish.',
    ingredients: ['Ceramides', 'Oat', 'Squalane'],
    promo: ['LOW STOCK', 'BUY 2 GET 1', '#1 VIRAL'],
    jargon: 'Ceramide NP/AP/EOP • Cholesterol • Fatty acids 3:1:1 • Non-comedogenic',
    c1: '#fbe3cf',
    c2: '#c9814f',
  },
  {
    id: 'spf',
    price: 24,
    name: 'Invisible Dew SPF 50+ Sunscreen',
    short: 'Sunscreen',
    type: 'bottle',
    tagline: 'Daily protection that disappears into skin.',
    sensory: 'Fresh, weightless gel-cream with no white cast.',
    ingredients: ['Mugwort', 'Aloe', 'Green Mandarin'],
    promo: ['FLASH 60% OFF', 'ONLY 3 LEFT', 'BESTSELLER'],
    jargon: 'SPF 50+ PA++++ • Broad-spectrum UVA/UVB • Water resistant 80 min',
    c1: '#cfeefa',
    c2: '#2a8fb5',
  },
];

export const FLASH_HASHTAGS = [
  '#60OffFlash',
  '#SkinBarrier',
  '#AureliaGlow',
  '#LimitedDrop',
];

export interface FlashSaleItem {
  id: string;
  name: string;
  tagline: string;
  originalPrice: number;
  flashPrice: number;
  discountLabel: string;
  hashtags: string[];
  type: VesselType;
  c1: string;
  c2: string;
}

export const FLASH_SALE_ITEMS: FlashSaleItem[] = [
  {
    id: 'serum',
    name: 'Lumina Peptide Hydra-Serum',
    tagline: 'Featherlight hydration with a dewy, even glow.',
    originalPrice: 48,
    flashPrice: 19.2,
    discountLabel: '60% OFF',
    hashtags: FLASH_HASHTAGS,
    type: 'dropper',
    c1: '#e8d9ff',
    c2: '#7a5bd6',
  },
  {
    id: 'spf',
    name: 'Invisible Dew SPF 50+ Sunscreen',
    tagline: 'Daily protection that disappears into skin.',
    originalPrice: 24,
    flashPrice: 9.6,
    discountLabel: '60% OFF',
    hashtags: FLASH_HASHTAGS,
    type: 'bottle',
    c1: '#cfeefa',
    c2: '#2a8fb5',
  },
];

export const STUDIO = {
  email: 'hello@aurelia-botanics.example',
  phone: '+1 (212) 555-0142',
  address: '450 Broadway, SoHo, New York, NY 10013',
};

export const COMPARATIVE_INSIGHTS = [
  {
    id: 'Mode A',
    label: 'Static + High-Urgency Clutter',
    fluency: 36,
    attention: 34,
    trust: 32,
    color: '#f43f5e',
  },
  {
    id: 'Mode B',
    label: 'Kinetic 3D + Calm Editorial Flash',
    fluency: 88,
    attention: 85,
    trust: 90,
    color: '#10B981',
  },
];

export const CASE_STUDY_DATA = [
  {
    tab: 'Problem Statement & Hypothesis',
    body: [
      'The same 60% flash sale can be presented as loud urgency or as a calm editorial showcase. Which one builds more trust?',
      'Mode A: static layout with a high-urgency, cluttered promotional section.',
      'Mode B: kinetic 3D layout with a calm, editorial flash showcase of the same two products at the same prices.',
      'H1: Mode B lowers cognitive load and raises processing fluency compared with Mode A.',
      'H2: Mode B raises perceived brand trust, even though the discount is identical.',
    ],
  },
  {
    tab: 'Pilot Evaluation Framework (N = 12 Target)',
    body: [
      'Design: within-subjects. Each participant explores Mode A and Mode B of the same brand (AURELIA Botanics).',
      'Counterbalancing: the order of Mode A and Mode B alternates across participants.',
      'Measures: 5-point trust and clutter ratings, preferred product showcase, one-line qualitative note.',
      'Pilot target: N = 12. Results are exploratory and not statistically conclusive.',
    ],
  },
  {
    tab: 'Methodology & Saliency Pipeline',
    body: [
      'Screenshots of each mode are passed through a computational saliency model to estimate attention distribution.',
      'Saliency maps are summarized as focus concentration (how tightly predicted gaze clusters on the product).',
      'Saliency values are model estimates, not human eye-tracking. Survey values come from participants.',
      'Illustrative values in the insights panel are placeholders until real pilot data is collected.',
    ],
  },
];