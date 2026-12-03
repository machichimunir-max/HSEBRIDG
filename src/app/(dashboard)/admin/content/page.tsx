"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/I18nContext";

interface ContentBlock {
  id: string;
  key: string;
  type: string;
  titleFr: string | null;
  titleAr: string | null;
  bodyFr: string | null;
  bodyAr: string | null;
  items: { fr: string[]; ar: string[] } | null;
  metadata: Record<string, string | null> | null;
  isVisible: boolean;
  sortOrder: number;
}

const BLOCK_LABELS: Record<string, { fr: string; ar: string }> = {
  "home-hero": { fr: "Hero (Accueil)", ar: "البطل (الصفحة الرئيسية)" },
  "home-stats": { fr: "Statistiques", ar: "الإحصائيات" },
  "home-pillars-intro": { fr: "Introduction 3 Piliers", ar: "مقدمة 3 أقطاب" },
  "pillar-formation-benefits": { fr: "Avantages Formation", ar: "مزايا التدريب" },
  "pillar-boutique-benefits": { fr: "Avantages Boutique", ar: "مزايا المتجر" },
  "pillar-recrutement-benefits": { fr: "Avantages Recrutement", ar: "مزايا التوظيف" },
  "home-cta-final": { fr: "CTA Final", ar: "الدعوة النهائية" },
};

export default function ContentBlocksPage() {
  const { locale } = useI18n();
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/content/blocks");
      if (!response.ok) throw new Error("Failed to load");
      setBlocks(await response.json());
    } catch {
      setError(locale === "ar" ? "تعذر تحميل المحتوى" : "Impossible de charger le contenu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const updateBlock = async (block: ContentBlock) => {
    setSaving(block.key);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/content/blocks/${block.key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleFr: block.titleFr,
          titleAr: block.titleAr,
          bodyFr: block.bodyFr,
          bodyAr: block.bodyAr,
          items: block.items,
          metadata: block.metadata,
          isVisible: block.isVisible,
          sortOrder: block.sortOrder,
        }),
      });

      if (!response.ok) throw new Error("Failed to save");

      setSuccess(locale === "ar" ? "تم الحفظ بنجاح" : "Enregistré avec succès");
      await load();
    } catch {
      setError(locale === "ar" ? "تعذر الحفظ" : "Impossible d'enregistrer");
    } finally {
      setSaving(null);
    }
  };

  const updateItem = (blockKey: string, lang: "fr" | "ar", index: number, value: string) => {
    setBlocks((current) =>
      current.map((b) => {
        if (b.key !== blockKey) return b;
        const items = b.items ? { ...b.items } : { fr: [], ar: [] };
        items[lang] = [...items[lang]];
        items[lang][index] = value;
        return { ...b, items };
      })
    );
  };

  const addItem = (blockKey: string) => {
    setBlocks((current) =>
      current.map((b) => {
        if (b.key !== blockKey) return b;
        const items = b.items ? { ...b.items } : { fr: [], ar: [] };
        items.fr = [...items.fr, ""];
        items.ar = [...items.ar, ""];
        return { ...b, items };
      })
    );
  };

  const removeItem = (blockKey: string, index: number) => {
    setBlocks((current) =>
      current.map((b) => {
        if (b.key !== blockKey) return b;
        const items = b.items ? { ...b.items } : { fr: [], ar: [] };
        items.fr = items.fr.filter((_, i) => i !== index);
        items.ar = items.ar.filter((_, i) => i !== index);
        return { ...b, items };
      })
    );
  };

  const updateMetadata = (blockKey: string, key: string, value: string) => {
    setBlocks((current) =>
      current.map((b) => {
        if (b.key !== blockKey) return b;
        return { ...b, metadata: { ...b.metadata, [key]: value } };
      })
    );
  };

  const getBlockLabel = (key: string) => {
    const label = BLOCK_LABELS[key];
    return label ? (locale === "ar" ? label.ar : label.fr) : key;
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl">
        <p className="text-slate-400">{locale === "ar" ? "جاري التحميل..." : "Chargement..."}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl" data-testid="content-blocks-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">
            {locale === "ar" ? "محتوى الموقع" : "Contenu du site"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {locale === "ar"
              ? "تحرير النصوص والمحتوى على الموقع العام"
              : "Modifier les textes et le contenu du site public"}
          </p>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-rose-500/15 px-4 py-3 text-rose-300" data-testid="content-error">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-4 rounded-lg bg-emerald-500/15 px-4 py-3 text-emerald-300" data-testid="content-success">
          {success}
        </p>
      )}

      <div className="mt-6 space-y-6">
        {blocks.map((block) => (
          <article
            key={block.key}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
            data-testid={`content-block-${block.key}`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">{getBlockLabel(block.key)}</h2>
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    setBlocks((current) =>
                      current.map((b) =>
                        b.key === block.key ? { ...b, isVisible: !b.isVisible } : b
                      )
                    )
                  }
                  className={`rounded-lg px-3 py-1.5 text-sm font-bold ${
                    block.isVisible
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-slate-800 text-slate-400"
                  }`}
                  data-testid={`block-visibility-${block.key}`}
                >
                  {block.isVisible
                    ? locale === "ar"
                      ? "مرئي"
                      : "Visible"
                    : locale === "ar"
                    ? "مخفي"
                    : "Masqué"}
                </button>
                <button
                  onClick={() => updateBlock(block)}
                  disabled={saving === block.key}
                  className="rounded-lg bg-[#FDCD1A] px-4 py-1.5 text-sm font-bold text-[#0A0A0A] disabled:opacity-50"
                  data-testid={`block-save-${block.key}`}
                >
                  {saving === block.key
                    ? locale === "ar"
                      ? "جاري الحفظ..."
                      : "Enregistrement..."
                    : locale === "ar"
                    ? "حفظ"
                    : "Enregistrer"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {/* French fields */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase text-slate-500">Français</p>
                {block.titleFr !== undefined && (
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {locale === "ar" ? "العنوان" : "Titre"}
                    </label>
                    <input
                      value={block.titleFr || ""}
                      onChange={(e) =>
                        setBlocks((current) =>
                          current.map((b) =>
                            b.key === block.key ? { ...b, titleFr: e.target.value } : b
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      data-testid={`block-titlefr-${block.key}`}
                    />
                  </div>
                )}
                {block.bodyFr !== undefined && (
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {locale === "ar" ? "النص" : "Texte"}
                    </label>
                    <textarea
                      value={block.bodyFr || ""}
                      onChange={(e) =>
                        setBlocks((current) =>
                          current.map((b) =>
                            b.key === block.key ? { ...b, bodyFr: e.target.value } : b
                          )
                        )
                      }
                      rows={3}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      data-testid={`block-bodyfr-${block.key}`}
                    />
                  </div>
                )}
              </div>

              {/* Arabic fields */}
              <div className="space-y-3" dir="rtl">
                <p className="text-xs font-bold uppercase text-slate-500">العربية</p>
                {block.titleAr !== undefined && (
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">العنوان</label>
                    <input
                      value={block.titleAr || ""}
                      onChange={(e) =>
                        setBlocks((current) =>
                          current.map((b) =>
                            b.key === block.key ? { ...b, titleAr: e.target.value } : b
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      data-testid={`block-titlear-${block.key}`}
                    />
                  </div>
                )}
                {block.bodyAr !== undefined && (
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">النص</label>
                    <textarea
                      value={block.bodyAr || ""}
                      onChange={(e) =>
                        setBlocks((current) =>
                          current.map((b) =>
                            b.key === block.key ? { ...b, bodyAr: e.target.value } : b
                          )
                        )
                      }
                      rows={3}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      data-testid={`block-bodyar-${block.key}`}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Items list (benefits) */}
            {block.items && (
              <div className="mt-4">
                <p className="text-xs font-bold uppercase text-slate-500">
                  {locale === "ar" ? "عناصر القائمة" : "Éléments de la liste"}
                </p>
                <div className="mt-2 space-y-2">
                  {block.items.fr.map((item, index) => (
                    <div key={index} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                      <input
                        value={item}
                        onChange={(e) => updateItem(block.key, "fr", index, e.target.value)}
                        placeholder={`Item ${index + 1} (FR)`}
                        className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                        data-testid={`block-item-fr-${block.key}-${index}`}
                      />
                      <input
                        value={block.items!.ar[index] || ""}
                        onChange={(e) => updateItem(block.key, "ar", index, e.target.value)}
                        placeholder={`عنصر ${index + 1}`}
                        className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                        dir="rtl"
                        data-testid={`block-item-ar-${block.key}-${index}`}
                      />
                      <button
                        onClick={() => removeItem(block.key, index)}
                        className="rounded-lg bg-rose-500/15 px-3 py-2 text-sm font-bold text-rose-300 hover:bg-rose-500/25"
                        data-testid={`block-item-remove-${block.key}-${index}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => addItem(block.key)}
                    className="rounded-lg border border-dashed border-slate-600 px-3 py-2 text-sm text-slate-400 hover:border-[#FDCD1A] hover:text-[#FDCD1A]"
                    data-testid={`block-item-add-${block.key}`}
                  >
                    + {locale === "ar" ? "إضافة عنصر" : "Ajouter un élément"}
                  </button>
                </div>
              </div>
            )}

            {/* Metadata fields for specific blocks */}
            {block.key === "home-stats" && block.metadata && (
              <div className="mt-4">
                <p className="text-xs font-bold uppercase text-slate-500">
                  {locale === "ar" ? "إحصائيات التسويق (اختياري)" : "Statistiques marketing (optionnel)"}
                </p>
                <div className="mt-2 grid gap-3 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {locale === "ar" ? "عدد المواهب (مثال: 500+)" : "Nombre de talents (ex: 500+)"}
                    </label>
                    <input
                      value={block.metadata.candidatesCount || ""}
                      onChange={(e) => updateMetadata(block.key, "candidatesCount", e.target.value)}
                      placeholder="500+"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      data-testid={`block-meta-candidates-${block.key}`}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {locale === "ar" ? "معدل الرضا (مثال: 98%)" : "Taux de satisfaction (ex: 98%)"}
                    </label>
                    <input
                      value={block.metadata.satisfactionRate || ""}
                      onChange={(e) => updateMetadata(block.key, "satisfactionRate", e.target.value)}
                      placeholder="98%"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      data-testid={`block-meta-satisfaction-${block.key}`}
                    />
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {locale === "ar"
                    ? "عدد التدريبات والفئات يُحسب تلقائياً من قاعدة البيانات"
                    : "Le nombre de formations et catégories est calculé automatiquement depuis la base de données"}
                </p>
              </div>
            )}

            {block.key === "home-cta-final" && block.metadata && (
              <div className="mt-4">
                <p className="text-xs font-bold uppercase text-slate-500">
                  {locale === "ar" ? "إعدادات الزر" : "Configuration du bouton"}
                </p>
                <div className="mt-2 grid gap-3 md:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {locale === "ar" ? "نص الزر (FR)" : "Texte bouton (FR)"}
                    </label>
                    <input
                      value={block.metadata.buttonTextFr || ""}
                      onChange={(e) => updateMetadata(block.key, "buttonTextFr", e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      data-testid={`block-meta-buttontextfr-${block.key}`}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {locale === "ar" ? "نص الزر (AR)" : "Texte bouton (AR)"}
                    </label>
                    <input
                      value={block.metadata.buttonTextAr || ""}
                      onChange={(e) => updateMetadata(block.key, "buttonTextAr", e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      dir="rtl"
                      data-testid={`block-meta-buttontextar-${block.key}`}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      {locale === "ar" ? "الرابط" : "URL"}
                    </label>
                    <input
                      value={block.metadata.buttonUrl || ""}
                      onChange={(e) => updateMetadata(block.key, "buttonUrl", e.target.value)}
                      placeholder="/contact"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                      data-testid={`block-meta-buttonurl-${block.key}`}
                    />
                  </div>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
