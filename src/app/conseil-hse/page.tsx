"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useI18n } from "@/lib/i18n/I18nContext";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";
import { RecrutementIcon, SafetyShieldIcon } from "@/components/icons/HseIcons";

export default function ConseilHsePage() {
  const { t, isRtl } = useI18n();
  const [activeTab, setActiveTab] = useState<"candidate" | "employer">("candidate");

  // Candidate Form State
  const [candidateForm, setCandidateForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    domain: "",
    experience: "1-3",
    linkedin: "",
    notes: "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isUploadingCV, setIsUploadingCV] = useState(false);
  const [candidateSubmitted, setCandidateSubmitted] = useState(false);

  // Employer Form State
  const [employerForm, setEmployerForm] = useState({
    company: "",
    contactName: "",
    email: "",
    phone: "",
    positionNeeded: "",
    location: "",
    contractType: "CDI",
    urgency: "urgent",
    description: "",
  });
  const [employerSubmitted, setEmployerSubmitted] = useState(false);

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploadingCV(true);

    try {
      let cvUrl = null;

      // Upload CV if provided
      if (cvFile) {
        const cvFormData = new FormData();
        cvFormData.append("cv", cvFile);

        const uploadResponse = await fetch("/api/recrutement/candidates/upload-cv", {
          method: "POST",
          body: cvFormData,
        });

        if (!uploadResponse.ok) {
          const error = await uploadResponse.json();
          throw new Error(error.error || "Failed to upload CV");
        }

        const uploadData = await uploadResponse.json();
        cvUrl = uploadData.cvUrl;
      }

      // Submit candidate profile
      const response = await fetch("/api/recrutement/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...candidateForm,
          cvUrl,
          city: candidateForm.city,
          domain: candidateForm.domain,
          experience: candidateForm.experience,
          linkedin: candidateForm.linkedin,
          notes: candidateForm.notes,
        }),
      });
      if (!response.ok) throw new Error("Failed to submit");
      setCandidateSubmitted(true);
    } catch (error) {
      console.error("Error submitting candidate:", error);
      alert(error instanceof Error ? error.message : "Une erreur s'est produite. Veuillez réessayer.");
    } finally {
      setIsUploadingCV(false);
    }
  };

  const handleEmployerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/recrutement/employer-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: employerForm.company,
          contactName: employerForm.contactName,
          email: employerForm.email,
          phone: employerForm.phone,
          positionNeeded: employerForm.positionNeeded,
          location: employerForm.location,
          contractType: employerForm.contractType,
          description: employerForm.description,
        }),
      });
      if (!response.ok) throw new Error("Failed to submit");
      setEmployerSubmitted(true);
    } catch (error) {
      console.error("Error submitting employer request:", error);
      alert("Une erreur s'est produite. Veuillez réessayer.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A0A0A] flex flex-col justify-between">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-[#073022] text-white py-16 px-6">
          <div className="absolute inset-0 z-0 opacity-15">
            <Image
              src="/brand/cover-banner.jpg"
              alt="HSE Conseil"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#073022] via-[#073022]/90 to-[#073022]/60 z-0" />

          <div className="relative z-10 mx-auto max-w-7xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FDCD1A]/40 bg-[#FDCD1A]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FDCD1A]">
              <RecrutementIcon className="w-4 h-4 text-[#FDCD1A]" />
              {t.pillars.recrutement.badge}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-5xl uppercase text-white">
              {t.pillars.recrutement.title}
            </h1>

            <p className="mt-3 text-lg font-bold text-[#FDCD1A] max-w-3xl uppercase">
              {t.pillars.recrutement.subtitle}
            </p>

            <p className="mt-4 text-base text-slate-200 max-w-2xl leading-relaxed">
              {t.pillars.recrutement.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#action-hub"
                onClick={() => setActiveTab("candidate")}
                className="rounded-full bg-[#FDCD1A] px-7 py-3.5 text-sm font-bold text-[#0A0A0A] shadow-md hover:bg-[#e5b917] transition-all transform hover:-translate-y-0.5"
              >
                {t.pillars.recrutement.forCandidates?.buttonText || "Espace Candidats / Experts"}
              </a>
              <a
                href="#action-hub"
                onClick={() => setActiveTab("employer")}
                className="rounded-full border-2 border-[#FDCD1A] px-7 py-3 text-sm font-bold text-[#FDCD1A] hover:bg-[#FDCD1A] hover:text-[#0A0A0A] transition-all transform hover:-translate-y-0.5"
              >
                {t.pillars.recrutement.forEmployers?.buttonText || "Mandat & Conseil Entreprises"}
              </a>
              <WhatsAppButton
                text="Conseil WhatsApp"
                message="Bonjour HSE BRIDGE, je souhaite échanger sur une mission de conseil ou recrutement HSE."
              />
            </div>
          </div>
        </section>

        {/* Benefits Strip */}
        <section className="border-b border-slate-200 bg-slate-50 py-8 px-6">
          <div className="mx-auto max-w-7xl">
            <h3 className="text-center text-xs font-extrabold uppercase tracking-widest text-[#073022] mb-6">
              {t.pillars.recrutement.benefitsTitle}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.pillars.recrutement.benefits.map((benefit: string, idx: number) => (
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

        {/* 8 HSE Domains */}
        <section className="py-16 px-6 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="rounded-full bg-[#073022]/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#073022]">
              Expertise &amp; Accompagnement
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#0A0A0A] uppercase sm:text-4xl">
              {t.pillars.recrutement.domainsListTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Nous sélectionnons et évaluons rigoureusement les profils et apportons le conseil stratégique pour vos opérations.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {t.pillars.recrutement.domains.map((domain: any, idx: number) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:border-[#073022] group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#073022] text-[#FDCD1A] font-bold text-xs group-hover:bg-[#FDCD1A] group-hover:text-[#0A0A0A] transition-colors">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      Experts Actifs
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0A0A0A] group-hover:text-[#073022] transition-colors">
                    {domain.title}
                  </h3>

                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {domain.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <a
                    href="#action-hub"
                    onClick={() => {
                      setActiveTab("employer");
                      setEmployerForm((prev) => ({ ...prev, positionNeeded: domain.title }));
                    }}
                    className="text-xs font-bold text-[#073022] hover:text-[#D9A51F] flex items-center gap-1.5 transition-colors"
                  >
                    <span>Demander un expert</span>
                    <span className="text-sm">→</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Dual Action Hub */}
        <section id="action-hub" className="bg-slate-50 border-t border-slate-200 py-16 px-6">
          <div className="mx-auto max-w-5xl">
            <div className="flex justify-center mb-10">
              <div className="inline-flex rounded-full bg-slate-200 p-1.5 shadow-inner">
                <button
                  onClick={() => setActiveTab("candidate")}
                  className={`rounded-full px-6 sm:px-8 py-3 text-xs sm:text-sm font-extrabold uppercase transition-all ${
                    activeTab === "candidate"
                      ? "bg-[#073022] text-[#FDCD1A] shadow-md"
                      : "text-slate-700 hover:text-[#0A0A0A]"
                  }`}
                >
                  {t.pillars.recrutement.forCandidates?.title || "Candidats / Experts"}
                </button>
                <button
                  onClick={() => setActiveTab("employer")}
                  className={`rounded-full px-6 sm:px-8 py-3 text-xs sm:text-sm font-extrabold uppercase transition-all ${
                    activeTab === "employer"
                      ? "bg-[#073022] text-[#FDCD1A] shadow-md"
                      : "text-slate-700 hover:text-[#0A0A0A]"
                  }`}
                >
                  {t.pillars.recrutement.forEmployers?.title || "Entreprises &amp; Mandats"}
                </button>
              </div>
            </div>

            {activeTab === "candidate" && (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-xl animate-in fade-in duration-300">
                <div className="text-center max-w-2xl mx-auto mb-8">
                  <span className="rounded-full bg-[#FDCD1A]/30 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#073022]">
                    Espace Experts HSE
                  </span>
                  <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#0A0A0A] uppercase">
                    Déposez votre CV / Profil Expert
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600">
                    {t.pillars.recrutement.forCandidates?.description || "Intégrez notre réseau de consultants et experts HSE pour des missions de conseil et d'accompagnement."}
                  </p>
                </div>

                {candidateSubmitted ? (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-8 text-center text-emerald-900 animate-in fade-in">
                    <h3 className="text-lg font-bold">Candidature enregistrée dans notre vivier !</h3>
                    <p className="mt-2 text-xs text-emerald-800">
                      Notre cellule conseil et recrutement étudie votre profil et prendra contact avec vous.
                    </p>
                    <button
                      onClick={() => setCandidateSubmitted(false)}
                      className="mt-6 rounded-full bg-[#073022] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#0a4030]"
                    >
                      Modifier mes informations
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCandidateSubmit} className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        {t.common.fullName} *
                      </label>
                      <input
                        type="text"
                        required
                        value={candidateForm.fullName}
                        onChange={(e) => setCandidateForm({ ...candidateForm, fullName: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#073022] focus:ring-1 focus:ring-[#073022] outline-none"
                        placeholder="Ex: Yassine Bennani"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        {t.common.phone} *
                      </label>
                      <input
                        type="tel"
                        required
                        value={candidateForm.phone}
                        onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#073022] focus:ring-1 focus:ring-[#073022] outline-none"
                        placeholder="Ex: +212 6 XX XX XX XX"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        {t.common.email} *
                      </label>
                      <input
                        type="email"
                        required
                        value={candidateForm.email}
                        onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#073022] focus:ring-1 focus:ring-[#073022] outline-none"
                        placeholder="yassine.bennani@email.com"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Ville / Mobilité *
                      </label>
                      <input
                        type="text"
                        required
                        value={candidateForm.city}
                        onChange={(e) => setCandidateForm({ ...candidateForm, city: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#073022] focus:ring-1 focus:ring-[#073022] outline-none"
                        placeholder="Ex: Casablanca"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Domaine d'expertise HSE *
                      </label>
                      <select
                        required
                        value={candidateForm.domain}
                        onChange={(e) => setCandidateForm({ ...candidateForm, domain: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#073022] focus:ring-1 focus:ring-[#073022] outline-none bg-white"
                      >
                        <option value="">Sélectionnez votre domaine...</option>
                        {t.pillars.recrutement.domains.map((d: any, idx: number) => (
                          <option key={idx} value={d.title}>
                            {d.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Expérience HSE *
                      </label>
                      <select
                        value={candidateForm.experience}
                        onChange={(e) => setCandidateForm({ ...candidateForm, experience: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#073022] focus:ring-1 focus:ring-[#073022] outline-none bg-white"
                      >
                        <option value="junior">Débutant / Moins d'un an</option>
                        <option value="1-3">1 à 3 ans</option>
                        <option value="3-5">3 à 5 ans</option>
                        <option value="5-10">5 à 10 ans</option>
                        <option value="10+">Plus de 10 ans (Expert)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Lien LinkedIn
                      </label>
                      <input
                        type="url"
                        value={candidateForm.linkedin}
                        onChange={(e) => setCandidateForm({ ...candidateForm, linkedin: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-[#073022] focus:ring-1 focus:ring-[#073022] outline-none"
                        placeholder="https://linkedin.com/in/mon-profil"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        CV (PDF, max 5 MB)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setCvFile(file);
                        }}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm bg-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#073022] file:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Certifications clés
                      </label>
                      <textarea
                        rows={3}
                        value={candidateForm.notes}
                        onChange={(e) => setCandidateForm({ ...candidateForm, notes: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none"
                        placeholder="Ex: NEBOSH, IOSH, SST..."
                      />
                    </div>

                    <div className="sm:col-span-2 mt-4">
                      <button
                        type="submit"
                        disabled={isUploadingCV}
                        className="w-full sm:w-auto rounded-full bg-[#073022] px-8 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#0a4030] transition-all"
                      >
                        {isUploadingCV ? "Envoi..." : "Soumettre mon profil"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {activeTab === "employer" && (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-xl animate-in fade-in duration-300">
                <div className="text-center max-w-2xl mx-auto mb-8">
                  <span className="rounded-full bg-[#073022] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDCD1A]">
                    Espace Entreprises &amp; Conseil
                  </span>
                  <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#0A0A0A] uppercase">
                    Mandat de Conseil &amp; Recrutement HSE
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600">
                    Confiez-nous vos besoins d'accompagnement ou de recrutement de spécialistes HSE.
                  </p>
                </div>

                {employerSubmitted ? (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-8 text-center text-emerald-900 animate-in fade-in">
                    <h3 className="text-lg font-bold">Demande transmise avec succès !</h3>
                    <p className="mt-2 text-xs text-emerald-800">
                      Un consultant expert en conseil HSE vous contactera sous 12h.
                    </p>
                    <button
                      onClick={() => setEmployerSubmitted(false)}
                      className="mt-6 rounded-full bg-[#073022] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#0a4030]"
                    >
                      Nouvelle demande
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleEmployerSubmit} className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Entreprise *
                      </label>
                      <input
                        type="text"
                        required
                        value={employerForm.company}
                        onChange={(e) => setEmployerForm({ ...employerForm, company: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none"
                        placeholder="Ex: OCP, Somagec"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Contact *
                      </label>
                      <input
                        type="text"
                        required
                        value={employerForm.contactName}
                        onChange={(e) => setEmployerForm({ ...employerForm, contactName: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none"
                        placeholder="Nom &amp; Fonction"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Téléphone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={employerForm.phone}
                        onChange={(e) => setEmployerForm({ ...employerForm, phone: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none"
                        placeholder="+212 5..."
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={employerForm.email}
                        onChange={(e) => setEmployerForm({ ...employerForm, email: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none"
                        placeholder="contact@entreprise.ma"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Poste ou Mission requis *
                      </label>
                      <input
                        type="text"
                        required
                        value={employerForm.positionNeeded}
                        onChange={(e) => setEmployerForm({ ...employerForm, positionNeeded: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none"
                        placeholder="Ex: Audit HSE ou Superviseur"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Lieu *
                      </label>
                      <input
                        type="text"
                        required
                        value={employerForm.location}
                        onChange={(e) => setEmployerForm({ ...employerForm, location: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none"
                        placeholder="Ex: Casablanca"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Détails du besoin *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={employerForm.description}
                        onChange={(e) => setEmployerForm({ ...employerForm, description: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none"
                        placeholder="Décrivez votre besoin..."
                      />
                    </div>

                    <div className="sm:col-span-2 mt-4 flex items-center justify-between">
                      <button
                        type="submit"
                        className="rounded-full bg-[#073022] px-8 py-3.5 text-sm font-bold text-[#FDCD1A] shadow-md hover:bg-[#0a4030] transition-all"
                      >
                        Envoyer le mandat de conseil
                      </button>
                      <WhatsAppButton
                        text="WhatsApp Conseil"
                        message="Bonjour HSE BRIDGE, notre entreprise souhaite un accompagnement en conseil HSE."
                      />
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <WhatsAppButton variant="floating" message="Bonjour HSE BRIDGE, je souhaite des renseignements sur le conseil HSE." />
      <PublicFooter />
    </div>
  );
}
