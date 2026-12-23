import ExamCard from "./ExamCard";
import ExamListHeader from "./ExamListHeader";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "../../components/button.tsx";
import { Ban, Pencil, Save, Trash2, X, Plus } from "lucide-react";
import { appToast } from "@/toast/appToast.tsx";
import { Input } from "../../components/input.tsx";
import {
  deleteExamDay,
  getExamDays,
  updateExamDate,
  createExamSlot,
  deleteExamSlot,
} from "./../officeDashBoard/officeService/OfficeService.ts";
import type { Status } from "../../components/statusLights.tsx";

type Role = "instructor" | "office";

type ExamListProps = {
  setActiveTab: (tab: string) => void;
  role: Role;
  showActions?: boolean;
  refreshTrigger?: number;
  instructorName: string;
};

/* Gemeinsame Styles */
const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

const btnRose =
  "border-rose-400/20 bg-rose-500/5 text-rose-300 hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200";

const modalOverlay =
  "fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "w-80 rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60";

const modalBtn = "flex-1 rounded-xl border text-xs transition";

const labelBadge =
  "w-24 shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300";

export default function ExamList({
  role,
  showActions = false,
  instructorName,
  setActiveTab,
  refreshTrigger = 0,
}: ExamListProps) {
  const isInstructor = role === "instructor";

  const textColor = isInstructor ? "text-cyan-300" : "text-amber-300";
  const borderColor = isInstructor
    ? "border-cyan-400/20"
    : "border-amber-400/20";

  const activeDayStyle = isInstructor
    ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200 shadow-lg shadow-cyan-500/10"
    : "border-amber-400/60 bg-amber-500/15 text-amber-200 shadow-lg shadow-amber-500/10";

  const inactiveDayStyle =
    "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06] hover:text-white";

  const actionIconHover = isInstructor
    ? "text-slate-400 hover:text-cyan-300"
    : "text-slate-400 hover:text-amber-300";

  const btnRole = isInstructor
    ? "border-cyan-400/20 bg-cyan-500/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
    : "border-amber-400/20 bg-amber-500/5 text-amber-300 hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200";

  const fieldFocus = isInstructor
    ? "focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
    : "focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20";

  const editField = `h-8 flex-1 rounded-xl border border-white/10 bg-white/5 px-2.5 text-xs text-slate-100 outline-none transition ${fieldFocus} [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-80`;

  const [examDays, setExamDays] = useState<any[]>([]);
  const [activeDayId, setActiveDayId] = useState<string | null>(null);

  const [showDeleteDialog, setShowDeleteDialog] = useState<string | null>(null);
  const [editDayId, setEditDayId] = useState<string | null>(null);

  const [newDate, setNewDate] = useState("");
  const [newLicense, setNewLicense] = useState("");
  const [slotCount, setSlotCount] = useState("");

  async function loadExamData() {
    const { data } = await getExamDays(role);

    if (data) {
      setExamDays(data ?? []);
      if (data.length > 0 && !activeDayId) {
        setActiveDayId(data[0].id);
      }
    }
  }

  useEffect(() => {
    loadExamData();
  }, [refreshTrigger]);

  const activeDay = examDays.find((day) => day.id === activeDayId);
  const activeSlots = activeDay?.exam_slots || [];

  const handleAddSlotToDay = async (dayId: string, licenseClass: string) => {
    const payload = {
      exam_day_id: dayId,
      exam_time: "Neu",
      license_class: licenseClass || "B",
      status: "gray" as Status,
    };

    const { error } = await createExamSlot(payload);

    if (error) {
      appToast.error("Fehler beim Erstellen des Slots!");
      return;
    }

    appToast.success("Neuer Slot hinzugefügt!");
    await loadExamData();
  };

  const handleUpdateExamDate = async () => {
    if (!editDayId) return;

    const currentDay = examDays.find((day) => day.id === editDayId);

    const oldSlotCount = currentDay?.exam_slots?.length ?? 0;
    const newSlotCount = Number(slotCount);

    // Prüfungstag aktualisieren
    const { error } = await updateExamDate(editDayId, {
      exam_date: newDate,
      license_class: newLicense,
      slots: Number(slotCount),
    });

    if (error) {
      console.error("SUPABASE FEHLER DETAILS:", error);
      appToast.error("Fehler beim Aktualisieren des Tages!");
      return;
    }

    appToast.success("Prüfungstag wurde aktualisiert");

    // Wenn mehr Plätze
    if (newSlotCount > oldSlotCount) {
      const difference = newSlotCount - oldSlotCount;

      for (let i = 0; i < difference; i++) {
        await createExamSlot({
          exam_day_id: editDayId,
          exam_time: "Neu",
          license_class: newLicense || "B",
          status: "gray" as Status,
        });
      }
    }

    // Wenn weniger Plätze
    if (newSlotCount < oldSlotCount) {
      const difference = oldSlotCount - newSlotCount;

      const slotsToDelete = currentDay.exam_slots.slice(-difference);
      for (const slot of slotsToDelete) {
        await deleteExamSlot(slot.id);
      }
    }

    setEditDayId(null);
    setNewDate("");
    setNewLicense("");
    setSlotCount("");

    await loadExamData();
  };

  const handleDeleteExamDay = async (dayId: string) => {
    const { error } = await deleteExamDay(dayId);

    if (error) {
      appToast.error("Fehler beim Löschen!");
      return;
    }

    setShowDeleteDialog(null);
    await loadExamData();
    appToast.delete("Prüfungstag wurde gelöscht");
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 overflow-x-hidden py-6">
      <ExamListHeader
        role={role}
        setActiveTab={setActiveTab}
        instructorName={instructorName}
      />

      {/* Prüfungstage */}
      <div className="flex flex-wrap gap-2.5">
        {examDays.map((day) => {
          const formattedDate = new Date(day.exam_date).toLocaleDateString(
            "de-DE",
            {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            },
          );
          const slotsLength = day.exam_slots ? day.exam_slots.length : 0;
          const isSelected = activeDayId === day.id;

          return (
            <div
              key={day.id}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition backdrop-blur ${
                isSelected ? activeDayStyle : inactiveDayStyle
              }`}
            >
              {showActions && (
                <button
                  type="button"
                  onClick={() => setShowDeleteDialog(day.id)}
                  className={`cursor-pointer rounded-md p-0.5 transition ${actionIconHover}`}
                  aria-label="Prüfungstag löschen"
                >
                  <X size={15} />
                </button>
              )}

              {showActions && (
                <button
                  type="button"
                  onClick={() => {
                    setEditDayId(day.id);
                    setNewDate(day.exam_date);
                    setNewLicense(day.license_class);
                    setSlotCount(day.slots ?? "");
                  }}
                  className={`cursor-pointer rounded-md p-0.5 transition ${actionIconHover}`}
                  aria-label="Prüfungstag bearbeiten"
                >
                  <Pencil size={14} />
                </button>
              )}

              {showActions && (
                <button
                  type="button"
                  onClick={() => handleAddSlotToDay(day.id, day.license_class)}
                  className={`cursor-pointer rounded-md p-0.5 transition ${actionIconHover}`}
                  aria-label="Slot hinzufügen"
                >
                  <Plus size={15} />
                </button>
              )}

              <Button
                variant="ghost"
                onClick={() => setActiveDayId(day.id)}
                className="flex h-auto items-center gap-1.5 p-0 text-xs font-semibold text-inherit hover:bg-transparent hover:text-inherit"
              >
                <span>{formattedDate}</span>
                <span className={textColor}>({day.license_class})</span>
                <span className="text-slate-400">({slotsLength} Plätze)</span>
              </Button>

              {showDeleteDialog === day.id &&
                createPortal(
                  <div className={modalOverlay}>
                    <div
                      className={`${modalPanel} flex flex-col items-center text-center`}
                    >
                      <h2 className="text-sm font-bold text-rose-300">
                        Datum löschen?
                      </h2>

                      <p className="mt-2 text-xs text-slate-400">
                        Möchtest du wirklich diesen Prüfungstag löschen?
                      </p>

                      <span className="mt-3 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200">
                        {formattedDate}
                      </span>

                      <div className="mt-5 flex w-full gap-3">
                        <Button
                          variant="ghost"
                          onClick={() => setShowDeleteDialog(null)}
                          className={`${btnBase} ${btnNeutral} ${modalBtn}`}
                        >
                          <Ban size={14} />
                          Abbrechen
                        </Button>

                        <Button
                          variant="ghost"
                          onClick={() => handleDeleteExamDay(day.id)}
                          className={`${btnBase} ${btnRose} ${modalBtn}`}
                        >
                          <Trash2 size={14} />
                          Löschen
                        </Button>
                      </div>
                    </div>
                  </div>,
                  document.body,
                )}

              {editDayId === day.id &&
                createPortal(
                  <div className={modalOverlay}>
                    <div className={modalPanel}>
                      <h2
                        className={`text-center text-sm font-bold ${textColor}`}
                      >
                        Datum bearbeiten?
                      </h2>

                      <div className="mt-4 space-y-2.5">
                        <div className="flex items-center gap-2">
                          <span className={labelBadge}>Datum</span>
                          <Input
                            type="date"
                            className={editField}
                            value={newDate}
                            onChange={(e) => setNewDate(e.target.value)}
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={labelBadge}>Klassen</span>
                          <Input
                            className={editField}
                            value={newLicense}
                            onChange={(e) => setNewLicense(e.target.value)}
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={labelBadge}>Slots</span>
                          <Input
                            className={editField}
                            value={slotCount}
                            onChange={(e) => setSlotCount(e.target.value)}
                            placeholder="Anzahl"
                          />
                        </div>
                      </div>

                      <div className="mt-5 flex gap-3">
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setEditDayId(null);
                            setNewDate("");
                            setNewLicense("");
                            setSlotCount("");
                          }}
                          className={`${btnBase} ${btnNeutral} ${modalBtn}`}
                        >
                          <Ban size={14} />
                          Abbrechen
                        </Button>

                        <Button
                          variant="ghost"
                          onClick={handleUpdateExamDate}
                          className={`${btnBase} ${btnRole} ${modalBtn}`}
                        >
                          <Save size={14} />
                          Speichern
                        </Button>
                      </div>
                    </div>
                  </div>,
                  document.body,
                )}
            </div>
          );
        })}
      </div>

      {/* Slots-Container */}
      <div
        className={`flex flex-col gap-4 rounded-2xl border bg-white/[0.03] p-4 shadow-xl shadow-black/20 backdrop-blur ${borderColor}`}
      >
        {activeSlots.length > 0 ? (
          activeSlots.map((slot: any) => (
            <ExamCard
              key={slot.id}
              role={role === "instructor" ? "instructor" : "office"}
              exam={slot}
              onChanged={loadExamData}
            />
          ))
        ) : (
          <p className="py-6 text-center text-xs font-medium text-slate-400">
            Keine Slots für diesen Tag vorhanden.
          </p>
        )}
      </div>
    </div>
  );
}
