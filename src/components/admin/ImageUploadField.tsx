"use client";

import { useState, useRef } from "react";
import { useI18n } from "@/lib/i18n/I18nContext";

interface ImageUploadFieldProps {
  currentImage: string | null;
  defaultImage: string;
  categoryName: string;
  categoryId: string;
  onUploadSuccess: () => void;
}

export function ImageUploadField({
  currentImage,
  defaultImage,
  categoryName,
  categoryId,
  onUploadSuccess,
}: ImageUploadFieldProps) {
  const { t, locale } = useI18n();
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError(
        locale === "ar"
          ? "نوع الملف غير صالح. يُسمح فقط بـ JPG وPNG وWebP"
          : "Type de fichier invalide. Seuls JPG, PNG, WebP sont autorisés."
      );
      return;
    }

    // Validate file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      setError(
        locale === "ar"
          ? "الملف كبير جداً. الحد الأقصى 2 ميجابايت"
          : "Fichier trop volumineux. Maximum 2 Mo."
      );
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `/api/admin/boutique/categories/${categoryId}/cover`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Upload failed");
      }

      const data = await response.json();
      setPreviewUrl(data.url);
      onUploadSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : locale === "ar"
          ? "فشل التحميل"
          : "Échec du téléchargement"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleReset = async () => {
    if (
      !confirm(
        locale === "ar"
          ? "هل تريد استعادة الصورة الافتراضية؟"
          : "Rétablir l'image par défaut ?"
      )
    ) {
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/boutique/categories/${categoryId}/cover`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Reset failed");
      }

      setPreviewUrl(null);
      onUploadSuccess();
    } catch (err) {
      setError(
        locale === "ar" ? "فشل إعادة التعيين" : "Échec de la réinitialisation"
      );
    } finally {
      setUploading(false);
    }
  };

  const displayImage = previewUrl || currentImage || defaultImage;
  const hasCustomCover = currentImage || previewUrl;

  return (
    <div className="space-y-4" data-testid={`image-upload-${categoryId}`}>
      {/* Preview */}
      <div className="relative w-full aspect-[16/9] max-w-2xl rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-100">
        <img
          src={displayImage}
          alt={categoryName}
          className="w-full h-full object-cover"
        />
        {!hasCustomCover && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="text-white text-sm font-bold px-4 py-2 bg-black/60 rounded-lg">
              {locale === "ar" ? "صورة افتراضية" : "Image par défaut"}
            </span>
          </div>
        )}
      </div>

      {/* Hint */}
      <p className="text-xs text-slate-500">
        {locale === "ar"
          ? "الحجم الموصى به: 1200×675 بكسل (نسبة 16:9)"
          : "Taille recommandée : 1200×675 pixels (ratio 16:9)"}
      </p>

      {/* Error message */}
      {error && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
          data-testid="upload-error"
        >
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelect}
          className="hidden"
          data-testid="file-input"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="rounded-lg bg-[#073022] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0a4030] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          data-testid="change-image-btn"
        >
          {uploading
            ? locale === "ar"
              ? "جاري التحميل..."
              : "Téléchargement..."
            : locale === "ar"
            ? "تغيير الصورة"
            : "Changer l'image"}
        </button>

        {hasCustomCover && (
          <button
            type="button"
            onClick={handleReset}
            disabled={uploading}
            className="rounded-lg border-2 border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:border-red-500 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            data-testid="reset-image-btn"
          >
            {locale === "ar"
              ? "استعادة الصورة الافتراضية"
              : "Rétablir l'image par défaut"}
          </button>
        )}
      </div>
    </div>
  );
}
