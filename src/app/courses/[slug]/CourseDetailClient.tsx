"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/I18nContext";

export default function CourseDetailClient({ course, isEnrolled, currentUser }: any) {
  const { t } = useI18n();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attendanceMode, setAttendanceMode] = useState(
    course.allowedModes?.includes("ONSITE") ? "ONSITE" : "ONLINE"
  );
  const [sessionId, setSessionId] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteSuccess, setQuoteSuccess] = useState(false);

  const totalLessons = course.modules?.reduce((sum: number, module: any) => sum + module.lessons.length, 0) || 0;

  const handleEnroll = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id, attendanceMode, sessionId: attendanceMode === "ONSITE" ? sessionId : null }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || t.student.enrolling);
        return;
      }

      router.refresh();
    } catch (err) {
      setError(t.student.enrolling);
    } finally {
      setLoading(false);
    }
  };

  const handleTrainingQuote = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuoteLoading(true);
    setError("");
    setQuoteSuccess(false);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/training-quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          companyName: form.get("companyName"),
          ice: form.get("ice"),
          contactName: form.get("contactName"),
          email: form.get("email"),
          phone: form.get("phone"),
          city: form.get("city"),
          participants: form.get("participants"),
          preferredFormat: form.get("preferredFormat"),
          preferredDates: form.get("preferredDates"),
          message: form.get("message"),
          website: form.get("website"),
        }),
      });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error || t.trainingQuote.invalid);
        return;
      }
      setQuoteSuccess(true);
      event.currentTarget.reset();
    } catch {
      setError(t.trainingQuote.invalid);
    } finally {
      setQuoteLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-50 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900">
          <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="p-8">
              <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">{t.student.courseDetail}</p>
              <h1 className="mt-4 text-4xl font-bold">{course.title}</h1>
              <p className="mt-4 max-w-xl text-slate-300">{course.description || course.shortDescription}</p>

              <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-300">
                {course.category && (
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-cyan-300">
                    {course.category}
                  </span>
                )}
                {course.level && <span className="rounded-full border border-slate-700 px-3 py-1.5">{course.level}</span>}
                <span className="rounded-full border border-slate-700 px-3 py-1.5">{course.modules?.length || 0} {t.student.modules}</span>
                <span className="rounded-full border border-slate-700 px-3 py-1.5">{totalLessons} {t.student.lessons}</span>
                {course.duration && <span className="rounded-full border border-slate-700 px-3 py-1.5">{course.duration} min</span>}
              </div>

              <div className="mt-8">
                {course.audience === "COMPANY" && (
                  <form
                    onSubmit={handleTrainingQuote}
                    className="rounded-2xl border border-slate-700 bg-slate-950 p-5"
                    data-testid="training-quote-form"
                  >
                    <h2 className="mb-4 text-xl font-semibold text-white">{t.trainingQuote.title}</h2>
                    <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="text-sm text-slate-300">{t.trainingQuote.companyName}
                        <input name="companyName" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-company" />
                      </label>
                      <label className="text-sm text-slate-300">{t.trainingQuote.ice}
                        <input name="ice" className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-ice" />
                      </label>
                      <label className="text-sm text-slate-300">{t.trainingQuote.contactName}
                        <input name="contactName" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-contact" />
                      </label>
                      <label className="text-sm text-slate-300">{t.trainingQuote.email}
                        <input name="email" type="email" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-email" />
                      </label>
                      <label className="text-sm text-slate-300">{t.trainingQuote.phone}
                        <input name="phone" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-phone" />
                      </label>
                      <label className="text-sm text-slate-300">{t.trainingQuote.city}
                        <input name="city" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-city" />
                      </label>
                      <label className="text-sm text-slate-300">{t.trainingQuote.participants}
                        <input name="participants" type="number" min="1" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-participants" />
                      </label>
                      <label className="text-sm text-slate-300">{t.trainingQuote.format}
                        <select name="preferredFormat" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-format">
                          <option value="ON_SITE">{t.trainingQuote.onSite}</option>
                          <option value="AT_CENTER">{t.trainingQuote.atCenter}</option>
                          <option value="ONLINE">{t.trainingQuote.online}</option>
                        </select>
                      </label>
                      <label className="text-sm text-slate-300 md:col-span-2">{t.trainingQuote.preferredDates}
                        <input name="preferredDates" className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-dates" />
                      </label>
                      <label className="text-sm text-slate-300 md:col-span-2">{t.trainingQuote.message}
                        <textarea name="message" rows={4} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white" data-testid="quote-message" />
                      </label>
                    </div>
                    {quoteSuccess && <p className="mt-4 text-emerald-300" data-testid="quote-success">{t.trainingQuote.success}</p>}
                    {error && <p className="mt-4 text-rose-300" data-testid="quote-error">{error}</p>}
                    <button type="submit" disabled={quoteLoading} className="mt-5 rounded-lg bg-[#FDCD1A] px-5 py-3 font-bold text-slate-950 disabled:opacity-50" data-testid="quote-submit">
                      {quoteLoading ? t.trainingQuote.submitting : t.trainingQuote.submit}
                    </button>
                  </form>
                )}
                {course.audience !== "COMPANY" && currentUser && currentUser.role === "STUDENT" && !isEnrolled ? (
                  <div>
                    <div className="mb-5 rounded-2xl border border-slate-700 bg-slate-950 p-4" data-testid="attendance-mode-selector">
                      <p className="mb-3 font-semibold text-white">{t.attendance.chooseMode}</p>
                      <div className="grid gap-3 md:grid-cols-2">
                        {course.allowedModes?.includes("ONLINE") && (
                          <button
                            type="button"
                            onClick={() => setAttendanceMode("ONLINE")}
                            className={`rounded-xl border p-4 text-start ${attendanceMode === "ONLINE" ? "border-cyan-400 bg-cyan-500/10" : "border-slate-700"}`}
                            data-testid="attendance-online"
                          >
                            <span className="block font-semibold">{t.attendance.online}</span>
                            <span className="mt-1 block text-sm text-slate-300">
                              {t.attendance.price}: {course.prices?.[0]?.priceOnline != null ? `${Number(course.prices[0].priceOnline)} MAD` : t.attendance.priceToBeSet}
                            </span>
                          </button>
                        )}
                        {course.allowedModes?.includes("ONSITE") && (
                          <button
                            type="button"
                            onClick={() => setAttendanceMode("ONSITE")}
                            className={`rounded-xl border p-4 text-start ${attendanceMode === "ONSITE" ? "border-cyan-400 bg-cyan-500/10" : "border-slate-700"}`}
                            data-testid="attendance-onsite"
                          >
                            <span className="block font-semibold">{t.attendance.onsite}</span>
                            <span className="mt-1 block text-sm text-slate-300">
                              {t.attendance.price}: {course.prices?.[0]?.priceOnsite != null ? `${Number(course.prices[0].priceOnsite)} MAD` : t.attendance.priceToBeSet}
                            </span>
                          </button>
                        )}
                      </div>
                      {attendanceMode === "ONSITE" && (
                        <div className="mt-4" data-testid="onsite-session-select">
                          <label className="mb-2 block text-sm text-slate-300">{t.attendance.chooseSession}</label>
                          <select
                            value={sessionId}
                            onChange={(event) => setSessionId(event.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
                            data-testid="onsite-session"
                          >
                            <option value="">—</option>
                            {course.sessions?.map((session: any) => {
                              const seats = session.capacity == null ? null : session.capacity - (session._count?.enrollments || 0);
                              return (
                                <option key={session.id} value={session.id} disabled={seats !== null && seats <= 0}>
                                  {session.city || "—"} · {new Date(session.startDate).toLocaleDateString()} · {seats == null ? "" : `${seats} ${t.attendance.seatsLeft}`}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      )}
                    </div>
                    {course.slug === "formation-hse-complete" && (
                      <p className="mb-4 text-sm text-amber-300" data-testid="practical-in-person-notice">
                        {t.attendance.practicalInPerson}
                      </p>
                    )}
                    <button
                      onClick={handleEnroll}
                      disabled={loading || (attendanceMode === "ONSITE" && !sessionId)}
                      className="rounded-full bg-cyan-500 px-6 py-3 font-medium text-slate-950 disabled:opacity-50"
                    >
                      {loading ? t.student.enrolling : t.student.enrollButton}
                    </button>
                    {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
                  </div>
                ) : null}

                {course.audience !== "COMPANY" && currentUser && currentUser.role === "STUDENT" && isEnrolled ? (
                  <Link
                    href={`/courses/${course.slug}/learn`}
                    className="inline-block rounded-full bg-emerald-500 px-6 py-3 font-medium text-slate-950"
                  >
                    {t.student.continueFormation}
                  </Link>
                ) : null}

                {course.audience !== "COMPANY" && !currentUser ? (
                  <Link
                    href="/login"
                    className="inline-block rounded-full border border-slate-700 px-6 py-3 font-medium text-slate-100"
                  >
                    {t.student.loginToEnroll}
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="p-8">
              {course.thumbnail ? (
                <img src={course.thumbnail} alt={course.title} className="h-full min-h-[220px] w-full rounded-3xl object-cover" />
              ) : (
                <div className="flex h-full min-h-[220px] items-center justify-center rounded-3xl bg-slate-800 text-slate-400">
                  {t.catalog.title}
                </div>
              )}
            </div>
          </div>
        </div>

        <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-2xl font-semibold">{t.student.programTitle}</h2>
          <div className="space-y-5">
            {course.modules?.map((module: any) => (
              <div key={module.id} className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                <h3 className="text-xl font-semibold text-white">{module.title}</h3>
                {module.description ? <p className="mt-2 text-sm text-slate-400">{module.description}</p> : null}
                <div className="mt-4 space-y-2">
                  {module.lessons?.map((lesson: any) => (
                    <div key={lesson.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2">
                      <span className="text-slate-200">{lesson.title}</span>
                      <span className="text-xs uppercase tracking-[0.2em] text-slate-400">
                        {lesson.isPreview ? t.student.preview : t.student.locked}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}