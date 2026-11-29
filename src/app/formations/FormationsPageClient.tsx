"use client";

import Link from "next/link";
import Image from "next/image";
import { useI18n } from "@/lib/i18n/I18nContext";
import { useSettings } from "@/components/public/SettingsProvider";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { FormationIcon, SafetyShieldIcon } from "@/components/icons/HseIcons";

interface CourseData {
  id: string;
  slug: string;
  title: string;
  shortDescription: string | null;
  description: string | null;
  audience: string;
  totalHours: number | null;
  durationWeeks: number | null;
  section: {
    slug: string;
    nameFr: string;
    nameAr: string;
  } | null;
  _count: {
    modules: number;
  };
}

interface FormationsPageClientProps {
  individualCourses: CourseData[];
  companyCourses: CourseData[];
}

export function FormationsPageClient({
  individualCourses,
  companyCourses,
}: FormationsPageClientProps) {
  const { t, locale, isRtl } = useI18n();
  const { settings } = useSettings();

  const whatsappNumber = settings?.whatsappNumber || "212708787488";

  const renderCourseCard = (course: CourseData, isCompany: boolean) => {
    const title = course.title;
    const description = locale === "ar" ? course.description : course.description;
    const hours = course.totalHours || 0;
    const weeks = course.durationWeeks || 0;

    return (
      <div
        key={course.id}
        className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:border-[#073022] group"
        data-testid={`course-card-${course.slug}`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-extrabold text-[#073022] bg-[#FDCD1A]/20 px-2.5 py-1 rounded-full">
              {course.slug.toUpperCase().substring(0, 6)}
            </span>
            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {hours}h {weeks > 0 ? `• ${weeks}w` : ""}
            </span>
          </div>

          <h3 className="text-lg font-bold text-[#0A0A0A] group-hover:text-[#073022] transition-colors">
            {title}
          </h3>

          <p className="mt-2.5 text-xs text-slate-600 leading-relaxed line-clamp-3">
            {description || (locale === "ar"
              ? `دورة متخصصة في مجال الصحة والسلامة والبيئة`
              : "Formation spécialisée en santé, sécurité et environnement")}
          </p>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 text-[#073022] font-semibold">
              <SafetyShieldIcon className="w-3.5 h-3.5 text-[#073022]" />
              {locale === "ar" ? "نظري + عملي" : "Théorie + Pratique"}
            </span>
            <span className="font-bold text-slate-700">{course._count.modules}m</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2">
          {isCompany ? (
            <>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  locale === "ar"
                    ? `مرحباً HSE BRIDGE، أود الحصول على عرض أسعار للتكوين: ${title}`
                    : `Bonjour HSE BRIDGE, je souhaite un devis pour la formation: ${title}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full bg-[#073022] py-2.5 text-center text-xs font-bold text-white hover:bg-[#0a4030] transition-colors"
                data-testid={`devis-btn-${course.slug}`}
              >
                {locale === "ar" ? "طلب عرض أسعار" : "Demander un devis"}
              </a>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  locale === "ar"
                    ? `مرحباً، أود الحصول على المنهج التفصيلي للتكوين: ${title}`
                    : `Bonjour, je souhaite le syllabus détaillé de: ${title}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full border border-slate-300 py-2 text-center text-xs font-bold text-slate-700 hover:border-[#FDCD1A] hover:bg-[#FDCD1A]/10 transition-colors"
              >
                {locale === "ar" ? "اطلب المنهج" : "Demander le syllabus"}
              </a>
            </>
          ) : (
            <>
              <Link
                href={`/courses/${course.slug}`}
                className="w-full rounded-full bg-[#073022] py-2.5 text-center text-xs font-bold text-white hover:bg-[#0a4030] transition-colors"
                data-testid={`view-course-btn-${course.slug}`}
              >
                {locale === "ar" ? "عرض التفاصيل" : "Voir les détails"}
              </Link>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  locale === "ar"
                    ? `مرحباً، أود الحصول على المنهج التفصيلي للتكوين: ${title}`
                    : `Bonjour, je souhaite le syllabus détaillé de: ${title}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full border border-slate-300 py-2 text-center text-xs font-bold text-slate-700 hover:border-[#FDCD1A] hover:bg-[#FDCD1A]/10 transition-colors"
              >
                {locale === "ar" ? "اطلب المنهج" : "Demander le syllabus"}
              </a>
            </>
          )}
        </div>
      </div>
    );
  };

  const totalIndividual = individualCourses.length;
  const totalCompany = companyCourses.length;

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A0A0A] flex flex-col justify-between">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-[#073022] text-white py-16 px-6">
          <div className="absolute inset-0 z-0 opacity-15">
            <Image
              src="/brand/cover-banner.jpg"
              alt="HSE Formations"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#073022] via-[#073022]/90 to-[#073022]/60 z-0" />

          <div className="relative z-10 mx-auto max-w-7xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FDCD1A]/40 bg-[#FDCD1A]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FDCD1A]">
              <FormationIcon className="w-4 h-4 text-[#FDCD1A]" />
              {t.pillars.formation.badge}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-5xl uppercase text-white">
              {t.pillars.formation.title}
            </h1>

            <p className="mt-3 text-lg font-bold text-[#FDCD1A] max-w-3xl uppercase">
              {t.pillars.formation.subtitle}
            </p>

            <p className="mt-4 text-base text-slate-200 max-w-2xl leading-relaxed">
              {t.pillars.formation.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#catalog"
                className="rounded-full bg-[#FDCD1A] px-7 py-3.5 text-sm font-bold text-[#0A0A0A] shadow-md hover:bg-[#e5b917] transition-all transform hover:-translate-y-0.5"
              >
                {t.pillars.formation.cta}
              </a>
              <WhatsAppButton
                text={locale === "ar" ? "طلب برنامج مخصص" : "Demander un programme sur-mesure"}
                message={
                  locale === "ar"
                    ? "مرحباً HSE BRIDGE، أود عرض أسعار أو برنامج مخصص للتدريب"
                    : "Bonjour HSE BRIDGE, je souhaite un devis ou programme sur-mesure pour une formation HSE."
                }
              />
            </div>
          </div>
        </section>

        {/* Benefits Strip */}
        <section className="border-b border-slate-200 bg-slate-50 py-8 px-6">
          <div className="mx-auto max-w-7xl">
            <h3 className="text-center text-xs font-extrabold uppercase tracking-widest text-[#073022] mb-6">
              {t.pillars.formation.benefitsTitle}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.pillars.formation.benefits.map((benefit: string, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073022] text-[#FDCD1A] font-bold text-sm">
                    0{idx + 1}
                  </div>
                  <p className="text-xs font-bold text-slate-800 leading-snug">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Individual Trainings */}
        {totalIndividual > 0 && (
          <section id="catalog" className="py-16 px-6 max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="rounded-full bg-[#073022]/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#073022]">
                {locale === "ar" ? "الكتالوج الرسمي" : "Catalogue Officiel"}
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[#0A0A0A] uppercase sm:text-4xl">
                {locale === "ar"
                  ? `${totalIndividual}+ تكوينات للأفراد`
                  : `${totalIndividual}+ formations pour les particuliers`}
              </h2>
              <p className="mt-3 text-sm text-slate-600">
                {locale === "ar"
                  ? "كل تكوين يتم تقديمه من قبل خبراء وينتج عنه شهادة رسمية بعد التقييم"
                  : "Chaque formation est dispensée par des experts confirmés et donne droit à une attestation nominative officielle après validation des acquis."}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {individualCourses.map((course) => renderCourseCard(course, false))}
            </div>
          </section>
        )}

        {/* Company Trainings */}
        {totalCompany > 0 && (
          <section className="py-16 px-6 max-w-7xl mx-auto bg-slate-50 rounded-3xl">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="rounded-full bg-[#073022]/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#073022]">
                {locale === "ar" ? "للمؤسسات والشركات" : "Pour les entreprises"}
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[#0A0A0A] uppercase sm:text-4xl">
                {locale === "ar"
                  ? `${totalCompany}+ تكوينات مخصصة`
                  : `${totalCompany}+ formations sur-mesure`}
              </h2>
              <p className="mt-3 text-sm text-slate-600">
                {locale === "ar"
                  ? "برامج مخصصة حسب احتياجات فريقك والمخاطر المحددة على موقعك"
                  : "Programmes conçus selon les besoins de vos équipes et les risques spécifiques de vos sites."}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {companyCourses.map((course) => renderCourseCard(course, true))}
            </div>
          </section>
        )}

        {/* Training Methodology & Attestation Banner */}
        <section className="bg-[#073022] py-16 px-6 text-white">
          <div className="mx-auto max-w-7xl grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="rounded-full bg-[#FDCD1A]/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FDCD1A]">
                {locale === "ar" ? "الطريقة التعليمية" : "Méthode Pédagogique"}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold uppercase sm:text-4xl text-white">
                {locale === "ar"
                  ? "دمج النظرية والممارسة العملية"
                  : "Allier théorie et pratique sur le terrain"}
              </h2>
              <p className="mt-4 text-sm text-slate-200 leading-relaxed">
                {locale === "ar"
                  ? "دوراتنا قائمة على حالات حقيقية من المواقع والمصانع، ورش عمل عملية وسيناريوهات محاكاة للحالات الطارئة"
                  : "Nos cursus s'appuient sur des études de cas réels de chantiers et d'usines, des ateliers pratiques de manipulation (extincteurs, harnais, appareils respiratoires) et des simulations de situations d'urgence."}
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDCD1A] text-[#0A0A0A] font-bold text-xs">
                    ✓
                  </span>
                  <p className="text-xs text-slate-200">
                    {locale === "ar"
                      ? "شهادة رسمية مرقمة وقابلة للتحقق على الإنترنت"
                      : "Attestation officielle numérotée et vérifiable en ligne"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDCD1A] text-[#0A0A0A] font-bold text-xs">
                    ✓
                  </span>
                  <p className="text-xs text-slate-200">
                    {locale === "ar"
                      ? "تدريب وجاهياً أو بالمركز أو عبر الإنترنت"
                      : "Formations dispensées en présentiel (en entreprise ou centre) et en ligne"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDCD1A] text-[#0A0A0A] font-bold text-xs">
                    ✓
                  </span>
                  <p className="text-xs text-slate-200">
                    {locale === "ar"
                      ? "وثائق تدريب كاملة وأوراق عمل عملية"
                      : "Support de cours complet et fiches réflexes opérationnelles"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#FDCD1A]/30 bg-[#041a14]/80 p-8 backdrop-blur-md shadow-2xl text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FDCD1A] text-[#0A0A0A] mb-4">
                <SafetyShieldIcon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-white uppercase">
                {locale === "ar"
                  ? "هل تحتاج إلى تكوين مخصص لفريقك؟"
                  : "Besoin d'une formation sur mesure pour vos équipes ?"}
              </h3>
              <p className="mt-3 text-xs text-slate-300 leading-relaxed">
                {locale === "ar"
                  ? "نصمم برامج مخصصة حسب المخاطر والجداول الزمنية ومواقعك العملياتية"
                  : "Nous concevons des programmes intra-entreprises personnalisés selon vos risques spécifiques, vos plannings et vos sites opérationnels."}
              </p>
              <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                <Link
                  href="/contact"
                  className="rounded-full bg-[#FDCD1A] px-6 py-3 text-xs font-bold text-[#0A0A0A] shadow-md hover:bg-[#e5b917] transition-all"
                  data-testid="contact-btn"
                >
                  {locale === "ar" ? "طلب عرض أسعار" : "Demander un devis groupe"}
                </Link>
                <WhatsAppButton
                  text={locale === "ar" ? "مستشار التدريب" : "Conseiller formation WhatsApp"}
                  message={
                    locale === "ar"
                      ? "مرحباً HSE BRIDGE، نود تنظيم تدريب لفريقنا"
                      : "Bonjour HSE BRIDGE, nous souhaitons organiser une formation pour notre personnel."
                  }
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <WhatsAppButton
        variant="floating"
        message={
          locale === "ar"
            ? "مرحباً HSE BRIDGE، أود الحصول على معلومات حول التدريبات"
            : "Bonjour HSE BRIDGE, je souhaite des informations sur vos formations."
        }
      />
      <PublicFooter />
    </div>
  );
}
