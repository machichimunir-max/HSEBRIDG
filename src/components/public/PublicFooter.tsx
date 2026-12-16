"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/I18nContext";
import { Logo } from "@/components/brand/Logo";
import { useSettings } from "@/components/public/SettingsProvider";

export function PublicFooter() {
  const { t, locale } = useI18n();
  const { settings } = useSettings();

  const phone = settings?.phoneDisplay || "+212 (0)7 08 78 74 88";
  const email = settings?.contactEmail || "hsebridge0@gmail.com";
  const address = "Casablanca, Maroc";
  const instagramUrl = settings?.instagramUrl;
  const tiktokUrl = settings?.tiktokUrl;
  const facebookUrl = settings?.facebookUrl;
  const whatsappNumber = settings?.whatsappNumber || "212708787488";
  const whatsappMessage = locale === "ar"
    ? (settings?.whatsappMessageAr || "مرحباً HSE BRIDGE، لدي سؤال.")
    : (settings?.whatsappMessageFr || "Bonjour HSE BRIDGE, j'ai une question.");

  return (
    <footer className="border-t border-slate-200 bg-[#041a14] py-14 px-6 text-slate-300">
      <div className="mx-auto max-w-7xl grid gap-10 md:grid-cols-4">
        {/* Brand Column */}
        <div className="md:col-span-1">
          <Logo variant="dark" width={170} height={52} priority />
          <p className="mt-4 text-xs text-slate-400 leading-relaxed">
            {t.footer.description}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#FDCD1A]/10 border border-[#FDCD1A]/30 px-3 py-1 text-xs font-bold text-[#FDCD1A]">
            {t.common.slogan1}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            {t.footer.quickLinks}
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li>
              <Link href="/formations" className="hover:text-[#FDCD1A] transition-colors flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#FDCD1A]" />
                {t.navigation.formations}
              </Link>
            </li>
            <li>
              <Link href="/boutique" className="hover:text-[#FDCD1A] transition-colors flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#FDCD1A]" />
                {t.navigation.boutique}
              </Link>
            </li>
            <li>
              <Link href="/catalogue" className="hover:text-[#FDCD1A] transition-colors flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#FDCD1A]" />
                {t.navigation.catalog}
              </Link>
            </li>
            <li>
              <Link href="/conseil-hse" className="hover:text-[#FDCD1A] transition-colors flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#FDCD1A]" />
                {t.navigation.recrutement}
              </Link>
            </li>
            <li>
              <Link href="/a-propos" className="hover:text-[#FDCD1A] transition-colors flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#FDCD1A]" />
                {t.navigation.about}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#FDCD1A] transition-colors flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#FDCD1A]" />
                {t.navigation.contact}
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            {t.footer.contactInfo}
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#FDCD1A] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span>{phone}</span>
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#FDCD1A] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span>{email}</span>
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#FDCD1A] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{address}</span>
            </li>
          </ul>
        </div>

        {/* Social / Certifications */}
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
            {t.footer.followUs}
          </h4>
          <p className="mt-4 text-xs text-slate-400 leading-relaxed">
            Rejoignez notre réseau professionnel pour suivre nos actualités réglementaires, nouveaux arrivages EPI et offres d'emploi HSE.
          </p>
          <div className="mt-4 flex gap-3">
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#073022] text-[#FDCD1A] border border-[#FDCD1A]/30 hover:bg-[#FDCD1A] hover:text-[#0A0A0A] transition-colors"
              aria-label="WhatsApp"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
              </svg>
            </a>
            {facebookUrl && (
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#073022] text-[#FDCD1A] border border-[#FDCD1A]/30 hover:bg-[#FDCD1A] hover:text-[#0A0A0A] transition-colors"
                aria-label="Facebook"
              >
                <span className="text-sm font-bold" aria-hidden="true">f</span>
              </a>
            )}
            {tiktokUrl && (
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#073022] text-[#FDCD1A] border border-[#FDCD1A]/30 hover:bg-[#FDCD1A] hover:text-[#0A0A0A] transition-colors"
                aria-label="TikTok"
              >
                <span className="text-sm font-bold" aria-hidden="true">t</span>
              </a>
            )}
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#073022] text-[#FDCD1A] border border-[#FDCD1A]/30 hover:bg-[#FDCD1A] hover:text-[#0A0A0A] transition-colors"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919 4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073 4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="mx-auto max-w-7xl mt-12 border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <p>© {new Date().getFullYear()} {t.common.brandName}. {t.common.allRightsReserved}.</p>
        <p className="text-[#FDCD1A]/80 font-medium">{t.common.slogan4}</p>
      </div>
    </footer>
  );
}