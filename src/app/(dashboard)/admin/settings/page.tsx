"use client";

import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n/I18nContext";
import { SettingsIcon, AlertCircleIcon, CheckCircleIcon, LoaderIcon } from "@/components/icons/HseIcons";

interface SiteSettings {
  id: string;
  whatsappNumber: string;
  phoneDisplay: string;
  contactEmail: string;
  websiteUrl: string;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  whatsappMessageFr: string;
  whatsappMessageAr: string;
  updatedAt: string;
  updatedBy: string | null;
}

interface FormData {
  whatsappNumber: string;
  phoneDisplay: string;
  contactEmail: string;
  websiteUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  facebookUrl: string;
  whatsappMessageFr: string;
  whatsappMessageAr: string;
}

interface Toast {
  type: "success" | "error";
  message: string;
}

export default function AdminSettingsPage() {
  const { t, isRtl, locale } = useI18n();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [formData, setFormData] = useState<FormData>({
    whatsappNumber: "",
    phoneDisplay: "",
    contactEmail: "",
    websiteUrl: "",
    instagramUrl: "",
    tiktokUrl: "",
    facebookUrl: "",
    whatsappMessageFr: "",
    whatsappMessageAr: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        setFormData({
          whatsappNumber: data.whatsappNumber || "",
          phoneDisplay: data.phoneDisplay || "",
          contactEmail: data.contactEmail || "",
          websiteUrl: data.websiteUrl || "",
          instagramUrl: data.instagramUrl || "",
          tiktokUrl: data.tiktokUrl || "",
          facebookUrl: data.facebookUrl || "",
          whatsappMessageFr: data.whatsappMessageFr || "",
          whatsappMessageAr: data.whatsappMessageAr || "",
        });
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        setToast({
          type: "success",
          message: locale === "ar" ? "تم حفظ الإعدادات بنجاح" : "Paramètres sauvegardés avec succès",
        });
      } else {
        const error = await res.json();
        throw new Error(error.error || "Failed to save");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : (locale === "ar" ? "فشل الحفظ" : "Échec de la sauvegarde");
      setToast({ type: "error", message });
    } finally {
      setSaving(false);
    }
  }

  function handleChange(field: keyof FormData, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  // Live preview of WhatsApp link
  const whatsappPreviewUrl = formData.whatsappNumber
    ? `https://wa.me/${formData.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
        locale === "ar" ? formData.whatsappMessageAr : formData.whatsappMessageFr
      )}`
    : "";

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#073022] text-[#FDCD1A]">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold text-white">
            {locale === "ar" ? "إعدادات الموقع" : "Paramètres du site"}
          </h1>
        </div>
        <div className="flex items-center justify-center h-64">
          <LoaderIcon className="w-8 h-8 text-[#FDCD1A] animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl" data-testid="site-settings-page">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#073022] text-[#FDCD1A]">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold text-white">
            {locale === "ar" ? "إعدادات الموقع" : "Paramètres du site"}
          </h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          {locale === "ar"
            ? "إدارة معلومات الاتصال ووسائل التواصل الاجتماعي"
            : "Gérer les coordonnées et réseaux sociaux"}
        </p>
      </div>

      {toast && (
        <div
          className={`mb-6 flex items-center gap-3 rounded-xl px-4 py-3 ${
            toast.type === "success"
              ? "bg-green-900/30 border border-green-700 text-green-300"
              : "bg-red-900/30 border border-red-700 text-red-300"
          } animate-slide-in`}
          role="alert"
          data-testid="settings-toast"
        >
          {toast.type === "success" ? (
            <CheckCircleIcon className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircleIcon className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Contact Section */}
        <section className="rounded-2xl border border-slate-700 bg-slate-900/50 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-[#FDCD1A]" />
            {locale === "ar" ? "معلومات الاتصال" : "Coordonnées"}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="whatsappNumber" className="block mb-1 text-sm font-medium text-slate-300">
                {locale === "ar" ? "رقم WhatsApp" : "Numéro WhatsApp"} <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="whatsappNumber"
                name="whatsappNumber"
                value={formData.whatsappNumber}
                onChange={(e) => handleChange("whatsappNumber", e.target.value)}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors"
                placeholder="07 08 78 74 88"
                required
                data-testid="whatsapp-number-input"
              />
              <p className="mt-1 text-xs text-slate-500">
                {locale === "ar" ? "مثال: 07 08 78 74 88 أو +212708787488" : "Ex: 07 08 78 74 88 ou +212708787488"}
              </p>
            </div>

            <div>
              <label htmlFor="phoneDisplay" className="block mb-1 text-sm font-medium text-slate-300">
                {locale === "ar" ? "رقم الهاتف (عرض)" : "Téléphone (affichage)"} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="phoneDisplay"
                name="phoneDisplay"
                value={formData.phoneDisplay}
                onChange={(e) => handleChange("phoneDisplay", e.target.value)}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors"
                placeholder="+212 (0)7 08 78 74 88"
                required
                data-testid="phone-display-input"
              />
            </div>

            <div>
              <label htmlFor="contactEmail" className="block mb-1 text-sm font-medium text-slate-300">
                {locale === "ar" ? "البريد الإلكتروني" : "Email"} <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="contactEmail"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={(e) => handleChange("contactEmail", e.target.value)}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors"
                placeholder="hsebridge0@gmail.com"
                required
                data-testid="email-input"
              />
            </div>

            <div>
              <label htmlFor="websiteUrl" className="block mb-1 text-sm font-medium text-slate-300">
                {locale === "ar" ? "موقع الويب" : "Site web"} <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                id="websiteUrl"
                name="websiteUrl"
                value={formData.websiteUrl}
                onChange={(e) => handleChange("websiteUrl", e.target.value)}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors"
                placeholder="https://qhsebridge.com"
                required
                data-testid="website-input"
              />
              <p className="mt-1 text-xs text-slate-500">
                {locale === "ar" ? "يجب أن يبدأ بـ https://" : "Doit commencer par https://"}
              </p>
            </div>
          </div>
        </section>

        {/* Social Media Section */}
        <section className="rounded-2xl border border-slate-700 bg-slate-900/50 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-[#FDCD1A]" />
            {locale === "ar" ? "وسائل التواصل الاجتماعي" : "Réseaux sociaux"}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="instagramUrl" className="block mb-1 text-sm font-medium text-slate-300">
                Instagram
              </label>
              <input
                type="text"
                id="instagramUrl"
                name="instagramUrl"
                value={formData.instagramUrl}
                onChange={(e) => handleChange("instagramUrl", e.target.value)}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors"
                placeholder="hse_bridge0"
                data-testid="instagram-input"
              />
              <p className="mt-1 text-xs text-slate-500">
                {locale === "ar" ? "مقبض أو رابط كامل" : "Handle ou lien complet"}
              </p>
            </div>

            <div>
              <label htmlFor="tiktokUrl" className="block mb-1 text-sm font-medium text-slate-300">
                TikTok
              </label>
              <input
                type="text"
                id="tiktokUrl"
                name="tiktokUrl"
                value={formData.tiktokUrl}
                onChange={(e) => handleChange("tiktokUrl", e.target.value)}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors"
                placeholder="@hsebridge"
                data-testid="tiktok-input"
              />
            </div>

            <div>
              <label htmlFor="facebookUrl" className="block mb-1 text-sm font-medium text-slate-300">
                Facebook
              </label>
              <input
                type="text"
                id="facebookUrl"
                name="facebookUrl"
                value={formData.facebookUrl}
                onChange={(e) => handleChange("facebookUrl", e.target.value)}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors"
                placeholder="hsebridge"
                data-testid="facebook-input"
              />
            </div>
          </div>
        </section>

        {/* WhatsApp Messages Section */}
        <section className="rounded-2xl border border-slate-700 bg-slate-900/50 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-[#FDCD1A]" />
            {locale === "ar" ? "رسائل WhatsApp الافتراضية" : "Messages WhatsApp par défaut"}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="whatsappMessageFr" className="block mb-1 text-sm font-medium text-slate-300">
                {locale === "ar" ? "رسالة بالفرنسية" : "Message en français"} <span className="text-red-500">*</span>
              </label>
              <textarea
                id="whatsappMessageFr"
                name="whatsappMessageFr"
                value={formData.whatsappMessageFr}
                onChange={(e) => handleChange("whatsappMessageFr", e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors resize-none"
                required
                data-testid="whatsapp-message-fr-input"
              />
            </div>

            <div>
              <label htmlFor="whatsappMessageAr" className="block mb-1 text-sm font-medium text-slate-300">
                {locale === "ar" ? "رسالة بالعربية" : "Message en arabe"} <span className="text-red-500">*</span>
              </label>
              <textarea
                id="whatsappMessageAr"
                name="whatsappMessageAr"
                value={formData.whatsappMessageAr}
                onChange={(e) => handleChange("whatsappMessageAr", e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-600 px-4 py-3 bg-slate-800 text-white placeholder-slate-500 focus:border-[#FDCD1A] focus:outline-none focus:ring-1 focus:ring-[#FDCD1A] transition-colors resize-none"
                dir="rtl"
                required
                data-testid="whatsapp-message-ar-input"
              />
            </div>
          </div>

          {/* Live Preview */}
          {whatsappPreviewUrl && (
            <div className="mt-4 p-4 rounded-xl bg-slate-800/50 border border-slate-700">
              <p className="text-xs font-semibold text-slate-400 mb-2">
                {locale === "ar" ? "معاينة رابط WhatsApp:" : "Aperçu du lien WhatsApp :"}
              </p>
              <a
                href={whatsappPreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#FDCD1A] hover:text-[#e5b917] break-all"
                data-testid="whatsapp-preview-link"
              >
                {whatsappPreviewUrl}
              </a>
            </div>
          )}
        </section>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-[#073022] px-6 py-3 text-white font-medium hover:bg-[#094530] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="save-settings-btn"
          >
            {saving ? (
              <>
                <LoaderIcon className="w-5 h-5 animate-spin" />
                <span>{locale === "ar" ? "جاري الحفظ..." : "Enregistrement..."}</span>
              </>
            ) : (
              <>
                <CheckCircleIcon className="w-5 h-5" />
                <span>{locale === "ar" ? "حفظ" : "Enregistrer"}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Last Updated */}
      {settings && (
        <div className="mt-6 text-sm text-slate-500 text-center">
          <p>
            {locale === "ar" ? "آخر تحديث:" : "Dernière mise à jour :"}{" "}
            {new Date(settings.updatedAt).toLocaleDateString(locale === "ar" ? "ar-MA" : "fr-FR", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
