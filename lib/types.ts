// Core domain types for the AppElectric catalog.
// Shaped closely to the spec's Product data model (§19) so a later swap to a
// real DB (Prisma/Postgres) only touches lib/repo/*, not the UI layer.

export type AvailabilityStatus =
  | "immediate" // זמין לאספקה מיידית
  | "in-stock" // במלאי
  | "limited" // מלאי מוגבל
  | "personal-import" // ייבוא אישי – צרו קשר למועד אספקה
  | "out-of-stock" // אזל מהמלאי
  | "call-me-back"; // חזרו אליי – ללא מחיר, יצירת קשר במקום קנייה

export type EnergyRating =
  | "A+++"
  | "A++"
  | "A+"
  | "A"
  | "B"
  | "C"
  | "D";

export interface Dimensions {
  widthMm?: number;
  heightMm?: number;
  depthMm?: number;
}

export interface SpecGroup {
  title: string;
  items: { label: string; value: string }[];
}

export interface ProductFeatureRef {
  id: string;
  label: string;
  icon: FeatureIcon;
}

export type FeatureIcon =
  | "no-frost"
  | "quiet"
  | "energy"
  | "heat-pump"
  | "wifi"
  | "pyrolytic"
  | "induction"
  | "steam"
  | "inverter"
  | "touch";

export interface Review {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  verifiedPurchase?: boolean;
  createdAt: string;
}

export interface VipServiceOption {
  id: string;
  name: string;
  description: string;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  model: string;
  nameHe: string;
  shortDescriptionHe: string;
  descriptionHe: string;

  brandId: string;
  categoryId: string;
  subcategoryId: string;
  departmentId: string;

  price: number;
  compareAtPrice?: number;
  currency: "ILS";
  installmentsMonths?: number;

  images: string[];
  /** Demo catalogs use on-brand SVG illustrations instead of stock photography. */
  artKind: import("@/components/product/ApplianceArt").ApplianceArtKind;

  dimensions: Dimensions;
  /** Required installation cavity — distinct from the physical product dimensions. */
  nicheDimensions?: Dimensions;

  capacityValue?: number;
  capacityUnit?: "L" | 'ק"ג' | "מקומות הגשה";
  energyRating?: EnergyRating;
  annualEnergyKwh?: number;
  noiseDb?: number;
  /** TV/monitor screen size in inches — only relevant for the multimedia category. */
  screenSizeInch?: number;

  specGroups: SpecGroup[];
  featureIds: FeatureIcon[];

  warrantyText: string;
  importerText?: string;

  stockQuantity: number;
  manageStock: boolean;
  availabilityStatus: AvailabilityStatus;
  supplyText?: string;

  premium: boolean;
  featured: boolean;
  active: boolean;

  seoTitle?: string;
  seoDescription?: string;

  technicalPdfUrl?: string;
  installationPdfUrl?: string;
  manualPdfUrl?: string;

  relatedProductIds?: string[];
  completeTheLookIds?: string[];
  vipServiceIds?: string[];
  reviews: Review[];

  createdAt: string;
}

export interface Subcategory {
  id: string;
  slug: string;
  nameHe: string;
  /** Heading this subcategory is listed under in the mega menu (e.g. "מקררים לפי סוג"). */
  group?: string;
  /** Keep it out of the nav menus (the subcategory still exists for filing products). */
  menuHidden?: boolean;
}

/** A "לפי מותג" block in a category's mega menu — links to the category filtered by brand. */
export interface CategoryBrandGroup {
  title: string;
  brands: { slug: string; nameHe: string }[];
}

export interface Category {
  id: string;
  slug: string;
  nameHe: string;
  departmentId: string;
  image: string;
  subcategories: Subcategory[];
  brandGroups?: CategoryBrandGroup[];
  filterKind: "cooling" | "cooking" | "laundry" | "dishwasher" | "multimedia" | "generic";
  /** When set, the category is not a top-level nav item: it is listed inside this parent category's mega menu. */
  menuParentId?: string;
}

export interface Department {
  id: string;
  slug: string;
  nameHe: string;
  icon: string;
}

export interface Brand {
  id: string;
  slug: string;
  nameHe: string;
  logo: string;
  description: string;
  heroImage: string;
  premium: boolean;
}

export interface BundleItem {
  productId: string;
  price: number; // admin-set price for this product within this bundle — not the product's own catalog price
}

export interface Bundle {
  id: string;
  slug: string;
  nameHe: string;
  description?: string;
  /** Large picture of the set (uploaded to the uploads bucket). */
  coverUrl?: string;
  items: BundleItem[];
  active: boolean;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  location?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: "general" | "delivery" | "warranty" | "import" | "payment";
}

export interface CartServiceSelection {
  vipServiceId: string;
  name: string;
  price: number;
}

export interface CartLine {
  id: string; // unique line id (product + services signature)
  productId: string;
  quantity: number;
  services: CartServiceSelection[];
  bundleId?: string;
  /** Name of a manually-entered product that isn't in the catalog (admin manual orders); productId is then a synthetic `custom-…` id. */
  customName?: string;
  priceOverride?: number; // set when added via a bundle, whose per-item price replaces the product's own catalog price
}

export type OrderStatus = "new" | "processing" | "fulfilled";

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  lines: CartLine[];
  subtotal: number;
  deliveryOption: string;
  customer: { name: string; phone: string; email?: string; address: string; city: string };
  notes?: string;
  status: OrderStatus;
  /** Purchase orders auto-created from this order (set once the procurement automation ran). */
  purchaseOrderIds?: string[];
  procurementSentAt?: string;
}

export type LeadSource = "vip" | "personal-import" | "trade-in" | "contact";

export interface LeadPayload {
  id: string;
  source: LeadSource;
  name: string;
  phone: string;
  email?: string;
  productOrCategory?: string;
  preferredContactTime?: string;
  notes?: string;
  tradeIn?: {
    category: string;
    brand: string;
    model: string;
    age: string;
    condition: string;
    desiredCategory: string;
  };
  createdAt: string;
}

// ---- Admin: suppliers & purchase orders ----

export interface Supplier {
  id: string;
  name: string;
  email: string;
  whatsapp: string; // international format, digits only (e.g. 972500000000)
  createdAt: string;
}

export type PurchaseOrderStatus = "draft" | "sent" | "confirmed" | "shipped";

export interface PurchaseOrderItem {
  productName: string;
  costPrice: number;
  quantity: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  supplierEmail: string;
  supplierWhatsapp: string;
  items: PurchaseOrderItem[];
  deliveryAddress: string;
  notes?: string;
  status: PurchaseOrderStatus;
  createdAt: string;
  sentAt?: string;
  updatedAt: string;
  sentVia?: ("whatsapp" | "email")[];
  /** Customer to coordinate the delivery with (name + phone only — never email or order notes). */
  customerName?: string;
  customerPhone?: string;
  /** Set when the supplier pressed "קיבלתי את ההזמנה" on their page. */
  confirmedAt?: string;
}

export interface QuoteItem {
  productName: string;
  /** Unit price offered to the customer, in ₪. */
  price: number;
  quantity: number;
}
export interface Quote {
  id: string;
  quoteNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  customerCity?: string;
  items: QuoteItem[];
  /** Flat discount in ₪, subtracted from the items total. */
  discount?: number;
  notes?: string;
  /** ISO date (yyyy-mm-dd) the offer is valid until. */
  validUntil?: string;
  createdAt: string;
}

export interface DeliveryNote {
  id: string;
  noteNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  customerCity?: string;
  items: QuoteItem[];
  discount?: number;
  notes?: string;
  /** ISO date (yyyy-mm-dd) of the delivery. */
  deliveryDate?: string;
  createdAt: string;
  /** Set once, when the customer signs on the public page. */
  signature?: { name: string; image: string; signedAt: string };
  /** False from the moment of signing until an admin opens the note. */
  seenByAdmin?: boolean;
}
