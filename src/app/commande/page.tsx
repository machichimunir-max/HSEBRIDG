"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { useI18n } from "@/lib/i18n/I18nContext";

export default function CheckoutPage() {
  const { locale } = useI18n();
  const router = useRouter();
  const [methods, setMethods] = useState<Array<{ code: string; nameFr: string; nameAr: string }>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/orders").then((response) => response.json()).then((data) => setMethods(data.methods || []));
  }, []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        phone: form.get("phone"),
        email: form.get("email"),
        city: form.get("city"),
        address: form.get("address"),
        paymentMethod: form.get("paymentMethod"),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Checkout failed");
      setSubmitting(false);
      return;
    }
    router.push(`/commande/${data.publicToken}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-6 py-12" data-testid="checkout-page">
        <h1 className="text-3xl font-extrabold text-[#073022]">
          {locale === "ar" ? "إتمام الطلب" : "Finaliser la commande"}
        </h1>
        <form onSubmit={submit} className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2" data-testid="checkout-form">
          <input name="name" required placeholder={locale === "ar" ? "الاسم الكامل" : "Nom complet"} className="rounded-lg border border-slate-300 p-3" data-testid="checkout-name" />
          <input name="phone" required placeholder={locale === "ar" ? "الهاتف" : "Téléphone"} className="rounded-lg border border-slate-300 p-3" data-testid="checkout-phone" />
          <input name="email" type="email" placeholder={locale === "ar" ? "البريد الإلكتروني" : "Email"} className="rounded-lg border border-slate-300 p-3" data-testid="checkout-email" />
          <input name="city" required placeholder={locale === "ar" ? "المدينة" : "Ville"} className="rounded-lg border border-slate-300 p-3" data-testid="checkout-city" />
          <textarea name="address" required rows={3} placeholder={locale === "ar" ? "العنوان" : "Adresse"} className="rounded-lg border border-slate-300 p-3 sm:col-span-2" data-testid="checkout-address" />
          <select name="paymentMethod" required className="rounded-lg border border-slate-300 p-3 sm:col-span-2" data-testid="checkout-payment">
            <option value="">—</option>
            {methods.map((method) => (
              <option key={method.code} value={method.code}>{locale === "ar" ? method.nameAr : method.nameFr}</option>
            ))}
          </select>
          {error && <p className="text-sm text-rose-600 sm:col-span-2" data-testid="checkout-error">{error}</p>}
          <button type="submit" disabled={submitting} className="rounded-full bg-[#FDCD1A] px-5 py-3 text-sm font-bold text-[#0A0A0A] sm:col-span-2" data-testid="checkout-submit">
            {submitting ? (locale === "ar" ? "جارٍ التأكيد..." : "Confirmation...") : (locale === "ar" ? "تأكيد الطلب" : "Confirmer la commande")}
          </button>
        </form>
      </main>
      <PublicFooter />
    </div>
  );
}
