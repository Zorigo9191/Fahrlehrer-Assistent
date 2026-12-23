import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Briefcase, GraduationCap, User } from "lucide-react";
import { Button } from "@/components/button";
import { LoginForm } from "./LoginForm";
import fahrschuleHero from "@/assets/fahrschuleHero.png";

type Role = "student" | "instructor" | "office";

export default function LoginPage() {
  const navigate = useNavigate();
  const { role } = useParams<{ role: Role }>();

  let title = "";
  let subtitle = "";
  let titleColor = "";
  let textColor = "";
  let borderColor = "";
  let buttonColor = "";
  let hoverColor = "";
  let glowColor = "";
  let iconBg = "";
  let Icon = GraduationCap;

  switch (role) {
    case "student":
      title = "Fahrschüler Login";
      subtitle = "Deine Fahrstunden, Termine und Fortschritte";
      titleColor =
        "bg-gradient-to-r from-emerald-300 to-green-500 bg-clip-text text-transparent";
      textColor = "text-emerald-300";
      borderColor = "border-emerald-400/40";
      hoverColor = "hover:bg-emerald-500/15 hover:border-emerald-400";
      buttonColor =
        "bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white shadow-lg shadow-emerald-500/30";
      glowColor = "bg-emerald-500/25";
      iconBg = "from-emerald-400 to-green-600 shadow-emerald-500/40";
      Icon = User;
      break;

    case "instructor":
      title = "Fahrlehrer Login";
      subtitle = "Schüler, Fahrstunden und Kalender verwalten";
      titleColor =
        "bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent";
      textColor = "text-cyan-300";
      borderColor = "border-cyan-400/40";
      hoverColor = "hover:bg-cyan-500/15 hover:border-cyan-400";
      buttonColor =
        "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/30";
      glowColor = "bg-cyan-500/25";
      iconBg = "from-cyan-400 to-blue-600 shadow-cyan-500/40";
      Icon = GraduationCap;
      break;

    case "office":
      title = "Büromitarbeiter Login";
      subtitle = "Verwaltung, Anmeldungen und Abrechnung";
      titleColor =
        "bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent";
      textColor = "text-amber-300";
      borderColor = "border-amber-400/40";
      hoverColor = "hover:bg-amber-500/15 hover:border-amber-400";
      buttonColor =
        "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-lg shadow-amber-500/30";
      glowColor = "bg-amber-500/25";
      iconBg = "from-amber-400 to-orange-600 shadow-amber-500/40";
      Icon = Briefcase;
      break;

    default:
      title = "Login";
      subtitle = "Bitte melde dich an";
      titleColor = "text-white";
      textColor = "text-slate-200";
      borderColor = "border-white/20";
      hoverColor = "hover:bg-white/10";
      buttonColor = "bg-slate-700 hover:bg-slate-600 text-white";
      glowColor = "bg-slate-500/20";
      iconBg = "from-slate-500 to-slate-700 shadow-slate-500/30";
      Icon = GraduationCap;
  }

  const content = (
    <div className="relative z-10 flex h-full flex-col items-center px-6 py-10">
      {/* Header */}
      <div className="mt-6 mb-8 flex flex-col items-center text-center">
        <div
          className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br shadow-xl ${iconBg}`}
        >
          <Icon className="text-white" size={30} />
        </div>
        <h1
          className={`text-2xl font-bold tracking-tight md:text-3xl ${titleColor}`}
        >
          {title}
        </h1>
        <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
      </div>

      {/* Formular-Container */}
      <div className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-xl">
        <LoginForm buttonColor={buttonColor} role={role} />
      </div>

      {/* Footer-Container */}
      <div className="mx-auto mt-6 flex w-full max-w-md items-center justify-center pb-3">
        <Button
          onClick={() => navigate("/")}
          className={`
            flex h-12 w-full max-w-sm items-center justify-center gap-3
            rounded-xl border bg-white/5 px-5 font-medium backdrop-blur-md
            md:h-11 text-wrap transition duration-300
            ${textColor} ${borderColor} ${hoverColor}
          `}
        >
          <ArrowLeft size={18} />
          <span className="text-wrap text-xs">Zurück zur Rollenauswahl</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen w-full justify-center overflow-hidden bg-slate-950">
      {/* Hintergrundbild + Verlauf */}
      <img
        src={fahrschuleHero}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-slate-950/70 via-slate-950/85 to-slate-950" />
      <div
        className={`pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full blur-3xl ${glowColor}`}
      />

      <div
        className="
          relative w-full min-h-screen
          md:my-8 md:min-h-[calc(100vh-4rem)] md:max-w-3xl
          md:rounded-3xl md:border md:border-white/10 md:bg-slate-950/40 md:shadow-2xl md:backdrop-blur-sm
          lg:max-w-5xl
        "
      >
        {content}
      </div>
    </div>
  );
}
