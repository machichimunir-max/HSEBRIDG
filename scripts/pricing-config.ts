/**
 * Pricing and Inventory Configuration for Boutique EPI/EPC
 * Stratégie de tarification par catégorie avec règles intelligentes
 */

export interface PricingRule {
  category: string;
  basePrice: number;
  markup: number; // 1.5 = 50% markup
  minPrice: number;
  maxPrice: number;
  stock: number;
  salesMode: 'CART' | 'QUOTE' | 'BOTH';
  minQuoteQty?: number;
}

export interface ProductPricingConfig {
  titleFr: string;
  price?: number;
  stock?: number;
  salesMode: 'CART' | 'QUOTE' | 'BOTH';
  minQuoteQty?: number;
}

// Stratégie de tarification par catégorie
export const PRICING_STRATEGY: Record<string, PricingRule> = {
  'chaussures-securite': {
    category: 'Chaussures de Sécurité',
    basePrice: 65,
    markup: 1.4, // 40% markup
    minPrice: 45,
    maxPrice: 150,
    stock: 50,
    salesMode: 'BOTH',
    minQuoteQty: 10,
  },
  'protection-oculaire': {
    category: 'Protection Oculaire',
    basePrice: 12,
    markup: 1.5, // 50% markup
    minPrice: 8,
    maxPrice: 45,
    stock: 150,
    salesMode: 'BOTH',
    minQuoteQty: 25,
  },
  'protection-tete': {
    category: 'Protection de la Tête',
    basePrice: 18,
    markup: 1.45,
    minPrice: 12,
    maxPrice: 60,
    stock: 100,
    salesMode: 'BOTH',
    minQuoteQty: 15,
  },
  'protection-auditive': {
    category: 'Protection Auditive',
    basePrice: 15,
    markup: 1.5,
    minPrice: 10,
    maxPrice: 50,
    stock: 200,
    salesMode: 'BOTH',
    minQuoteQty: 20,
  },
  'protection-respiratoire': {
    category: 'Protection Respiratoire',
    basePrice: 3,
    markup: 1.6, // 60% markup (consumables have higher margin)
    minPrice: 1.5,
    maxPrice: 25,
    stock: 500,
    salesMode: 'BOTH',
    minQuoteQty: 100,
  },
  'vetements-protection': {
    category: 'Vêtements de Protection',
    basePrice: 15,
    markup: 1.5,
    minPrice: 8,
    maxPrice: 80,
    stock: 100,
    salesMode: 'BOTH',
    minQuoteQty: 10,
  },
  'protection-mains': {
    category: 'Protection des Mains',
    basePrice: 2.5,
    markup: 1.6,
    minPrice: 1.2,
    maxPrice: 20,
    stock: 300,
    salesMode: 'BOTH',
    minQuoteQty: 50,
  },
  'antichute-hauteur': {
    category: 'Antichute et Travail en Hauteur',
    basePrice: 85,
    markup: 1.35, // 35% markup (expensive items, lower margin)
    minPrice: 60,
    maxPrice: 500,
    stock: 30,
    salesMode: 'QUOTE',
    minQuoteQty: 5,
  },
  'douches-lave-yeux': {
    category: 'Douches et Lave-yeux',
    basePrice: 450,
    markup: 1.3,
    minPrice: 350,
    maxPrice: 1200,
    stock: 10,
    salesMode: 'QUOTE',
    minQuoteQty: 1,
  },
  'detection-controle': {
    category: 'Détection et Contrôle',
    basePrice: 180,
    markup: 1.35,
    minPrice: 120,
    maxPrice: 600,
    stock: 20,
    salesMode: 'QUOTE',
    minQuoteQty: 2,
  },
  'equipement-sauvetage': {
    category: 'Équipement de Sauvetage',
    basePrice: 95,
    markup: 1.4,
    minPrice: 60,
    maxPrice: 400,
    stock: 25,
    salesMode: 'QUOTE',
    minQuoteQty: 5,
  },
  'signalisation-balisage': {
    category: 'Signalisation et Balisage',
    basePrice: 8,
    markup: 1.5,
    minPrice: 4,
    maxPrice: 30,
    stock: 300,
    salesMode: 'BOTH',
    minQuoteQty: 50,
  },
};

// Mots-clés pour détecter les articles à usage unique (consommables)
export const CONSUMABLE_KEYWORDS = [
  'masque', 'bouchon', 'filtre', 'cartouche', 'jetable',
  'charlotte', 'manchette', 'gant', 'boîte de', 'boîte de',
  'paire de', 'pièce', 'recharge', 'disposable', 'usage unique',
  'fpp', 'oxy', 'distributeur', 'conic'
];

// Mots-clés pour détecter les articles premium/haute valeur
export const PREMIUM_KEYWORDS = [
  'antichute', 'harnais', 'longe', 'treuil', 'câble',
  'ari', 'appareil', 'détecteur', 'multigaz', 'respiratoire complet',
  'combinaison tyvek', 'aluminisé', 'aramide', 'kevlar',
  'douche', 'lave-yeux', 'station'
];

/**
 * Calculer le prix basé sur la catégorie et les caractéristiques du produit
 */
export function calculatePrice(
  categorySlug: string,
  productName: string,
  productDesc?: string
): { price: number; priceIndividual: number; stock: number; salesMode: 'CART' | 'QUOTE' | 'BOTH' } {
  const rule = PRICING_STRATEGY[categorySlug] || PRICING_STRATEGY['equipement-sauvetage'];

  const combined = `${productName} ${productDesc || ''}`.toLowerCase();

  // Détecter si c'est un consommable
  const isConsumable = CONSUMABLE_KEYWORDS.some(kw => combined.includes(kw));

  // Détecter si c'est un article premium
  const isPremium = PREMIUM_KEYWORDS.some(kw => combined.includes(kw));

  // Ajuster le markup basé sur les caractéristiques
  let adjustedMarkup = rule.markup;
  if (isConsumable) {
    adjustedMarkup *= 1.1; // +10% pour les consommables
  }
  if (isPremium) {
    adjustedMarkup *= 0.95; // -5% pour les articles premium (coûtent plus cher)
  }

  // Calculer le prix de vente
  let price = Math.round(rule.basePrice * adjustedMarkup * 100) / 100;

  // Appliquer les limites min/max
  price = Math.max(rule.minPrice, Math.min(price, rule.maxPrice));

  // Ajouter de la variabilité (+/- 15%) pour plus de réalisme
  const variation = 0.85 + Math.random() * 0.3;
  price = Math.round(price * variation * 100) / 100;

  // Stock: réduire pour les articles premium/chers
  let stock = rule.stock;
  if (isPremium) {
    stock = Math.max(5, Math.floor(stock * 0.3));
  }
  if (isConsumable) {
    stock = Math.floor(stock * 1.5);
  }

  // Déterminer le mode de vente
  let salesMode = rule.salesMode;
  if (isPremium && price > 200) {
    salesMode = 'QUOTE';
  }

  return {
    price,
    priceIndividual: price,
    stock,
    salesMode,
  };
}

/**
 * Obtenir la catégorie basée sur le slug du produit
 */
export function getCategoryFromSlug(slug: string): string {
  for (const [categorySlug] of Object.entries(PRICING_STRATEGY)) {
    if (slug.includes(categorySlug)) {
      return categorySlug;
    }
  }
  return 'equipement-sauvetage'; // Fallback
}

/**
 * Générer une configuration de pricing pour un produit
 */
export function generateProductPricingConfig(
  slug: string,
  titleFr: string,
  descriptionFr?: string
): ProductPricingConfig {
  const categorySlug = slug.split('-').slice(0, -1).join('-');
  const pricing = calculatePrice(categorySlug, titleFr, descriptionFr);

  return {
    titleFr,
    ...pricing,
  };
}

// Statistiques de tarification
export function getPricingStats() {
  return {
    categories: Object.keys(PRICING_STRATEGY).length,
    totalStrategies: Object.values(PRICING_STRATEGY).length,
    consumableKeywords: CONSUMABLE_KEYWORDS.length,
    premiumKeywords: PREMIUM_KEYWORDS.length,
  };
}

export default {
  PRICING_STRATEGY,
  CONSUMABLE_KEYWORDS,
  PREMIUM_KEYWORDS,
  calculatePrice,
  getCategoryFromSlug,
  generateProductPricingConfig,
  getPricingStats,
};
