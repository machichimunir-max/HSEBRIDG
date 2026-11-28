"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/I18nContext";

interface HomepageSection {
  id: string;
  slug: string;
  titleFr: string;
  titleAr: string;
  titleEn: string;
  href: string;
  audience: "INDIVIDUAL" | "COMPANY" | "BOTH";
  sortOrder: number;
  isPublished: boolean;
}

export default function HomepageBuilderPage() {
  const { t, locale } = useI18n();
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const response = await fetch("/api/admin/homepage/sections");
    if (!response.ok) {
      setError(locale === "ar" ? "تعذر تحميل الأقسام" : "Impossible de charger les sections");
      return;
    }
    setSections(await response.json());
  };

  useEffect(() => { void load(); }, []);

  const save = async (section: HomepageSection) => {
    setSaving(section.id);
    setError("");
    const response = await fetch("/api/admin/homepage/sections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(section),
    });
    setSaving("");
    if (!response.ok) {
      setError(locale === "ar" ? "تعذر الحفظ" : "Impossible d’enregistrer");
    } else {
      await load();
    }
  };

  return (
    <div className="mx-auto max-w-5xl" data-testid="homepage-builder-page">
      <h1 className="text-3xl font-bold text-white">{t.homepageBuilder.title}</h1>
      {error && <p className="mt-4 text-rose-300" data-testid="homepage-builder-error">{error}</p>}
      <div className="mt-6 space-y-4" data-testid="homepage-builder-list">
        {sections.map((section) => (
          <article key={section.id} className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:grid-cols-[1fr_2fr_1fr_auto]" data-testid={`homepage-section-${section.slug}`}>
            <div>
              <p className="text-xs text-slate-500">{section.audience}</p>
              <p className="mt-1 font-bold text-white">{locale === "ar" ? section.titleAr : section.titleFr}</p>
            </div>
            <input
              value={section.href}
              onChange={(event) => setSections((current) => current.map((item) => item.id === section.id ? { ...item, href: event.target.value } : item))}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              data-testid={`homepage-section-href-${section.slug}`}
            />
            <input
              type="number"
              value={section.sortOrder}
              onChange={(event) => setSections((current) => current.map((item) => item.id === section.id ? { ...item, sortOrder: Number(event.target.value) } : item))}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              data-testid={`homepage-section-order-${section.slug}`}
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSections((current) => current.map((item) => item.id === section.id ? { ...item, isPublished: !item.isPublished } : item))}
                className={`rounded-lg px-3 py-2 text-sm font-bold ${section.isPublished ? "bg-emerald-500/15 text-emerald-300" : "bg-slate-800 text-slate-400"}`}
                data-testid={`homepage-section-publish-${section.slug}`}
              >
                {section.isPublished ? t.homepageBuilder.published : t.homepageBuilder.draft}
              </button>
              <button
                onClick={() => void save(section)}
                disabled={saving === section.id}
                className="rounded-lg bg-[#FDCD1A] px-3 py-2 text-sm font-bold text-[#0A0A0A] disabled:opacity-50"
                data-testid={`homepage-section-save-${section.slug}`}
              >
                {saving === section.id ? t.homepageBuilder.saving : t.homepageBuilder.save}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
