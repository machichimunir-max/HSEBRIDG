"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/I18nContext";
import { useSettings } from "@/components/public/SettingsProvider";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { SafetyShieldIcon } from "@/components/icons/HseIcons";

interface CatalogItem {
  id: string;
  type: "product" | "page";
  name: string;
  page: number;
  category: string;
  subcategory: string;
  image: string;
  reference?: string[];
  characteristics?: string[];
  products?: Array<{
    name: string;
    reference: string[];
    characteristics: string[];
  }>;
}

interface CataloguePageClientProps {
  items: CatalogItem[];
}

export function CataloguePageClient({ items }: CataloguePageClientProps) {
  const { t, locale, isRtl } = useI18n();
  const { settings } = useSettings();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tous");

  const categories = useMemo(() => {
    const cats = new Set<string>();
    items.forEach((item) => {
      if (item.category) cats.add(item.category);
    });
    return ["Tous", ...Array.from(cats)];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "Tous" || item.category === selectedCategory;
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.subcategory?.toLowerCase().includes(query) ||
        item.reference?.some((r) => r.toLowerCase().includes(query)) ||
        item.characteristics?.some((c) => c.toLowerCase().includes(query)) ||
        item.products?.some(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.reference?.some((r) => r.toLowerCase().includes(query))
        );
      return matchesCategory && matchesSearch;
    });
  }, [items, selectedCategory, searchQuery]);

  const whatsappNumber = settings?.whatsappNumber || "212708787488";

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A0A0A] flex flex-col justify-between">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-[#073022] text-white py-16 px-6">
          <div className="absolute inset-0 z-0 opacity-15">
            <Image
              src="/brand/cover-banner.jpg"
              alt="Catalogue EPI &amp; EPC"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#073022] via-[#073022]/90 to-[#073022]/60 z-0" />

          <div className="relative z-10 mx-auto max-w-7xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FDCD1A]/40 bg-[#FDCD1A]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FDCD1A]">
              <SafetyShieldIcon className="w-4 h-4 text-[#FDCD1A]" />
              {locale === "ar" ? "كتالوج معدات الوقاية" : "Catalogue Officiel EPI &amp; EPC"}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-5xl uppercase text-white">
              {locale === "ar" ? "دليل معدات الحماية الفردية والجماعية" : "Catalogue Général EPI &amp; EPC"}
            </h1>

            <p className="mt-3 text-lg font-bold text-[#FDCD1A] max-w-3xl uppercase">
              {locale === "ar" ? "تجهیزات معتمدة لسلامة الأفراد والمنشآت الصناعية" : "Équipements de Protection Individuelle et Collective Certifiés"}
            </p>

            <p className="mt-4 text-base text-slate-200 max-w-2xl leading-relaxed">
              {locale === "ar"
                ? "تصفح الكتالوج الكامل لمعدات السلامة، تواصل معنا مباشرة لطلب عروض الأسعار والكميات."
                : "Consultez notre catalogue complet d'équipements de sécurité professionnelle. Commandez ou demandez votre devis personnalisé en un clic."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <WhatsAppButton
                text={locale === "ar" ? "طلب عرض سعر عام عبر واتساب" : "Devis Général WhatsApp"}
                message="Bonjour HSE BRIDGE, je souhaite recevoir une cotation globale pour des équipements du catalogue."
              />
            </div>
          </div>
        </section>

        {/* Search & Filter Bar */}
        <section className="sticky top-16 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 py-4 px-6 shadow-xs">
          <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <svg
                className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={locale === "ar" ? "البحث عن منتج، مرجع، مواصفات..." : "Rechercher un produit, référence, mots-clés..."}
                className="w-full rounded-full border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#073022] focus:ring-1 focus:ring-[#073022] outline-none bg-slate-50"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? "bg-[#073022] text-[#FDCD1A] shadow-md"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="py-12 px-6 max-w-7xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {filteredItems.length} {locale === "ar" ? "منتج أو صفحة متطابقة" : "produit(s) ou page(s) trouvé(s)"}
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const imageUrl = `/${item.image}`;
              const title = item.name;
              const refText = item.reference ? item.reference.join(" • ") : "";
              const descText = item.characteristics ? item.characteristics.join(" ") : "";

              const whatsappMsg = `Bonjour HSE BRIDGE, je souhaite demander un devis pour le produit : ${title} (Réf: ${refText || "N/C"}, Page: ${item.page}).`;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
                  data-testid={`catalog-item-${item.id}`}
                >
                  {/* Image Container */}
                  <div className="relative h-64 w-full overflow-hidden bg-slate-100">
                    <img
                      src={imageUrl}
                      alt={title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        // Fallback image if not found
                        (e.target as HTMLImageElement).src = "/brand/cover-banner.jpg";
                      }}
                    />
                    <div className="absolute top-3 left-3 bg-[#073022] text-[#FDCD1A] text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      P. {item.page}
                    </div>
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs text-[#073022] text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                      {item.category}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full w-fit mb-2">
                      {item.subcategory || item.category}
                    </span>

                    <h3 className="text-xl font-extrabold text-[#0A0A0A] group-hover:text-[#073022] transition-colors">
                      {title}
                    </h3>

                    {item.reference && item.reference.length > 0 && (
                      <p className="mt-2 text-xs font-bold text-slate-700 bg-slate-100 p-2 rounded-xl">
                        <span className="text-[#073022]">Réf. / Couleurs :</span> {refText}
                      </p>
                    )}

                    {item.type === "product" && descText && (
                      <p className="mt-3 text-xs text-slate-600 leading-relaxed line-clamp-4 flex-1">
                        {descText}
                      </p>
                    )}

                    {item.type === "page" && item.products && (
                      <div className="mt-3 space-y-2 flex-1">
                        <p className="text-xs font-bold text-[#073022]">Produits de la page :</p>
                        <ul className="space-y-1.5">
                          {item.products.map((subProd, idx) => (
                            <li key={idx} className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100">
                              <span className="font-bold text-[#0A0A0A]">{subProd.name}</span>
                              {subProd.reference && (
                                <span className="block text-[10px] text-slate-500">
                                  {subProd.reference.join(" ")}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Footer Actions */}
                  <div className="p-6 pt-0 flex flex-col gap-2.5">
                    <a
                      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full rounded-full bg-[#073022] py-3 text-center text-xs font-bold text-white hover:bg-[#0a4030] transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                      <svg className="w-4 h-4 text-[#FDCD1A]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                      </svg>
                      <span>{locale === "ar" ? "اطلب عرض سعر عبر واتساب" : "Demander un devis WhatsApp"}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-20">
              <p className="text-base text-slate-500">
                {locale === "ar" ? "لم يتم العثور على أي منتج يطابق بحثك." : "Aucun produit ne correspond à votre recherche."}
              </p>
            </div>
          )}
        </section>
      </main>

      <WhatsAppButton variant="floating" message="Bonjour HSE BRIDGE, je souhaite un devis pour des équipements du catalogue EPI." />
      <PublicFooter />
    </div>
  );
}
