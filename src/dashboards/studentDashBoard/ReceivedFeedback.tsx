import { Avatar, AvatarFallback, AvatarImage } from "@/components/avatar";
import { Button } from "@/components/button";
import { ChevronRight, Lightbulb, MessageSquare, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { studentGetFeedbacks } from "../sharedStudentComponents/sharedService/SharedService.ts";
import { appToast } from "@/toast/appToast.tsx";
import type { Database } from "../../types/database.types.ts";

type ReceivedFeedbackProps = {
  setActiveTab: (tab: string) => void;
  studentId: string;
  studentName: string;
  avatarUrl: string | null;
};

type FeedbackContent = {
  verkehrsbeobachtung?: string;
  geschwindigkeit?: string;
  fahrzeugpositionierung?: string;
  kommunikation?: string;
  fahrzeugbedienung?: string;
  allgemein?: string;
};

type FeedbackWithInstructor =
  Database["public"]["Tables"]["student_feedback"]["Row"] & {
    instructors: {
      first_name: string;
    } | null;
    feedbackContent: FeedbackContent;
  };

const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold backdrop-blur transition";

const btnEmerald =
  "border-white/15 bg-white/10 text-emerald-200 hover:border-emerald-400/50 hover:bg-emerald-500/20 hover:text-white";

const modalOverlay =
  "fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-5 text-slate-200 shadow-2xl shadow-emerald-500/10 ring-1 ring-white/5";

const sectionLabel =
  "text-xs font-semibold uppercase tracking-wider text-emerald-300";

const sectionCard =
  "rounded-xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur";

export default function ReceivedFeedback({
  studentName,
  setActiveTab,
  avatarUrl,
}: ReceivedFeedbackProps) {
  const [ratedFeedback, setRatedFeedback] = useState<FeedbackWithInstructor[]>(
    [],
  );
  const [ratedFeedbackIds, setRatedFeedbackIds] = useState<number[]>([]);
  const [selectedFeedback, setSelectedFeedback] =
    useState<FeedbackWithInstructor | null>(null);

  async function fetchFeedbacks() {
    const { data, error } = await studentGetFeedbacks();

    if (error) {
      console.error("Fehler beim Laden des Feedbacks", error);
      appToast.warning("Fehler beim Laden des Feedbacks");
      return;
    }
    if (data) {
      const formattedData: FeedbackWithInstructor[] = data.map((item) => ({
        ...item,
        feedbackContent: JSON.parse(item.feedback),
      }));

      setRatedFeedback(formattedData);
    }
  }

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 overflow-x-hidden py-6 text-slate-200">
      {/* Header */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/20 via-teal-600/15 to-slate-900/80 px-4 py-3 text-slate-100 shadow-[0_10px_40px_-15px_rgba(16,185,129,0.35)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="relative flex w-full items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 py-1 text-base font-bold tracking-tight text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 ring-1 ring-white/20">
              <User size={20} />
            </span>
            Feedback zu Fahrstunden
          </h1>

          <div className="flex items-center gap-3">
            <p className="hidden rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-100 sm:block">
              {studentName}
            </p>
            <Avatar className="h-14 w-14 border-2 border-emerald-400/50 bg-slate-900/90 shadow-lg shadow-emerald-500/20">
              <AvatarImage src={avatarUrl || ""} />
              <AvatarFallback className="bg-emerald-950/80 text-emerald-300">
                <User size={18} />
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>

      {/* Schließen-Button */}
      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          onClick={() => setActiveTab("dashboard")}
          className={`${btnBase} ${btnEmerald}`}
        >
          <X size={15} />
          schließen
        </Button>
      </div>

      <div>
        {/* Kleine Feedback-Kästchen */}
        <div className="grid gap-3.5 overflow-x-hidden md:grid-cols-2 lg:grid-cols-3">
          {ratedFeedback.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-slate-400 backdrop-blur">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15">
                <MessageSquare className="h-6 w-6 text-emerald-300" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-200">
                Kein Feedback vorhanden
              </p>
            </div>
          ) : (
            ratedFeedback.map((feedback) => {
              const isRated = ratedFeedbackIds.includes(feedback.id);

              return (
                <div
                  key={feedback.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedFeedback(feedback)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedFeedback(feedback);
                    }
                  }}
                  className="group relative flex cursor-pointer flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-emerald-400/25 bg-slate-900/80 p-3.5 text-sm text-slate-200 shadow-lg shadow-black/30 backdrop-blur transition hover:border-emerald-400/50 hover:bg-emerald-500/10"
                >
                  <div className="flex items-start justify-between gap-2 pr-6">
                    <strong className="flex items-start gap-1.5 text-xs font-bold text-white">
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300 transition-transform group-hover:translate-x-0.5" />
                      <span>
                        Feedback vom{" "}
                        {feedback.created_at
                          ? new Date(feedback.created_at).toLocaleDateString(
                              "de-DE",
                              {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              },
                            )
                          : "Unbekannt"}
                      </span>
                    </strong>

                    <button
                      type="button"
                      aria-label="Feedback markieren"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRatedFeedbackIds((prev) =>
                          isRated
                            ? prev.filter((id) => id !== feedback.id)
                            : [...prev, feedback.id],
                        );
                      }}
                      className={`absolute right-3 top-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition ${
                        isRated
                          ? "border-amber-400/50 bg-amber-500/20 text-amber-300"
                          : "border-white/15 bg-white/5 text-slate-400 hover:border-emerald-400/40 hover:bg-emerald-500/15 hover:text-emerald-200"
                      }`}
                    >
                      <Lightbulb
                        className={`h-4 w-4 ${
                          isRated ? "fill-amber-300 text-amber-300" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex w-full items-center justify-between gap-2 border-t border-white/10 pt-2 text-xs text-slate-300">
                    <div className="flex min-w-0 gap-1">
                      <span className="font-semibold text-emerald-300">
                        F-lehrer:
                      </span>
                      <span className="truncate">
                        {feedback.instructors?.first_name || "Unbekannt"}
                      </span>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <span className="font-semibold text-emerald-300">
                        Kl:
                      </span>
                      <span>{feedback.license_class}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Feedback AnzeigeForm */}
        {selectedFeedback &&
          createPortal(
            <div className={modalOverlay}>
              <div className={modalPanel}>
                {/* Header */}
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                    <span className="h-4 w-1 rounded-full bg-gradient-to-b from-emerald-400 to-teal-500" />
                    <span>Feedback vom:</span>
                    <span className="text-white">
                      {selectedFeedback.created_at
                        ? new Date(
                            selectedFeedback.created_at,
                          ).toLocaleDateString("de-DE", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })
                        : "Unbekannt"}
                    </span>
                  </h2>

                  <button
                    type="button"
                    onClick={() => setSelectedFeedback(null)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="flex max-h-[65vh] flex-col gap-3 overflow-y-auto pr-1 text-sm">
                  <div className={sectionCard}>
                    <h3 className={sectionLabel}>Verkehrsbeobachtung:</h3>
                    <p className="mt-1.5 text-xs text-slate-200">
                      {selectedFeedback.feedbackContent.verkehrsbeobachtung ||
                        "kein Eintrag"}
                    </p>
                  </div>

                  <div className={sectionCard}>
                    <h3 className={sectionLabel}>Geschwindigkeit</h3>
                    <p className="mt-1.5 text-xs text-slate-200">
                      {selectedFeedback.feedbackContent.geschwindigkeit ||
                        "kein Eintrag"}
                    </p>
                  </div>

                  <div className={sectionCard}>
                    <h3 className={sectionLabel}>Fahrzeugpositionierung</h3>
                    <p className="mt-1.5 text-xs text-slate-200">
                      {selectedFeedback.feedbackContent
                        .fahrzeugpositionierung || "kein Eintrag"}
                    </p>
                  </div>

                  <div className={sectionCard}>
                    <h3 className={sectionLabel}>Kommunikation</h3>
                    <p className="mt-1.5 text-xs text-slate-200">
                      {selectedFeedback.feedbackContent.kommunikation ||
                        "kein Eintrag"}
                    </p>
                  </div>

                  <div className={sectionCard}>
                    <h3 className={sectionLabel}>Fahrzeugbedienung</h3>
                    <p className="mt-1.5 text-xs text-slate-200">
                      {selectedFeedback.feedbackContent.fahrzeugbedienung ||
                        "kein Eintrag"}
                    </p>
                  </div>

                  <div className={sectionCard}>
                    <h3 className={sectionLabel}>Allgemein</h3>
                    <p className="mt-1.5 text-xs text-slate-200">
                      {selectedFeedback.feedbackContent.allgemein ||
                        "kein Eintrag"}
                    </p>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )}
      </div>
    </div>
  );
}
