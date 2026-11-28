import Link from "next/link";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { fr } from "@/lib/i18n/locales/fr";
import { ar } from "@/lib/i18n/locales/ar";

export default async function HseCompletePage() {
  const cookieStore = await cookies();
  const locale = cookieStore.get("hse_locale")?.value === "ar" ? "ar" : "fr";
  const t = locale === "ar" ? ar : fr;
  const isAr = locale === "ar";
  const course = await prisma.course.findUnique({
    where: { slug: "formation-hse-complete" },
    include: {
      modules: { orderBy: { order: "asc" } },
      certificateTypes: { orderBy: { sortOrder: "asc" } },
      infoItems: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!course || (!course.isPublished && process.env.NODE_ENV === "production")) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-50" data-testid="hse-complete-unavailable">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold">{t.formations.hseTitle}</h1>
          <p className="mt-4 text-slate-300">{t.formations.hseUnavailable}</p>
          <Link href="/courses" className="mt-6 inline-block rounded-lg bg-[#FDCD1A] px-5 py-3 font-medium text-slate-950">
            {t.formations.backToCourses}
          </Link>
        </div>
      </main>
    );
  }

  const audienceItems = course.infoItems.filter((item) => item.kind === "AUDIENCE");
  const outcomeItems = course.infoItems.filter((item) => item.kind === "OUTCOME");

  return (
    <main dir={isAr ? "rtl" : "ltr"} className="min-h-screen bg-slate-950 px-4 py-10 text-slate-50 md:px-6" data-testid="hse-complete-page">
      <div className="mx-auto max-w-6xl">
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8" data-testid="hse-complete-hero">
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">{t.formations.hseTitle}</p>
          <h1 className="mt-3 text-4xl font-bold">{t.formations.heroSubtitle}</h1>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-700 p-4"><strong>{course.durationWeeks ?? 12}</strong> {t.formations.weeks}</div>
            <div className="rounded-2xl border border-slate-700 p-4"><strong>{course.totalHours ?? 72}</strong> {t.formations.hours}</div>
            <div className="rounded-2xl border border-slate-700 p-4"><strong>{course.certificateTypes.length}</strong> {t.formations.certificates}</div>
          </div>
          <Link href="/login" className="mt-6 inline-block rounded-lg bg-[#FDCD1A] px-5 py-3 font-medium text-slate-950" data-testid="hse-complete-enroll">
            {t.formations.enroll}
          </Link>
        </section>

        <section className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6" data-testid="hse-complete-audience">
            <h2 className="text-2xl font-semibold">{t.formations.forWho}</h2>
            <ul className="mt-4 space-y-2 text-slate-300">
              {audienceItems.map((item) => <li key={item.id}>• {isAr ? item.labelAr : item.labelFr}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6" data-testid="hse-complete-outcomes">
            <h2 className="text-2xl font-semibold">{t.formations.youReceive}</h2>
            <ul className="mt-4 space-y-2 text-slate-300">
              {outcomeItems.map((item) => <li key={item.id}>• {isAr ? item.labelAr : item.labelFr}</li>)}
            </ul>
          </div>
        </section>

        <section className="mt-8" data-testid="hse-complete-modules">
          <h2 className="mb-5 text-2xl font-semibold">{t.formations.program} — 7 {t.student.modules}</h2>
          <div className="space-y-4">
            {course.modules.map((module) => (
              <article key={module.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5" data-testid={`hse-module-${module.code}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold">{module.code} · {isAr ? module.titleAr : module.titleFr}</h3>
                  <span className="text-sm text-cyan-300">Semaines {module.weekFrom}{module.weekTo !== module.weekFrom ? `–${module.weekTo}` : ""} · {module.hours} h</span>
                </div>
                {Array.isArray(module.topics) && (
                  <ul className="mt-3 grid gap-2 text-slate-300 md:grid-cols-2">
                    {(module.topics as string[]).map((topic) => <li key={topic}>• {topic}</li>)}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8" data-testid="hse-complete-certificates">
          <h2 className="mb-5 text-2xl font-semibold">{t.formations.threeCertificates}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {course.certificateTypes.map((certificate) => (
              <article key={certificate.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5" data-testid={`hse-certificate-${certificate.slug}`}>
                <h3 className="text-lg font-semibold">{isAr ? certificate.nameAr : certificate.nameFr}</h3>
                <p className="mt-2 text-sm text-slate-300">{isAr ? certificate.subtitleAr : certificate.subtitleFr}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
