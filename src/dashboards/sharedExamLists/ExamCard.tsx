import { Button } from "@/components/button";
import Statuslight, { type Status } from "@/components/statusLights";
import {
  Zap,
  Pencil,
  Trash2,
  Clock,
  Car,
  Bike,
  Save,
  Ban,
  GraduationCap,
  UserRound,
  IdCard,
  MessageSquareText,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { Input } from "../../components/input.tsx";
import {
  deleteExamSlot,
  updateExamSlot,
  createExamSlot,
} from "../officeDashBoard/officeService/OfficeService.ts";
import { appToast } from "@/toast/appToast.tsx";
import type { Database } from "@/types/database.types.ts";
import { getStudents } from "../studentDashBoard/studenDashboardService/StudentDashService.ts";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../components/command.tsx";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/popover.tsx";

type ExamSlots = Database["public"]["Tables"]["exam_slots"]["Row"];

const styles = {
  instructor: {
    text: "text-cyan-300",
    label: "text-cyan-300",
    border: "border-cyan-400/25",
    hover: "hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200",
    actionBg: "bg-cyan-500/5",
    textXs: "text-xs",
    textColor: "text-slate-100",
    examCardBorder:
      "border-cyan-400/25 bg-slate-900/80 shadow-cyan-500/10 hover:border-cyan-400/45",
  },
  office: {
    text: "text-amber-300",
    label: "text-amber-300",
    border: "border-amber-400/25",
    hover:
      "hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200",
    actionBg: "bg-amber-500/5",
    textXs: "text-xs",
    textColor: "text-slate-100",
    examCardBorder:
      "border-amber-400/25 bg-slate-900/80 shadow-amber-500/10 hover:border-amber-400/45",
  },
  student: {
    text: "text-emerald-300",
    label: "text-emerald-300",
    border: "border-emerald-400/25",
    hover:
      "hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200",
    actionBg: "bg-emerald-500/5",
    textXs: "text-xs",
    textColor: "text-slate-100",
    examCardBorder:
      "border-emerald-400/25 bg-slate-900/80 shadow-emerald-500/10 hover:border-emerald-400/45",
  },
};

const inputCompact =
  "h-7 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition focus-visible:border-amber-400/60 focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-amber-400/20";

const modalOverlay =
  "fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60";

type ExamCardProps = {
  role: "instructor" | "office" | "student";
  exam: ExamSlots;
  onChanged: () => void;
  date?: string;
};

type Student = {
  id: string;
  full_name: string;
};

const licenseClasses = [
  { value: "B197", type: "car" },
  { value: "B78", type: "car" },
  { value: "B", type: "car" },
  { value: "BE", type: "car" },
  { value: "AM", type: "bike" },
  { value: "A1", type: "bike" },
  { value: "A2", type: "bike" },
  { value: "A", type: "bike" },
];

export default function ExamCard({
  role,
  exam,
  onChanged,
  date,
}: ExamCardProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);
  // Der aktuell ausgewählte Schüler
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(
    exam.student_id && exam.student_name
      ? {
          id: exam.student_id,
          full_name: exam.student_name,
        }
      : null,
  );

  const [editing, setEditing] = useState(false);

  const [examAppointment, setExamAppointment] = useState(
    exam.exam_time ?? "08:00",
  );

  const [instructorName, setInstructorName] = useState(
    exam.instructor_name ?? "",
  );

  const [selectedClass, setSelectedClass] = useState(exam.license_class ?? "");

  const selectedLicense = licenseClasses.find(
    (license) => license.value === selectedClass,
  );

  // --------------------------------------------------
  // STUDENTS LADEN
  // --------------------------------------------------

  async function getStudentIdAndName() {
    const { data, error } = await getStudents();

    if (error) {
      console.error("Fehler beim Laden von Id und Name des Schülers", error);
      appToast.warning("Fehler beim Laden von Id und Name des Schülers");
      return;
    }

    if (data) {
      setStudents(data);
    }
  }

  useEffect(() => {
    getStudentIdAndName();
  }, []);

  async function saveExam() {
    // ================================================
    // NEUEN PRÜFUNGSPLATZ ERSTELLEN
    // ================================================

    if (exam?.id?.startsWith("dummy-")) {
      const { error } = await createExamSlot({
        exam_day_id: exam.exam_day_id,
        exam_time: examAppointment || "08:00",
        student_appointment: examAppointment,
        student_id: selectedStudent?.id ?? null,
        student_name: selectedStudent?.full_name ?? "",
        instructor_name: instructorName,
        license_class: selectedClass,
      });

      if (error) {
        console.log("Fehler beim Erstellen des neuen Platzes:", error);
        appToast.error("Fehler beim Erstellen des Prüfungsplatzes");
        return;
      }

      appToast.success("Prüfungsplatz erfolgreich erstellt");
    } else {
      if (!selectedStudent || !instructorName) {
        appToast.warning("Bitte die Namen vollständig ausfüllen!");
        return;
      }

      // ================================================
      // BESTEHENDEN PRÜFUNGSPLATZ UPDATE
      // ================================================

      const { error } = await updateExamSlot(
        exam.id,
        {
          student_id: selectedStudent.id,
          student_appointment: examAppointment,
          student_name: selectedStudent.full_name,
          instructor_name: instructorName,
          license_class: selectedClass,
          // status: "gray",
        },
        role as "instructor" | "office",
      );

      if (error) {
        console.error("Fehler beim Update:", error);
        appToast.error("Fehler beim Speichern");
        return;
      }

      appToast.success("Erfolgreich gespeichert");
    }

    setEditing(false);
    onChanged();
  }

  // --------------------------------------------------
  // LÖSCHEN
  // --------------------------------------------------

  async function handleDelete() {
    if (exam?.id?.startsWith("dummy-")) {
      onChanged();
      return;
    }

    const { error } = await deleteExamSlot(exam.id);

    if (error) {
      console.error("Fehler beim Löschen:", error);
      appToast.error("Fehler beim Löschen des Platzes");
      return;
    }

    appToast.delete("Prüfungsplatz gelöscht");

    onChanged();
  }

  // --------------------------------------------------
  // ABBRECHEN
  // --------------------------------------------------

  function handleCancel() {
    if (exam.id.startsWith("dummy-")) {
      onChanged();
      return;
    }

    setExamAppointment(exam.student_appointment ?? exam.exam_time ?? "08:00");

    setSelectedStudent(
      exam.student_id && exam.student_name
        ? {
            id: exam.student_id,
            full_name: exam.student_name,
          }
        : null,
    );

    setInstructorName(exam.instructor_name ?? "");

    setSelectedClass(exam.license_class ?? "B197");

    setEditing(false);
  }

  // --------------------------------------------------
  // JSX
  // --------------------------------------------------

  return (
    <div
      className={`overflow-hidden rounded-2xl border p-4 text-slate-200 shadow-lg backdrop-blur transition ${styles[role].examCardBorder}`}
    >
      {/* HEADER */}

      <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-400/25 bg-amber-500/10 text-amber-300">
            <Zap size={15} />
          </span>
          <h2 className={`text-sm font-bold ${styles[role].text}`}>Termin</h2>
          {/* Date kommt von examAppointment (getExamSlots) */}
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
            {date
              ? new Date(date).toLocaleDateString("de-DE", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
              : ""}
          </span>
        </div>
        <div>
          <Statuslight status={exam.status as Status} />
        </div>
      </div>

      {/* CONTENT */}

      <div className="flex flex-col flex-wrap gap-2.5 md:flex-row md:items-center md:gap-4">
        {/* UHRZEIT + SCHÜLER */}

        <div className="flex flex-col gap-2.5 font-semibold md:flex-row md:items-center md:gap-4">
          {/* UHRZEIT */}

          <div className="flex items-center gap-2">
            <Clock className={styles[role].text} size={16} />
            <label className={`${styles[role].label} ${styles[role].textXs}`}>
              Uhr:
            </label>

            {editing ? (
              <Input
                value={examAppointment}
                onChange={(e) => setExamAppointment(e.target.value)}
                placeholder="Uhrzeit wählen"
                className={`${inputCompact} w-20`}
              />
            ) : (
              <span
                className={`${styles[role].textXs} ${styles[role].textColor}`}
              >
                {exam.student_appointment || exam.exam_time || "08:00"}
              </span>
            )}
          </div>

          {/* SCHÜLER */}

          <div className="flex items-center gap-2 text-xs font-semibold">
            <UserRound className={styles[role].text} size={16} />

            <label className={`${styles[role].label} ${styles[role].textXs}`}>
              Schüler:
            </label>

            {editing ? (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    role="combobox"
                    className="h-7 w-44 justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-slate-100 hover:border-amber-400/40 hover:bg-white/10 hover:text-white"
                  >
                    <span className="truncate">
                      {selectedStudent?.full_name ?? "Schüler auswählen..."}
                    </span>

                    <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-60" />
                  </Button>
                </PopoverTrigger>

                <PopoverContent className="z-[9999] w-56 rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl">
                  <Command className="bg-white text-slate-900">
                    <CommandInput
                      placeholder="Schüler suchen..."
                      className="text-xs text-slate-900 placeholder:text-slate-500"
                    />

                    <CommandList className="bg-white text-slate-900">
                      <CommandEmpty className="py-3 text-center text-xs text-slate-500">
                        Kein Schüler gefunden.
                      </CommandEmpty>

                      <CommandGroup>
                        {students.map((student) => (
                          <CommandItem
                            key={student.id}
                            value={student.full_name}
                            onSelect={() => {
                              setSelectedStudent(student); // hier speichere den Schüler im State
                            }}
                            className="cursor-pointer text-xs text-slate-900 data-[selected=true]:bg-slate-100 data-[selected=true]:text-slate-900"
                          >
                            <Check
                              className={`mr-2 h-4 w-4 text-slate-900 ${
                                selectedStudent?.id === student.id
                                  ? "opacity-100"
                                  : "opacity-0"
                              }`}
                            />

                            {student.full_name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            ) : (
              <span
                className={`${styles[role].textXs} ${styles[role].textColor}`}
              >
                {exam.student_name || "..."}
              </span>
            )}
          </div>
        </div>

        {/* FAHRLEHRER + KLASSE */}

        <div className="flex flex-col gap-2.5 text-xs font-semibold md:flex-row md:items-center md:gap-4">
          {/* KLASSE */}

          <div className="flex items-center gap-2">
            <IdCard className={styles[role].text} size={16} />
            {selectedLicense?.type === "bike" ? (
              <Bike className={styles[role].text} size={16} />
            ) : (
              <Car className={styles[role].text} size={16} />
            )}

            <label className={`${styles[role].label} ${styles[role].textXs}`}>
              Klasse:
            </label>

            {editing ? (
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="h-7 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-slate-100 outline-none transition focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20"
              >
                <option value="" className="bg-white text-slate-900">
                  -
                </option>

                {licenseClasses.map((category) => (
                  <option
                    key={category.value}
                    value={category.value}
                    className="bg-white text-slate-900"
                  >
                    {category.value}
                  </option>
                ))}
              </select>
            ) : (
              <span
                className={`${styles[role].textXs} ${styles[role].textColor}`}
              >
                {exam.license_class || "..."}
              </span>
            )}
          </div>
          {/* FAHRLEHRER */}

          <div className="flex items-center gap-2">
            <GraduationCap className={styles[role].text} size={16} />

            <label className={`${styles[role].label} ${styles[role].textXs}`}>
              Fahrlehrer:
            </label>

            {editing ? (
              <Input
                value={instructorName}
                onChange={(e) => setInstructorName(e.target.value)}
                placeholder="..."
                className={`${inputCompact} w-44`}
              />
            ) : (
              <span
                className={`${styles[role].textXs} ${styles[role].textColor}`}
              >
                {exam.instructor_name || "..."}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* BUTTONS */}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
        {editing ? (
          <>
            <Button
              variant="ghost"
              onClick={saveExam}
              className={`flex h-8 w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition sm:w-44 ${styles[role].border} ${styles[role].actionBg} ${styles[role].text} ${styles[role].hover}`}
            >
              <Save size={14} />
              Speichern
            </Button>

            <Button
              variant="ghost"
              onClick={handleCancel}
              className="flex h-8 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white sm:w-44"
            >
              <Ban size={14} />
              Abbrechen
            </Button>
          </>
        ) : (
          role !== "student" && (
            <Button
              variant="ghost"
              onClick={() => setEditing(true)}
              className={`flex h-8 w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition sm:w-44 ${styles[role].border} ${styles[role].actionBg} ${styles[role].text} ${styles[role].hover}`}
            >
              <Pencil size={14} />
              Bearbeiten
            </Button>
          )
        )}

        {role === "office" && (
          <Button
            variant="ghost"
            onClick={() => setShowDeleteDialog(true)}
            className="flex h-8 w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 text-xs font-semibold text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-rose-200 sm:w-44"
          >
            <Trash2 size={14} />
            Löschen
          </Button>
        )}

        {/* Delete Dialog für den einzelnen Prüfungsplatz */}
        {showDeleteDialog &&
          createPortal(
            <div className={modalOverlay}>
              <div className={modalPanel}>
                <h2 className="text-center text-sm font-bold text-rose-300">
                  Prüfungsplatz löschen?
                </h2>

                <p className="mt-2 text-center text-xs text-slate-400">
                  Möchtest du wirklich diesen Prüfungsplatz löschen?
                </p>

                <div className="mt-3 flex justify-center">
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-amber-200">
                    {examAppointment}
                  </span>
                </div>

                <div className="mt-5 flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => setShowDeleteDialog(false)}
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <Ban size={14} />
                    Abbrechen
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={handleDelete}
                    className="flex-1 rounded-xl border border-rose-400/30 bg-rose-500/10 text-xs text-rose-300 transition hover:bg-rose-500/25 hover:text-rose-100"
                  >
                    <Trash2 size={14} />
                    Löschen
                  </Button>
                </div>
              </div>
            </div>,
            document.body,
          )}

        <div className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 sm:ml-auto sm:w-auto">
          <MessageSquareText className={styles[role].text} size={16} />

          <label className={`${styles[role].label} text-xs font-semibold`}>
            Bemerkung:
          </label>

          <span className="text-xs font-medium text-slate-200">
            {exam.notes || "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
