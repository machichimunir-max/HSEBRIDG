"use client";

import { useEffect, useState } from "react";

interface SessionRow {
  id: string;
  mode: "ONSITE" | "ONLINE_LIVE";
  startDate: string;
  endDate: string;
  city: string | null;
  status: string;
  capacity: number | null;
  _count: { enrollments: number };
  course: { id: string; title: string };
}

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/sessions").then((response) => response.json()),
      fetch("/api/courses?published=true").then((response) => response.json()),
    ]).then(([sessionData, courseData]) => {
      setSessions(Array.isArray(sessionData) ? sessionData : []);
      setCourses(Array.isArray(courseData) ? courseData : []);
      setLoading(false);
    }).catch(() => {
      setError("Unable to load sessions");
      setLoading(false);
    });
  }, []);

  const createSession = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    const response = await fetch("/api/admin/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: form.get("courseId"),
        mode: form.get("mode"),
        startDate: form.get("startDate"),
        endDate: form.get("endDate"),
        city: form.get("city"),
        address: form.get("address"),
        meetingLink: form.get("meetingLink"),
        capacity: form.get("capacity") ? Number(form.get("capacity")) : null,
        instructor: form.get("instructor"),
      }),
    });
    if (!response.ok) {
      setError((await response.json()).error || "Unable to create session");
      return;
    }
    const created = await response.json();
    setSessions((current) => [...current, created].sort((a, b) => a.startDate.localeCompare(b.startDate)));
  };

  return (
    <div className="mx-auto max-w-6xl" data-testid="admin-sessions-page">
      <h1 className="text-3xl font-bold text-white">Sessions</h1>
      {error && <p className="mt-4 text-rose-300" data-testid="sessions-error">{error}</p>}

      <form onSubmit={createSession} className="mt-6 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:grid-cols-2" data-testid="session-create-form">
        <select name="courseId" required className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" data-testid="session-course">
          <option value="">Formation</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
        <select name="mode" required className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" data-testid="session-mode">
          <option value="ONSITE">Présentiel</option>
          <option value="ONLINE_LIVE">Online live</option>
        </select>
        <input name="startDate" type="datetime-local" required className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" data-testid="session-start" />
        <input name="endDate" type="datetime-local" required className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" data-testid="session-end" />
        <input name="city" placeholder="Ville" className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" data-testid="session-city" />
        <input name="address" placeholder="Adresse" className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" data-testid="session-address" />
        <input name="meetingLink" placeholder="Lien de réunion" className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" data-testid="session-link" />
        <input name="capacity" type="number" min="1" placeholder="Capacité" className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white" data-testid="session-capacity" />
        <input name="instructor" placeholder="Formateur" className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-white md:col-span-2" data-testid="session-instructor" />
        <button type="submit" className="rounded-lg bg-[#FDCD1A] px-4 py-3 font-bold text-slate-950 md:col-span-2" data-testid="session-create">
          Créer la session
        </button>
      </form>

      <div className="mt-6 space-y-3" data-testid="session-list">
        {loading ? <p className="text-slate-400">Chargement...</p> : sessions.map((session) => (
          <article key={session.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4" data-testid={`session-row-${session.id}`}>
            <p className="font-semibold text-white">{session.course?.title}</p>
            <p className="mt-1 text-sm text-slate-400">
              {session.mode} · {new Date(session.startDate).toLocaleString()} · {session.status}
              {session.capacity ? ` · ${session._count.enrollments}/${session.capacity}` : ""}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
