import { Button } from "@/components/button";
import { List, X } from "lucide-react";

type Role = "instructor" | "office";

type ExamListHeaderProps = {
  role: Role;
  className?: string;
  instructorName: string;
  setActiveTab: (tab: string) => void;
};

/* Gemeinsame Styles */
const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

export default function ExamListHeader({
  role,
  className = "",
  instructorName,
  setActiveTab,
}: ExamListHeaderProps) {
  const isInstructor = role === "instructor";

  const bannerStyle = isInstructor
    ? "border-cyan-400/20 bg-gradient-to-br from-cyan-500/20 via-sky-500/10 to-transparent shadow-[0_10px_40px_-15px_rgba(34,211,238,0.5)]"
    : "border-amber-400/20 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent shadow-[0_10px_40px_-15px_rgba(251,191,36,0.35)]";

  const iconBoxStyle = isInstructor
    ? "bg-gradient-to-br from-cyan-400 to-sky-600 text-white shadow-lg shadow-cyan-500/30"
    : "bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-amber-500/30";

  const badgeStyle = isInstructor
    ? "border-white/10 bg-white/5 text-cyan-100"
    : "border-white/10 bg-white/5 text-amber-100";

  return (
    <div className="space-y-4">
      <div
        className={`relative w-full overflow-hidden rounded-2xl border px-4 py-3 text-slate-100 backdrop-blur ${bannerStyle} ${className}`}
      >
        <div
          className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-3xl ${
            isInstructor ? "bg-cyan-400/20" : "bg-amber-400/20"
          }`}
        />

        <div className="relative flex w-full items-center justify-between gap-2">
          <h2 className="flex items-center gap-3 py-1 text-base font-bold tracking-tight text-white">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBoxStyle}`}
            >
              <List size={20} />
            </span>
            {isInstructor
              ? "Prüfungsliste"
              : "Verwaltung aller Prüfungstermine"}
          </h2>

          {isInstructor && (
            <p
              className={`rounded-full border px-3 py-1 text-xs font-medium ${badgeStyle}`}
            >
              Fahrlehrer · {instructorName}
            </p>
          )}
        </div>
      </div>

      {isInstructor && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            onClick={() => setActiveTab("dashboard")}
            className={`${btnBase} ${btnNeutral} w-full px-4 md:w-auto`}
          >
            <X size={14} />
            Schließen
          </Button>
        </div>
      )}
    </div>
  );
}
