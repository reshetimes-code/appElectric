import type { Category, CategoryBrandGroup, Subcategory } from "@/lib/types";
import { PHOTOS } from "@/lib/images";

// Brand names whose slug isn't just the lower-cased name (see lib/data/brands.ts).
const BRAND_SLUG_OVERRIDES: Record<string, string> = {
  "V-ZUG": "vzug",
  "Fisher & Paykel": "fisher-paykel",
  "Scholtès": "scholtes",
};

function brandList(...names: string[]): CategoryBrandGroup["brands"] {
  return names.map((nameHe) => ({
    slug: BRAND_SLUG_OVERRIDES[nameHe] ?? nameHe.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    nameHe,
  }));
}

function subs(group: string, items: [id: string, slug: string, nameHe: string][], menuHidden?: boolean): Subcategory[] {
  return items.map(([id, slug, nameHe]) => ({ id, slug, nameHe, group, ...(menuHidden ? { menuHidden } : {}) }));
}

const TV_SIZES = [100, 85, 83, 77, 75, 65, 55, 50, 43, 32];

export const categories: Category[] = [
  {
    id: "cooling",
    slug: "cooling",
    nameHe: "מקררים ומקפיאים",
    departmentId: "cooling",
    image: PHOTOS.wineFridge,
    filterKind: "cooling",
    subcategories: [
      ...subs("מקררים לפי סוג", [
        ["fridge-2door", "fridge-2door", "מקרר 2 דלתות"],
        ["fridge-3-5door", "fridge-3-5door", "מקרר 3 דלתות"],
        ["fridge-4door", "fridge-4door", "מקרר 4 דלתות"],
        ["fridge-zero-line", "fridge-zero-line", "מקרר בקו ארונות המטבח (קו אפס)"],
        ["fridge-integrated", "integrated-luxury", "מקרר אינטגרלי"],
        ["display-fridges", "display-fridges", "מקרר משרדי"],
        ["fridge-retro", "fridge-retro", "מקרר רטרו"],
        ["wine-fridges", "wine-fridges", "מקרר יין"],
      ]),
      ...subs("מקפיאים לפי סוג", [
        ["freezer-integrated", "freezer-integrated", "מקפיא אינטגרלי"],
        ["freezers", "freezers", "מקפיא עומד"],
        ["freezer-undercounter", "freezer-undercounter", "מקפיא מתחת לשיש"],
      ]),
    ],
    brandGroups: [
      {
        title: "לפי מותג",
        brands: brandList(
          "Asko", "Bosch", "Miele", "LG", "Samsung", "Delonghi", "Sharp", "Smeg",
          "AEG", "Gorenje", "Liebherr", "Siemens", "Gaggenau", "Fisher & Paykel",
        ),
      },
    ],
  },
  {
    id: "cooking",
    slug: "cooking",
    nameHe: "אפייה ובישול",
    departmentId: "cooking",
    image: PHOTOS.cookingTwoTone,
    filterKind: "cooking",
    subcategories: [
      ...subs("תנורי אפייה לפי סוג", [
        ["oven-built-in", "oven-built-in", "תנור אפייה בנוי"],
        ["oven-90", "oven-90", 'תנור 90 ס"מ רוחב'],
        ["combi-ovens", "combi-ovens", "תנור משולב כיריים"],
        ["oven-combi-microwave", "oven-combi-microwave", "תנור משולב מיקרוגל"],
        ["oven-steam", "oven-steam", "תנור אידוי"],
        ["warming-drawers", "warming-drawers", "מגירות חימום"],
      ]),
      ...subs("כיריים לפי סוג", [
        ["cooktops-gas", "cooktops-gas", "כיריים גז"],
        ["cooktops-induction", "cooktops-induction", "כיריים אינדוקציה"],
        ["cooktops-gas-induction", "cooktops-gas-induction", "כיריים משולבות גז ואינדוקציה"],
        ["cooktops-electric", "cooktops-electric", "כיריים חשמליות"],
        ["cooktops-90", "cooktops-90", 'כיריים 90 ס"מ'],
        ["cooktops-domino", "cooktops-domino", "כיריים דומינו 2 להבות"],
        ["cooktops-with-hood", "cooktops-with-hood", "כיריים עם קולט אדים מובנה"],
        ["cooktops-sunken", "cooktops-sunken", "כיריים שקועות בשיש"],
      ]),
      ...subs("קולטי אדים לפי סוג", [
        ["hood-wall", "hood-wall", "קולט אדים צמוד קיר"],
        ["hood-island", "hood-island", "קולט אדים אי"],
        ["hood-integrated", "hood-integrated", "קולט אדים אינטגרלי"],
        ["hood-lift", "hood-lift", "קולט אדים מעלית"],
      ]),
      ...subs("מיקרוגלים לפי סוג", [
        ["built-in-microwaves", "built-in-microwaves", "מיקרוגל אינטגרלי (בנוי)"],
        ["microwave-regular", "microwave-regular", "מיקרוגל רגיל"],
      ]),
    ],
    brandGroups: [
      {
        title: "תנורים לפי מותג",
        brands: brandList(
          "Bosch", "Siemens", "Asko", "AEG", "Gorenje", "Sauter", "Smeg", "Delonghi", "Electrolux",
          "Scholtès", "Miele", "Gaggenau", "ILVE", "Bertazzoni",
        ),
      },
      {
        title: "כיריים לפי מותג",
        brands: brandList(
          "AEG", "Asko", "Bertazzoni", "Blackpunt", "Blomberg", "Bompani", "Bosch", "Brandt", "Candy",
          "Delonghi", "Electrolux", "Elica", "Faber", "Franke", "Gaggenau", "Gorenje", "Grundig", "ILVE",
          "Kupper", "Le Imperial", "Lofra", "Midea", "Miele", "PITT cooking", "Samsung", "Sauter",
          "Siemens", "Smeg", "Sol", "Zanussi", "Bora", "Foster", "NOVY", "Scholtès", "V-ZUG",
        ),
      },
      {
        title: "מיקרוגלים לפי מותג",
        brands: brandList("Samsung", "Sharp", "LG", "Sauter", "Bosch", "Siemens", "Delonghi", "Miele"),
      },
    ],
  },
  {
    id: "laundry",
    slug: "laundry",
    nameHe: "כביסה וייבוש",
    departmentId: "laundry",
    image: PHOTOS.laundry,
    filterKind: "laundry",
    subcategories: [
      ...subs("מכונות כביסה לפי סוג", [
        ["washers-front", "washers-front", "מכונת כביסה פתח חזית"],
        ["washers-top", "washers-top", "מכונת כביסה פתח עליון"],
        ["washer-dryer-combo", "washer-dryer-combo", "מכונת כביסה משולבת מייבש"],
      ]),
      ...subs("מייבשי כביסה לפי סוג", [
        ["dryers", "dryers", "מייבש כביסה קונדנסור"],
        ["dryer-heat-pump", "dryer-heat-pump", "מייבש כביסה Heat Pump"],
      ]),
    ],
    brandGroups: [
      {
        title: "לפי מותג",
        brands: brandList(
          "Bosch", "Siemens", "Samsung", "AEG", "Asko", "LG", "Delonghi", "Miele", "Zanussi", "Gorenje",
          "Blomberg", "Bauknecht",
        ),
      },
    ],
  },
  {
    id: "dishwashers",
    slug: "dishwashers",
    nameHe: "מדיחי כלים",
    departmentId: "dishwashers",
    image: PHOTOS.dishwasher,
    filterKind: "dishwasher",
    subcategories: subs("מדיחי כלים לפי סוג", [
      ["dw-60", "60cm", "מדיח כלים עומד"],
      ["dw-semi", "semi-integrated", "מדיח כלים חצי אינטגרלי"],
      ["dw-full", "fully-integrated", "מדיח כלים אינטגרלי"],
      ["dw-countertop", "countertop", "מדיח כלים על השיש"],
      ["dw-drawer", "dw-drawer", "מדיח כלים מגירה"],
    ]),
    brandGroups: [
      {
        title: "לפי מותג",
        brands: brandList(
          "Bosch", "Siemens", "AEG", "Delonghi", "Miele", "Zanussi", "Gorenje", "Blomberg", "Bauknecht",
        ),
      },
    ],
  },
  {
    id: "multimedia",
    slug: "multimedia",
    nameHe: "טלוויזיות",
    departmentId: "multimedia",
    image: PHOTOS.multimedia,
    filterKind: "multimedia",
    subcategories: subs(
      "טלוויזיות לפי גודל",
      TV_SIZES.map((size) => [`tv-${size}`, `tv-${size}`, `טלוויזיה ${size} אינץ'`] as [string, string, string]),
    ),
    brandGroups: [
      { title: "לפי מותג", brands: brandList("Samsung", "LG", "Sony", "TCL", "Philips") },
    ],
  },
  {
    id: "home-kitchen",
    slug: "home-kitchen",
    nameHe: "מוצרים לבית ולמטבח",
    departmentId: "home-kitchen",
    image: PHOTOS.kitchenBright,
    filterKind: "generic",
    subcategories: [
      ...subs("מערכת מים חמים וקרים", [
        ["hk-water-systems", "water-systems", "מערכות מים קרים וחמים"],
        ["hk-under-sink-heater", "under-sink-heater", "מערכת חימום מים תת-כיורית"],
      ], true),
      ...subs("שואבי אבק", [
        ["hk-vac-handheld", "vac-handheld", "שואב אבק ידני"],
        ["hk-vac-cordless", "vac-cordless", "שואב אבק אלחוטי"],
        ["hk-vac-wet", "vac-wet", "שואב אבק ושוטף רצפות"],
        ["hk-vac-robot", "vac-robot", "שואבים רובוטיים"],
      ]),
      ...subs("מכונות קפה", [
        ["hk-coffee-manual", "coffee-manual", "מכונת קפה ידנית"],
        ["hk-coffee-auto", "coffee-auto", "מכונת קפה אוטומטית"],
        ["hk-coffee-integrated", "coffee-integrated", "מכונת קפה אינטגרלית"],
      ]),
      ...subs("מזגנים וחימום הבית", [["hk-climate", "climate", "מזגנים וחימום הבית"]]),
      ...subs("מוצרים קטנים לבית ולמטבח", [
        ["hk-disposers", "disposers", "טוחני אשפה"],
        ["hk-mixers", "mixers", "מיקסרים"],
        ["hk-food-processors", "food-processors", "מעבדי מזון"],
        ["hk-irons", "irons", "מגהצים"],
        ["hk-blenders", "blenders", "בלנדרים"],
        ["hk-sandwich-press", "sandwich-press", "טוסטר לחיצה"],
        ["hk-toasters", "toasters", "מצנמים"],
        ["hk-kettles", "kettles", "קומקומים"],
        ["hk-juicers", "juicers", "מסחטות מיץ"],
      ]),
    ],
  },
];

export function getCategoryBySlug(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getSubcategory(categorySlug: string, subSlug: string) {
  const category = getCategoryBySlug(categorySlug);
  return category?.subcategories.find((s) => s.slug === subSlug);
}
