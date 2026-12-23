import fahrschuleHero from "@/assets/fahrschuleHero.png";
import {
  User,
  GraduationCap,
  Briefcase,
  MessageCircle,
  Phone,
  Info,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { CustomFeedbackForm } from "./utils/customFeedbackForm.tsx";
import { ContactCard } from "./utils/customContact.tsx";
import { AboutApp } from "./utils/aboutApp.tsx";

/* Gemeinsame Styles */
const loginButtonBase =
  "group relative flex h-16 w-full max-w-sm items-center justify-start gap-4 overflow-hidden rounded-2xl border border-white/15 px-5 text-left text-white shadow-lg shadow-black/40 ring-1 ring-white/5 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl focus-visible:outline-hidden focus-visible:ring-4 active:translate-y-0 lg:w-64";

const iconBadge =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110";

const footerLink =
  "flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-slate-400 transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500";

const modalOverlay =
  "fixed inset-0 z-50 flex animate-fade-in items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md scroll-smooth";

const modalPanel =
  "max-h-[90vh] w-full max-w-md animate-pop-in overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/95 p-5 shadow-2xl shadow-cyan-500/10 ring-1 ring-white/5";

export default function RoleSelection() {
  const navigate = useNavigate();

  const [showFeedback, setShowFeedback] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const content = (
    <div className="relative flex h-full min-h-[inherit] flex-col overflow-hidden bg-slate-950 px-6 py-10 md:px-12">
      {/* Hintergrundbild */}
      <img
        src={fahrschuleHero}
        alt="Fahrlehrer Assistent Logo"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
      />
      {/* Dunkler Verlauf für Lesbarkeit */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-slate-950/70 via-slate-950/55 to-slate-950/95" />
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />

      {/* ==================== Header ==================== */}
      <div className="relative mt-8 flex flex-col items-center md:mt-14 md:flex-row md:justify-center md:gap-8">
        {/* AutoLogo */}
        <div className="mb-6 flex justify-center md:mb-0">
          <div className="relative">
            <div className="absolute -inset-3 rounded-full bg-linear-to-r from-emerald-400 via-cyan-400 to-amber-400 opacity-50 blur-xl" />
            <div className="relative h-32 w-32 rounded-full bg-linear-to-br from-emerald-400 via-cyan-400 to-amber-400 p-[3px] shadow-xl shadow-cyan-500/30 md:h-36 md:w-36">
              <div className="h-full w-full overflow-hidden rounded-full bg-white p-2.5">
                <img
                  src={fahrschuleHero}
                  alt="Fahrlehrer Assistent Logo"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Titel */}
        <div className="flex flex-col items-center md:items-start">
          <span className="mb-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-200 backdrop-blur-sm">
            Willkommen
          </span>
          <h1 className="bg-linear-to-r from-emerald-300 via-cyan-300 to-amber-300 bg-clip-text drop-shadow-[0_2px_12px_rgba(34,211,238,0.35)] text-center text-4xl font-extrabold leading-[1.05] tracking-tight text-transparent md:text-left md:text-5xl">
            Fahrlehrer
            <br />
            Assistent
          </h1>
          <p className="mt-3 text-center text-sm text-slate-300 md:text-left">
            Bitte wählen Sie Ihren Zugang
          </p>
        </div>
      </div>

      {/* ==================== Login Buttons ==================== */}
      <div className="relative mt-12 flex flex-col items-center gap-4 md:mt-16 lg:flex-row lg:justify-center lg:gap-5">
        {/* Fahrschüler */}
        <Button
          onClick={() => navigate("/login/student")}
          className={`${loginButtonBase} bg-linear-to-br from-emerald-500/90 to-teal-600/90 hover:from-emerald-400 hover:to-teal-500 hover:shadow-emerald-500/40 focus-visible:ring-emerald-300`}
        >
          <span className={iconBadge}>
            <User size={20} />
          </span>
          <span className="min-w-0 flex-1 font-semibold leading-tight tracking-wide">
            Fahrschüler Login
          </span>
          <ChevronRight
            size={18}
            className="opacity-60 transition-transform duration-300 group-hover:translate-x-1 group-hover:opacity-100"
          />
        </Button>

        {/* Fahrlehrer */}
        <Button
          onClick={() => navigate("/login/instructor")}
          className={`${loginButtonBase} bg-linear-to-br from-cyan-500/90 to-blue-600/90 hover:from-cyan-400 hover:to-blue-500 hover:shadow-cyan-500/40 focus-visible:ring-cyan-300`}
        >
          <span className={iconBadge}>
            <GraduationCap size={20} />
          </span>
          <span className="min-w-0 flex-1 font-semibold leading-tight tracking-wide">
            Fahrlehrer Login
          </span>
          <ChevronRight
            size={18}
            className="opacity-60 transition-transform duration-300 group-hover:translate-x-1 group-hover:opacity-100"
          />
        </Button>

        {/* Büro */}
        <Button
          onClick={() => navigate("/login/office")}
          className={`${loginButtonBase} bg-linear-to-br from-amber-500/90 to-orange-600/90 hover:from-amber-400 hover:to-orange-500 hover:shadow-amber-500/40 focus-visible:ring-amber-300`}
        >
          <span className={iconBadge}>
            <Briefcase size={20} />
          </span>
          <span className="min-w-0 flex-1 font-semibold leading-tight tracking-wide">
            Büromitarbeiter Login
          </span>
          <ChevronRight
            size={18}
            className="opacity-60 transition-transform duration-300 group-hover:translate-x-1 group-hover:opacity-100"
          />
        </Button>
      </div>

      {/* ==================== Footer ==================== */}
      <div className="relative mt-auto pt-12">
        <div className="mx-auto mb-4 h-px w-full max-w-2xl bg-linear-to-r from-transparent via-white/20 to-transparent" />
        <div className="flex flex-col items-center gap-1 pb-2 text-xs font-medium md:flex-row md:justify-center md:gap-4">
          {/* Feedback */}
          <button
            type="button"
            onClick={() => setShowFeedback(true)}
            className={footerLink}
          >
            <MessageCircle size={15} />
            <span>Feedback & Hilfe</span>
          </button>

          {/* Kontakt */}
          <button
            type="button"
            onClick={() => setShowContact(true)}
            className={footerLink}
          >
            <Phone size={15} />
            <span>Kontakt aufnehmen</span>
          </button>

          {/* Über */}
          <button
            type="button"
            onClick={() => setShowAbout(true)}
            className={footerLink}
          >
            <Info size={15} />
            <span>Über die App</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full justify-center bg-slate-950">
      <div className="w-full min-h-screen overflow-hidden bg-slate-950 md:my-8 md:min-h-[calc(100vh-4rem)] md:max-w-3xl md:rounded-3xl md:border md:border-white/10 md:shadow-2xl md:shadow-cyan-500/10 lg:max-w-5xl">
        {content}
      </div>

      {showFeedback && (
        <div className={modalOverlay}>
          <div className={modalPanel}>
            <CustomFeedbackForm onClose={() => setShowFeedback(false)} />
          </div>
        </div>
      )}

      {showContact && (
        <div className={modalOverlay}>
          <div className={modalPanel}>
            <ContactCard onClose={() => setShowContact(false)} />
          </div>
        </div>
      )}

      {showAbout && (
        <div className={modalOverlay}>
          <div className={modalPanel}>
            <AboutApp onClose={() => setShowAbout(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
