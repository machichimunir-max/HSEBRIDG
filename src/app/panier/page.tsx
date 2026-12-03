"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { useI18n } from "@/lib/i18n/I18nContext";

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    slug: string;
    titleFr: string;
    titleAr: string;
    images: string[];
    priceIndividual: number | null;
    price: number | null;
    salesMode: "CART" | "QUOTE" | "BOTH";
  };
}

export default function CartPage() {
  const { locale } = useI18n();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [buyerType, setBuyerType] = useState<"INDIVIDUAL" | "COMPANY">("INDIVIDUAL");
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteSuccess, setQuoteSuccess] = useState(false);

  const load = async () => {
    setLoading(true);
    const response = await fetch("/api/cart");
    if (response.ok) {
      const data = await response.json();
      setItems(data.items);
      setBuyerType(data.buyerType === "COMPANY" ? "COMPANY" : "INDIVIDUAL");
    }
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const updateQuantity = async (itemId: string, quantity: number) => {
    // Optimistic update - no page reload
    setItems((current) =>
      current.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );

    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    // No load() - server will confirm on next interaction
  };

  const removeItem = async (itemId: string) => {
    const response = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, { method: "DELETE" });
    if (response.ok) await load();
  };

  const setBuyerMode = async (mode: "INDIVIDUAL" | "COMPANY") => {
    setBuyerType(mode);
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ buyerType: mode }),
    });
  };

  const submitCompanyQuote = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuoteSubmitting(true);
    setQuoteSuccess(false);
    const form = new FormData(event.currentTarget);
    const quoteItems = items
      .filter((item) => item.product.salesMode !== "CART")
      .map((item) => ({ productId: item.product.id, quantity: item.quantity }));
    const response = await fetch("/api/boutique/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.get("contactName"),
        company: form.get("companyName"),
        phone: form.get("phone"),
        email: form.get("email"),
        city: form.get("city"),
        deliveryNeeds: form.get("deliveryNeeds"),
        ice: form.get("ice"),
        message: form.get("message"),
        category: "Boutique / Entreprise",
        items: quoteItems,
        website: form.get("website"),
      }),
    });
    if (response.ok) {
      setQuoteSuccess(true);
      event.currentTarget.reset();
    }
    setQuoteSubmitting(false);
  };

  const subtotal = items.reduce((sum, item) =>
    sum + Number(item.product.priceIndividual ?? item.product.price ?? 0) * item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-6 py-12" data-testid="cart-page">
        <h1 className="text-3xl font-extrabold text-[#073022]">
          {locale === "ar" ? "سلة التسوق" : "Mon panier"}
        </h1>
        {loading ? (
          <p className="mt-8 text-slate-500">{locale === "ar" ? "جارٍ التحميل..." : "Chargement..."}</p>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-slate-600">{locale === "ar" ? "السلة فارغة" : "Votre panier est vide"}</p>
            <Link href="/boutique" className="mt-5 inline-block rounded-full bg-[#073022] px-5 py-3 text-sm font-bold text-white">
              {locale === "ar" ? "تصفح المتجر" : "Voir la boutique"}
            </Link>
          </div>
        ) : (
          <>
          <div className="mt-8 flex rounded-xl border border-slate-200 bg-white p-1" data-testid="buyer-type-switch">
            <button
              type="button"
              onClick={() => void setBuyerMode("INDIVIDUAL")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-bold ${buyerType === "INDIVIDUAL" ? "bg-[#073022] text-white" : "text-slate-600"}`}
              data-testid="buyer-individual"
            >
              {locale === "ar" ? "فرد" : "Particulier"}
            </button>
            <button
              type="button"
              onClick={() => void setBuyerMode("COMPANY")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-bold ${buyerType === "COMPANY" ? "bg-[#073022] text-white" : "text-slate-600"}`}
              data-testid="buyer-company"
            >
              {locale === "ar" ? "شركة" : "Entreprise"}
            </button>
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              {items.map((item) => {
                const title = locale === "ar" ? item.product.titleAr : item.product.titleFr;
                const price = Number(item.product.priceIndividual ?? item.product.price ?? 0);
                const hasPrice = price > 0;
                return (
                  <article key={item.id} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4" data-testid={`cart-item-${item.id}`}>
                    {item.product.images[0] && <img src={item.product.images[0]} alt="" className="h-24 w-24 rounded-xl object-cover" />}
                    <div className="flex flex-1 flex-col justify-between">
                      <Link href={`/boutique/produit/${item.product.slug}`} className="font-bold text-[#073022]">{title}</Link>
                      <p className="text-sm text-slate-500">
                        {hasPrice ? `${price.toLocaleString()} MAD` : (locale === "ar" ? "عند الطلب" : "Sur devis")}
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(event) => void updateQuantity(item.id, Number(event.target.value))}
                          className="input-public w-20"
                          data-testid={`cart-quantity-${item.id}`}
                        />
                        <button onClick={() => void removeItem(item.id)} className="text-sm text-rose-600" data-testid={`cart-remove-${item.id}`}>
                          {locale === "ar" ? "حذف" : "Supprimer"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">{locale === "ar" ? "المجموع" : "Sous-total"}</p>
              <p className="mt-2 text-2xl font-extrabold text-[#073022]" data-testid="cart-subtotal">{subtotal.toLocaleString()} MAD</p>
              {buyerType === "INDIVIDUAL" ? (
                <Link href="/commande" className="mt-5 block rounded-full bg-[#FDCD1A] px-5 py-3 text-center text-sm font-bold text-[#0A0A0A]" data-testid="cart-checkout">
                  {locale === "ar" ? "إتمام الطلب" : "Passer la commande"}
                </Link>
              ) : (
                <p className="mt-5 text-xs text-slate-500">
                  {locale === "ar" ? "سلة الشركات تطلب عرض أسعار ولا تتم مباشرة." : "La sélection Entreprise crée une demande de devis."}
                </p>
              )}
            </aside>
          </div>
          {buyerType === "COMPANY" && (
            <form onSubmit={submitCompanyQuote} className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2" data-testid="company-quote-cart-form">
              <input name="website" autoComplete="off" tabIndex={-1} className="hidden" aria-hidden="true" />
              <input name="companyName" required placeholder={locale === "ar" ? "اسم الشركة" : "Nom de l'entreprise"} className="input-public" data-testid="quote-company-name" />
              <input name="ice" placeholder="ICE" className="input-public" data-testid="quote-ice" />
              <input name="contactName" required placeholder={locale === "ar" ? "جهة الاتصال" : "Nom du contact"} className="input-public" data-testid="quote-contact-name" />
              <input name="phone" required placeholder={locale === "ar" ? "الهاتف" : "Téléphone"} className="input-public" data-testid="quote-phone" />
              <input name="email" type="email" required placeholder={locale === "ar" ? "البريد الإلكتروني" : "Email"} className="input-public" data-testid="quote-email" />
              <input name="city" required placeholder={locale === "ar" ? "المدينة" : "Ville"} className="input-public" data-testid="quote-city" />
              <textarea name="deliveryNeeds" rows={3} placeholder={locale === "ar" ? "احتياجات التسليم" : "Besoins de livraison"} className="input-public sm:col-span-2" data-testid="quote-delivery-needs" />
              <textarea name="message" rows={3} placeholder={locale === "ar" ? "الرسالة" : "Message"} className="input-public sm:col-span-2" data-testid="quote-message" />
              {quoteSuccess && <p className="text-emerald-700 sm:col-span-2" data-testid="quote-cart-success">{locale === "ar" ? "تم إرسال طلب عرض السعر" : "Demande de devis envoyée"}</p>}
              <button type="submit" disabled={quoteSubmitting} className="rounded-full bg-[#FDCD1A] px-5 py-3 text-sm font-bold text-[#0A0A0A] sm:col-span-2" data-testid="quote-cart-submit">
                {quoteSubmitting ? (locale === "ar" ? "جارٍ الإرسال..." : "Envoi...") : (locale === "ar" ? "طلب عرض سعر" : "Demander un devis")}
              </button>
            </form>
          )}
          </>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
