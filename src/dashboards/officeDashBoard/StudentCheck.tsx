import { Button } from "@/components/button";
import { Ban, Briefcase, Plus, Save, X } from "lucide-react";
import StudentDataBox from "./StudentDataBox";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { DndContext } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import DropColumn from "./DropColumn";
import { appToast } from "@/toast/appToast.tsx";
import {
  getExamDays,
  updateExamSlot,
  updateExamSlotStatus,
} from "./officeService/OfficeService.ts";

type StudentCheckProps = {
  setActiveTab: (tab: string) => void;
  officeName: string;
  role: "office";
};

type ExamDay = {
  exam_date: string;
  exam_slots: Omit<ExamSlot, "exam_date">[] | null;
};

type ExamSlot = {
  id: string;
  student_name: string | null;
  license_class: string | null;
  instructor_name: string | null;
  exam_date: string;
  student_appointment: string | null;
  exam_time: string;
  status: string | null;
  notes: string | null;
};

type ColumnId = "check" | "blocked" | "missing" | "ready";

/* Gemeinsame Styles (Office-Stil) */
const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

const btnAmber =
  "border-amber-400/20 bg-amber-500/5 text-amber-300 hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200";

const modalOverlay =
  "fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60 space-y-3";

const modalBtn = "flex-1 rounded-xl border text-xs transition";

const labelBadge = "text-xs font-semibold text-amber-300";

const inputField =
  "h-8 w-full rounded-xl border border-white/10 bg-white/5 px-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20";

export default function StudentCheck({
  setActiveTab,
  officeName,
  role,
}: StudentCheckProps) {
  const [columns, setColumns] = useState<{
    check: ExamSlot[];
    blocked: ExamSlot[];
    missing: ExamSlot[];
    ready: ExamSlot[];
  }>({
    check: [],
    blocked: [],
    missing: [],
    ready: [],
  });

  // Schüler der gerade bearbeitet wird
  const [editingStudentDataBox, setEditingStudentDataBox] =
    useState<ExamSlot | null>(null);

  // Notiz Bearbeitung
  const [editingNoteStudent, setEditingNoteStudent] = useState<ExamSlot | null>(
    null,
  );

  async function loadAndDistributeData() {
    const { data, error } = await getExamDays(role);

    if (error) {
      appToast.warning("Fehler beim Laden der Prüfungsdaten");
      return;
    }

    // nach Status verteilen
    if (data) {
      const newColumns = {
        check: [] as ExamSlot[],
        blocked: [] as ExamSlot[],
        missing: [] as ExamSlot[],
        ready: [] as ExamSlot[],
      };

      data.forEach((day: ExamDay) => {
        if (day.exam_slots && day.exam_slots.length > 0) {
          // Nur Slots filtern, bei denen ein Schüler eingetragen ist

          const filledSlots = day.exam_slots.filter(
            (slot) => slot.student_name && slot.student_name.trim() !== "",
          );

          filledSlots.forEach((slot) => {
            const slotWithDate: ExamSlot = {
              ...slot,
              exam_date: day.exam_date,
            };

            const currentStatus = slot.status || "check";
            if (currentStatus === "blocked" || currentStatus === "red") {
              newColumns.blocked.push(slotWithDate);
            } else if (
              currentStatus === "missing" ||
              currentStatus === "orange"
            ) {
              newColumns.missing.push(slotWithDate);
            } else if (currentStatus === "ready" || currentStatus === "green") {
              newColumns.ready.push(slotWithDate);
            } else {
              newColumns.check.push(slotWithDate); // Standard / Grau
            }
          });
        }
      });

      setColumns(newColumns);
    }
  }
  useEffect(() => {
    loadAndDistributeData();
  }, []);

  //  Drag & Drop Logik inklusive Speicherung in Supabase
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const studentId = active.id.toString();
    const newColumnId = over.id.toString() as ColumnId;

    // herausfinden, in welcher Spalte der Schüler vorher war
    let oldColumnId: ColumnId | null = null;
    Object.entries(columns).forEach(([colId, students]) => {
      if (students.some((s) => s.id === studentId)) {
        oldColumnId = colId as ColumnId;
      }
    });

    if (oldColumnId === newColumnId) {
      return;
    }
    // Record ist nur eine TypeScript-Typbeschreibung
    const statusMap: Record<ColumnId, string> = {
      check: "gray",
      blocked: "red",
      missing: "orange",
      ready: "green",
    };

    const newDbStatus = statusMap[newColumnId];

    // In Supabase speichern, damit es beim Neuladen erhalten bleibt
    const updateData =
      newDbStatus === "green"
        ? {
            status: newDbStatus,
            notes: null,
          }
        : {
            status: newDbStatus,
          };

    const { error } = await updateExamSlotStatus(studentId, updateData);

    if (error) {
      appToast.warning("Fehler beim Speichern des Status!");
      return;
    }

    setColumns((prev) => {
      let movedStudent: any;

      const updatedColumns = Object.fromEntries(
        Object.entries(prev).map(([columnId, students]) => {
          const filtered = students.filter((student) => {
            if (student.id === studentId) {
              movedStudent = student;
              return false;
            }
            return true;
          });

          return [columnId, filtered];
        }),
      ) as typeof prev;

      if (movedStudent) {
        updatedColumns[newColumnId] = [
          ...updatedColumns[newColumnId],

          {
            ...movedStudent,
            status: newDbStatus,
            notes: newDbStatus === "green" ? null : movedStudent.notes,
          },
        ];
      }
      return updatedColumns;
    });

    appToast.success("Status erfolgreich aktualisiert");
  };

  const handleSaveStudent = async () => {
    if (!editingStudentDataBox) return;

    const { error } = await updateExamSlot(
      editingStudentDataBox.id,
      {
        student_name: editingStudentDataBox.student_name,
        license_class: editingStudentDataBox.license_class,
        instructor_name: editingStudentDataBox.instructor_name,
        student_appointment: editingStudentDataBox.student_appointment,
        exam_time: editingStudentDataBox.exam_time,
      },
      role,
    );

    if (error) {
      appToast.warning("Fehler beim Aktualisieren der Schülerdaten");
      return;
    }

    appToast.success("Schülerdaten gespeichert");

    // Fenster schließen
    setEditingStudentDataBox(null);

    // Daten neu laden
    loadAndDistributeData();
  };

  const handleSaveNote = async () => {
    if (!editingNoteStudent) return;

    const { error } = await updateExamSlot(
      editingNoteStudent.id,
      {
        notes: editingNoteStudent.notes,
      },
      role,
    );

    if (error) {
      appToast.warning("Fehler beim Speichern der Notiz");
      return;
    }

    appToast.success("Notiz gespeichert");

    setEditingNoteStudent(null);

    loadAndDistributeData();
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 overflow-x-hidden py-6 text-sm text-slate-200">
      {/* Header */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent px-4 py-3 text-slate-100 shadow-[0_10px_40px_-15px_rgba(251,191,36,0.35)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="relative flex w-full items-center justify-between gap-2">
          <h1 className="flex items-center gap-3 py-1 text-base font-bold tracking-tight text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-amber-500/30">
              <Briefcase size={20} />
            </span>
            Bearbeitung des Schülerstatus
          </h1>

          <p className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-amber-100">
            Mitarbeiter · {officeName}
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          onClick={() => setActiveTab("dashboard")}
          className={`${btnBase} ${btnAmber}`}
        >
          <X size={15} />
          schließen
        </Button>
      </div>

      {/* Titels */}
      <div className="grid w-full grid-cols-4 gap-2 overflow-x-hidden break-all rounded-2xl border border-amber-400/20 bg-slate-900/80 p-3 text-xs backdrop-blur">
        <h2 className="flex w-full justify-center border-r border-white/10 font-bold text-slate-200">
          Zum Überprüfen
        </h2>
        <h2 className="flex justify-center border-r border-white/10 font-bold text-rose-300">
          Antritt nicht möglich
        </h2>
        <h2 className="flex justify-center border-r border-white/10 font-bold text-amber-300">
          Einiges fehlt
        </h2>
        <h2 className="flex justify-center font-bold text-emerald-300">
          Antritt möglich
        </h2>
      </div>

      {/* Columns */}
      <DndContext onDragEnd={handleDragEnd}>
        {/* Schüler update inputs für Studentdatabox */}
        {editingStudentDataBox &&
          createPortal(
            <div className={modalOverlay}>
              <div className={modalPanel}>
                <h2 className="text-center text-sm font-bold text-amber-300">
                  Schüler bearbeiten
                </h2>

                <div className="space-y-2">
                  <label className={labelBadge}>Name:</label>
                  <input
                    className={inputField}
                    value={editingStudentDataBox.student_name ?? ""}
                    onChange={(e) =>
                      setEditingStudentDataBox({
                        ...editingStudentDataBox,
                        student_name: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className={labelBadge}>Klasse:</label>
                  <input
                    className={inputField}
                    value={editingStudentDataBox.license_class ?? ""}
                    onChange={(e) =>
                      setEditingStudentDataBox({
                        ...editingStudentDataBox,
                        license_class: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className={labelBadge}>Fahrlehrer:</label>
                  <input
                    className={inputField}
                    value={editingStudentDataBox.instructor_name ?? ""}
                    onChange={(e) =>
                      setEditingStudentDataBox({
                        ...editingStudentDataBox,
                        instructor_name: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className={labelBadge}>Uhrzeit:</label>
                  <input
                    className={`${inputField} [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-80`}
                    type="time"
                    value={editingStudentDataBox.student_appointment ?? ""}
                    onChange={(e) =>
                      setEditingStudentDataBox({
                        ...editingStudentDataBox,
                        student_appointment: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="mt-4 flex justify-end gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => setEditingStudentDataBox(null)}
                    className={`${btnBase} ${btnNeutral} ${modalBtn}`}
                  >
                    <Ban size={14} />
                    Abbrechen
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={handleSaveStudent}
                    className={`${btnBase} ${btnAmber} ${modalBtn}`}
                  >
                    <Save size={14} />
                    Speichern
                  </Button>
                </div>
              </div>
            </div>,
            document.body,
          )}

        {/* Notizen in StudentDataBox */}
        {editingNoteStudent &&
          createPortal(
            <div className={modalOverlay}>
              <div className={`${modalPanel} max-w-xs`}>
                <h2 className="text-center text-sm font-bold text-amber-300">
                  Grund eingeben
                </h2>

                <textarea
                  className="h-24 w-full resize-none rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20"
                  placeholder="etwas fehlt..."
                  value={editingNoteStudent.notes ?? ""}
                  onChange={(e) =>
                    setEditingNoteStudent({
                      ...editingNoteStudent,
                      notes: e.target.value,
                    })
                  }
                />

                <div className="mt-4 flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => setEditingNoteStudent(null)}
                    className={`${btnBase} ${btnNeutral} ${modalBtn}`}
                  >
                    <Ban size={14} />
                    Abbrechen
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={handleSaveNote}
                    className={`${btnBase} ${btnAmber} ${modalBtn}`}
                  >
                    <Save size={14} />
                    Speichern
                  </Button>
                </div>
              </div>
            </div>,
            document.body,
          )}

        {/* Spalten (Columns), denen die StudentDataBox zugewiesen wird */}
        <div className="grid w-full grid-cols-4 gap-2 overflow-y-scroll rounded-2xl border border-white/10 bg-white/[0.03] p-2 shadow-xl shadow-black/20 backdrop-blur scrollbar-none">
          {/* Spalte 1: Check */}
          <DropColumn
            id="check"
            className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-slate-800/70 p-2"
          >
            <Button
              variant="ghost"
              className="flex h-16 items-center justify-center rounded-xl border-2 border-dashed border-white/15 bg-white/[0.02] text-slate-300 hover:border-white/30 hover:bg-white/[0.06] hover:text-white"
            >
              <Plus />
            </Button>
            {columns.check.map((student) => (
              <StudentDataBox
                key={student.id}
                id={student.id}
                studentName={student.student_name}
                licenseClass={student.license_class}
                instructorName={student.instructor_name}
                examDate={student.exam_date}
                studentAppointment={student.student_appointment}
                examTime={student.exam_time}
                status={student.status}
                notes={student.notes}
                onEdit={() => setEditingStudentDataBox(student)}
                onNote={() => setEditingNoteStudent(student)}
              />
            ))}
          </DropColumn>

          {/* Spalte 2: Blocked */}
          <DropColumn
            id="blocked"
            className="flex flex-col gap-2 rounded-2xl border border-rose-400/20 bg-rose-950/35 p-2"
          >
            <Button
              variant="ghost"
              className="flex h-16 items-center justify-center rounded-xl border-2 border-dashed border-rose-400/25 bg-rose-500/5 text-rose-300 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
            >
              <Plus />
            </Button>
            {columns.blocked.map((student) => (
              <StudentDataBox
                key={student.id}
                id={student.id}
                studentName={student.student_name}
                licenseClass={student.license_class}
                instructorName={student.instructor_name}
                examDate={student.exam_date}
                studentAppointment={student.student_appointment}
                examTime={student.exam_time}
                status={student.status}
                notes={student.notes}
                onEdit={() => setEditingStudentDataBox(student)}
                onNote={() => setEditingNoteStudent(student)}
              />
            ))}
          </DropColumn>

          {/* Spalte 3: Missing */}
          <DropColumn
            id="missing"
            className="flex flex-col gap-2 rounded-2xl border border-amber-400/20 bg-amber-950/35 p-2"
          >
            <Button
              variant="ghost"
              className="flex h-16 items-center justify-center rounded-xl border-2 border-dashed border-amber-400/25 bg-amber-500/5 text-amber-300 hover:border-amber-400/40 hover:bg-amber-500/15 hover:text-amber-200"
            >
              <Plus />
            </Button>
            {columns.missing.map((student) => (
              <StudentDataBox
                key={student.id}
                id={student.id}
                studentName={student.student_name}
                licenseClass={student.license_class}
                instructorName={student.instructor_name}
                examDate={student.exam_date}
                studentAppointment={student.student_appointment}
                examTime={student.exam_time}
                status={student.status}
                notes={student.notes}
                onEdit={() => setEditingStudentDataBox(student)}
                onNote={() => setEditingNoteStudent(student)}
              />
            ))}
          </DropColumn>

          {/* Spalte 4: Ready */}
          <DropColumn
            id="ready"
            className="flex flex-col gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-950/35 p-2"
          >
            <Button
              variant="ghost"
              className="flex h-16 items-center justify-center rounded-xl border-2 border-dashed border-emerald-400/25 bg-emerald-500/5 text-emerald-300 hover:border-emerald-400/40 hover:bg-emerald-500/15 hover:text-emerald-200"
            >
              <Plus />
            </Button>
            {columns.ready.map((student) => (
              <StudentDataBox
                key={student.id}
                id={student.id}
                studentName={student.student_name}
                licenseClass={student.license_class}
                instructorName={student.instructor_name}
                examDate={student.exam_date}
                studentAppointment={student.student_appointment}
                examTime={student.exam_time}
                status={student.status}
                notes={student.notes}
                onEdit={() => setEditingStudentDataBox(student)}
                onNote={() => setEditingNoteStudent(student)}
              />
            ))}
          </DropColumn>
        </div>
      </DndContext>
    </div>
  );
}
