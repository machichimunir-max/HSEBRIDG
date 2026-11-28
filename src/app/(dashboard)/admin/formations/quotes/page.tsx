"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/I18nContext";

type QuoteStatus = "NEW" | "CONTACTED" | "QUOTED" | "WON" | "LOST";

interface TrainingQuote {
  id: string;
  companyName: string;
  ice: string | null;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  participants: number;
  preferredFormat: "ON_SITE" | "AT_CENTER" | "ONLINE";
  preferredDates: string | null;
  message: string | null;
  status: QuoteStatus;
  adminNotes: string | null;
  createdAt: string;
  course: { id: string; title: string; slug: string } | null;
}

const statusLabels: Record<QuoteStatus, { fr: string; ar: string }> = {
  NEW: { fr: "Nouveau", ar: "جديد" },
  CONTACTED: { fr: "Contacté", ar: "تم الاتصال" },
  QUOTED: { fr: "Devis envoyé", ar: "تم إرسال العرض" },
  WON: { fr: "Gagné", ar: "فاز" },
  LOST: { fr: "Perdu", ar: "خسر" },
};

export default function TrainingQuotesPage() {
  const { locale } = useI18n();
  const [quotes, setQuotes] = useState<TrainingQuote[]>([]);
  const [status, setStatus] = useState<QuoteStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    const params = new URLSearchParams();
    if (status !== "ALL") params.set("status", status);
    if (search.trim()) params.set("search", search.trim());
    const response = await fetch(`/api/training-quotes?${params.toString()}`);
    if (!response.ok) {
      setError(locale === "ar" ? "تعذر تحميل الطلبات" : "Impossible de charger les demandes");
      return;
    }
    setQuotes(await response.json());
  };

  useEffect(() => {
    void load();
  }, [status]);

  const updateQuote = async (id: string, patch: { status?: QuoteStatus; adminNotes?: string }) => {
    setQuotes((current) => current.map((quote) => (
      quote.id === id ? { ...quote, ...patch } : quote
    )));
    const response = await fetch(`/api/training-quotes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!response.ok) {
      setError(locale === "ar" ? "تعذر تحديث الطلب" : "Impossible de mettre à jour la demande");
      return;
    }
    await load();
  };

  return (
    <div className="mx-auto max-w-7xl" data-testid="training-quotes-page">
      <h1 className="text-3xl font-bold text-white">
        {locale === "ar" ? "طلبات عروض تكوينات الشركات" : "Demandes de devis formation"}
      </h1>
      {error && <p className="mt-4 text-rose-300" data-testid="training-quotes-error">{error}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={locale === "ar" ? "بحث" : "Rechercher"}
          className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-white"
          data-testid="training-quotes-search"
        />
        <button onClick={() => void load()} className="rounded-lg border border-slate-700 px-4 py-2 text-slate-200" data-testid="training-quotes-search-button">
          {locale === "ar" ? "بحث" : "Rechercher"}
        </button>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as QuoteStatus | "ALL")}
          className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-white"
          data-testid="training-quotes-status-filter"
        >
          <option value="ALL">{locale === "ar" ? "الكل" : "Tous"}</option>
          {(Object.keys(statusLabels) as QuoteStatus[]).map((item) => (
            <option key={item} value={item}>{locale === "ar" ? statusLabels[item].ar : statusLabels[item].fr}</option>
          ))}
        </select>
      </div>

      <div className="mt-6 space-y-4" data-testid="training-quotes-list">
        {quotes.map((quote) => (
          <article key={quote.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5" data-testid={`training-quote-${quote.id}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">{quote.companyName}</h2>
                <p className="mt-1 text-sm text-slate-300">{quote.contactName} · {quote.email} · {quote.phone}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {quote.city} · {quote.participants} {locale === "ar" ? "مشارك" : "participants"} · {quote.preferredFormat}
                  {quote.course ? ` · ${quote.course.title}` : ""}
                </p>
                {quote.preferredDates && <p className="mt-2 text-sm text-slate-400">{quote.preferredDates}</p>}
                {quote.message && <p className="mt-2 text-sm text-slate-300">{quote.message}</p>}
              </div>
              <select
                value={quote.status}
                onChange={(event) => void updateQuote(quote.id, { status: event.target.value as QuoteStatus })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                data-testid={`training-quote-status-${quote.id}`}
              >
                {(Object.keys(statusLabels) as QuoteStatus[]).map((item) => (
                  <option key={item} value={item}>{locale === "ar" ? statusLabels[item].ar : statusLabels[item].fr}</option>
                ))}
              </select>
            </div>
            <textarea
              defaultValue={quote.adminNotes || ""}
              onBlur={(event) => void updateQuote(quote.id, { adminNotes: event.target.value })}
              rows={2}
              className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
              placeholder={locale === "ar" ? "ملاحظات الإدارة" : "Notes administratives"}
              data-testid={`training-quote-notes-${quote.id}`}
            />
          </article>
        ))}
        {quotes.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400">
            {locale === "ar" ? "لا توجد طلبات" : "Aucune demande"}
          </p>
        )}
      </div>
    </div>
  );
}
