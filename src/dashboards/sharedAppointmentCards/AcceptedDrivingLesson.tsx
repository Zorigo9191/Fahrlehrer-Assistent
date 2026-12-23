import { Button } from "@/components/button";
import {
  Bike,
  CalendarDays,
  CalendarX2,
  Car,
  ChevronDown,
  GraduationCap,
  IdCard,
  Timer,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { appToast } from "@/toast/appToast.tsx";
import type { Database } from "../../types/database.types.ts";
import { AcceptedLessons } from "../studentDashBoard/studenDashboardService/StudentDashService.ts";

type AvailableLessonsRow =
  Database["public"]["Tables"]["available_lessons"]["Row"] & {
    instructors: Database["public"]["Tables"]["instructors"]["Row"];
  };

type Role = "student" | "instructor";
type Page = "default" | "hidden";

type AcceptedLessonAppointmentProps = {
  role: Role;
  variant?: Page;
  studentId: string;
  refreshCount: number;
};

/* Gemeinsame Styles */
const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

export default function AcceptedDrivingLesson({
  role,
  studentId,
  variant = "default",
  refreshCount,
}: AcceptedLessonAppointmentProps) {
  const [openStates, setOpenStates] = useState<Record<number, boolean>>({});

  const [acceptedLessons, setAcceptedLessons] = useState<AvailableLessonsRow[]>(
    [],
  );

  let titleColor = "";
  let textColor = "";
  let borderColor = "";
  let emptyBg = "";
  let btnRole = "";

  switch (role) {
    case "student":
      titleColor = "text-emerald-300";
      textColor = "text-emerald-300";
      borderColor = "border-emerald-400/20";
      emptyBg = "bg-emerald-500/10 ring-emerald-400/30";
      btnRole =
        "border-emerald-400/20 bg-emerald-500/5 text-emerald-300 hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200";
      break;

    case "instructor":
      titleColor = "text-cyan-300";
      textColor = "text-cyan-300";
      borderColor = "border-cyan-400/20";
      emptyBg = "bg-cyan-500/10 ring-cyan-400/30";
      btnRole =
        "border-cyan-400/20 bg-cyan-500/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200";
      break;

    default:
      titleColor = "text-slate-100";
      textColor = "text-slate-200";
      borderColor = "border-white/10";
      emptyBg = "bg-white/5 ring-white/20";
      btnRole =
        "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";
  }

  async function getAcceptedLessons(studentId: string) {
    if (!studentId || studentId === undefined) {
      return;
    }
    const { data, error } = await AcceptedLessons(studentId);

    if (error) {
      console.error("Fehler beim Laden der angenommennen Fahrstuden!", error);
      appToast.error("Fehler beim Laden der angenommennen Fahrstuden!");
      return;
    }

    setAcceptedLessons(data ?? []);
  }

  useEffect(() => {
    getAcceptedLessons(studentId);
  }, [studentId, refreshCount]);

  const toggleOpen = (id: number) => {
    setOpenStates((prev) => ({
      ...prev,
      [id]: !prev[id], // ! negiert einen Boolean.
    }));
  };

  return (
    <div
      className={`w-full rounded-2xl border bg-white/[0.03] p-4 shadow-xl shadow-black/20 backdrop-blur ${borderColor}`}
    >
      <div className="min-h-80 rounded-lg">
        {acceptedLessons.length === 0 ? (
          <div className="flex min-h-80 flex-col items-center justify-center text-center text-sm text-slate-400">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full ring-1 ${emptyBg}`}
            >
              <CalendarX2 className={`h-6 w-6 ${textColor}`} />
            </div>

            <p className="mt-3 text-xs font-medium text-slate-400">
              Keine Fahrstunde angenommen
            </p>
          </div>
        ) : (
          acceptedLessons.map((lesson) => {
            const isOpen = !!openStates[lesson.id];

            return (
              <div
                key={lesson.id}
                className="mb-4 border-b border-white/10 pb-4 last:mb-0 last:border-none last:pb-0"
              >
                {role === "student" && variant === "hidden" && (
                  <>
                    <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <h4
                        className={`flex flex-col gap-2 text-sm font-bold sm:flex-row sm:items-center ${titleColor}`}
                      >
                        <label className="flex items-center gap-2">
                          <CalendarDays className={textColor} size={16} />
                          <p className="text-xs text-slate-400">Datum:</p>
                        </label>

                        <span className="ml-7 text-xs font-semibold text-slate-100 sm:ml-0">
                          {lesson.lesson_date},{" "}
                          {lesson.lesson_time?.slice(0, 5)} Uhr
                        </span>
                      </h4>
                      <Button
                        variant="ghost"
                        onClick={() => toggleOpen(lesson.id)}
                        className={`${btnBase} ${btnRole}`}
                      >
                        <ChevronDown
                          size={14}
                          className={`transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                        Details ansehen
                      </Button>
                    </div>

                    {isOpen && (
                      <div className="mt-2 space-y-3 rounded-xl border border-white/5 bg-white/[0.04] p-4 text-xs text-slate-200 transition">
                        <div className="flex items-center gap-2">
                          <CalendarDays className={textColor} size={16} />

                          <span className="flex gap-1">
                            Fahrstunde am -
                            <strong className="text-slate-100">
                              {lesson.lesson_date},{" "}
                              {lesson.lesson_time?.slice(0, 5)} Uhr
                            </strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <User className={textColor} size={16} />

                          <span className="flex gap-1">
                            Status -
                            <strong className="text-slate-100">
                              {lesson.status === "vergeben"
                                ? " von dir gebucht"
                                : lesson.status}
                            </strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <GraduationCap className={textColor} size={16} />

                          <span>
                            Fahrlehrer -
                            <strong className="text-slate-100">
                              {" "}
                              {lesson.instructors.first_name}
                            </strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Timer className={textColor} size={16} />

                          <span>
                            Dauer -
                            <strong className="text-slate-100">
                              {" "}
                              {lesson.duration_minutes}
                            </strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <IdCard className={textColor} size={16} />

                          <span className="flex items-center gap-2">
                            {["AM", "A1", "A2", "A"].includes(
                              lesson.license_class,
                            ) ? (
                              <Bike className={textColor} size={16} />
                            ) : (
                              <Car className={textColor} size={16} />
                            )}
                            <span>
                              Kategorie -
                              <strong className="text-slate-100">
                                {" "}
                                {lesson.license_class}
                              </strong>
                            </span>
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
