import { Avatar, AvatarFallback, AvatarImage } from "@/components/avatar";
import { Button } from "@/components/button";
import { CalendarCheck, User, X } from "lucide-react";

import { useEffect, useState } from "react";
import ExamCard from "../sharedExamLists/ExamCard.tsx";
import type { Database } from "../../types/database.types.ts";
import { getExamAppointments } from "./studenDashboardService/StudentDashService.ts";
import { appToast } from "@/toast/appToast.tsx";

type ExamSlots = Database["public"]["Tables"]["exam_slots"]["Row"] & {
  exam_days: { exam_date: string };
};

type ExamAppointmentsProps = {
  setActiveTab: (tab: string) => void;
  studentId: string;
  avatarUrl: string | null;
  studentName: string;
};

const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold backdrop-blur transition";

const btnEmerald =
  "border-white/15 bg-white/10 text-emerald-200 hover:border-emerald-400/50 hover:bg-emerald-500/20 hover:text-white";

export default function ExamAppointment({
  setActiveTab,
  studentId,
  avatarUrl,
  studentName,
}: ExamAppointmentsProps) {
  const [examSlot, setExamSlot] = useState<ExamSlots[]>([]);

  async function getExamSlotsForThisStudent() {
    const { data, error } = await getExamAppointments();

    if (error) {
      console.error("Fehler beim laden der Prüfungstermine!", error);
      appToast.error("Fehler beim laden der Prüfungstermine!");
      return;
    }
    if (data) {
      setExamSlot(data ?? []);
    }
  }

  useEffect(() => {
    getExamSlotsForThisStudent();
  }, [studentId]);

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
            Prüfungstermine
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

      <div className="flex min-h-90 flex-col gap-4">
        {examSlot.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-slate-400 backdrop-blur">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15">
              <CalendarCheck className="h-6 w-6 text-emerald-300" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-200">
              Keine Prüfungstermine vorhanden.
            </p>
          </div>
        ) : (
          examSlot.map((exam) => (
            <ExamCard
              key={exam.id}
              role="student"
              exam={exam}
              date={exam.exam_days.exam_date}
              onChanged={getExamSlotsForThisStudent}
            />
          ))
        )}
      </div>
    </div>
  );
}
