import { Button } from "@/components/button";
import {
  Users,
  Pencil,
  Trash2,
  Car,
  X,
  Plus,
  MessageSquareQuote,
  ExternalLink,
  Bike,
  Ban,
  Save,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import StudentRegisterForm from "./StudentRegisterForm";
import FeedbackForm from "./FeedbackForm";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/avatar";

import type { Database } from "../../types/database.types.ts";
import FeedbackCards from "./FeedbackCards.tsx";
import { updateStudent, deleteStudent } from "./sharedService/SharedService.ts";
import { appToast } from "@/toast/appToast.tsx";
import { AuthContext } from "../../context/AuthContext.tsx";
import { apiFetch } from "../../lib/apiFetch.ts";

type StudentWithLicenses = {
  feedback_count: number;
  id: number;
  driving_students: {
    created_at: string | null;
    driving_classes: string | null;
    email: string;
    full_name: string;
    id: string;
    avatar_url: string | null;
    student_feedback: {
      created_at: string | null;
      feedback: string;
      id: number;
      instructor_id: string;
      license_class: string;
      read_at: boolean | null;
      student_id: string | null;
    }[];
    student_license_classes: {
      id: number;
      license_class: string;
      student_id: string | null;
    }[];
  };
};

type StudentListProps = {
  setActiveTab: (tab: string) => void;
  instructorName: string;
  refreshStudentList: () => void;
};

type DrivingStudentUpdate =
  Database["public"]["Tables"]["driving_students"]["Update"] & {
    bike_license?: string;
    car_license?: string;
  };

const bikeCategories = [
  { value: "AM", type: "bike" },
  { value: "A1", type: "bike" },
  { value: "A2", type: "bike" },
  { value: "A", type: "bike" },
];

const carCategories = [
  { value: "B197", type: "car" },
  { value: "B78", type: "car" },
  { value: "B", type: "car" },
  { value: "BE", type: "car" },
];

const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold backdrop-blur transition";

const btnCyan =
  "border-cyan-400/25 bg-cyan-500/10 text-cyan-200 hover:border-cyan-400/50 hover:bg-cyan-500/20 hover:text-white";

const btnRose =
  "border-rose-400/25 bg-rose-500/10 text-rose-300 hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-rose-200";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

const inputBase =
  "h-8 w-full max-w-60 min-w-0 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs font-normal text-slate-100 placeholder:text-slate-500 outline-none transition focus-visible:border-cyan-400/60 focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-cyan-400/25";

const selectBase =
  "h-8 rounded-lg border border-white/10 bg-slate-900 px-2.5 text-xs font-medium text-slate-100 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/25";

const modalOverlay =
  "fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-cyan-500/10 ring-1 ring-white/5";

const modalCloseBtn =
  "absolute right-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 p-0 text-slate-400 transition hover:bg-white/10 hover:text-white";

export default function StudentList({
  setActiveTab,
  instructorName,
  refreshStudentList,
}: StudentListProps) {
  const [showRegister, setShowRegister] = useState(false);
  const [feedbackGive, setFeedbackGive] = useState(false);
  const [feedbackView, setFeedbackView] = useState(false);
  const [students, setStudents] = useState<StudentWithLicenses[]>([]);
  const [studentId, setStudentId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  const [studentFormData, setStudentFormData] = useState<DrivingStudentUpdate>(
    {},
  );

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<StudentWithLicenses>();

  const session = useContext(AuthContext)?.session;
  const instructorId = session?.user?.id;

  if (!instructorId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Lädt Fahrlehrer...
      </div>
    );
  }

  // Studenten laden
  async function fetchStudents() {
    try {
      const res = await apiFetch(`/students/instructorStudents`);

      if (!res.ok) {
        throw new Error("Fehler beim Abrufen der Daten");
      }

      const data = await res.json();
      const studentsWithCount = data
        .filter(
          (student: StudentWithLicenses) => student.driving_students !== null,
        )
        .map((student: StudentWithLicenses) => ({
          ...student,
          feedback_count:
            student.driving_students?.student_feedback?.length ?? 0,
        }));
      console.log(studentsWithCount);
      setStudents(studentsWithCount);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchStudents();
  }, [instructorId]);

  const handleStartEditStudent = (student: StudentWithLicenses) => {
    setEditingStudentId(student.driving_students.id);

    const bikeValues = bikeCategories.map((c) => c.value);
    const carValues = carCategories.map((c) => c.value);

    // Filtert die vorhandenen Klassen des Schülers heraus
    const currentBike =
      student.driving_students.student_license_classes?.find((l) =>
        bikeValues.includes(l.license_class),
      )?.license_class || "";

    const currentCar =
      student.driving_students.student_license_classes?.find((l) =>
        carValues.includes(l.license_class),
      )?.license_class || "";

    setStudentFormData({
      full_name: student.driving_students.full_name,
      email: student.driving_students.email,
      bike_license: currentBike,
      car_license: currentCar,
    });
  };

  const handleStudentChange = (
    field: keyof DrivingStudentUpdate,
    value: string,
  ) => {
    setStudentFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveStudent = async (id: string) => {
    setLoading(true);

    const { error } = await updateStudent(id, {
      full_name: studentFormData.full_name,
      email: studentFormData.email,
      license_classes: [
        studentFormData.bike_license,
        studentFormData.car_license,
      ].filter(Boolean) as string[],
    });

    if (error) {
      console.error("Fehler beim Speichern des Schülers:", error);
      appToast.warning("Fehler beim Speichern des Schülers");
      setLoading(false);
      return;
    }

    setEditingStudentId(null);
    await fetchStudents();
    setLoading(false);
    appToast.success("Schüler wurde aktualisiert.");
  };

  const handleDeleteStudent = async (student: StudentWithLicenses) => {
    const { error } = await deleteStudent(student.driving_students.id);

    if (error) {
      console.error("Fehler beim Löschen des Schülers:", error);
      appToast.warning("Schüler konnte nicht gelöscht werden");
      return;
    }

    setStudents((prev) => prev.filter((s) => s.id !== student.id));

    appToast.delete("Schüler wurde erfolgreich gelöscht");

    setShowDeleteDialog(false);
    await fetchStudents();
    refreshStudentList();
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 overflow-x-hidden py-6 text-sm text-slate-200">
      {/* Header */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-cyan-500/20 via-blue-600/15 to-slate-900/80 px-4 py-3 text-slate-100 shadow-[0_10px_40px_-15px_rgba(34,211,238,0.35)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative flex w-full items-center justify-between gap-2">
          <h2 className="flex items-center gap-3 py-1 text-base font-bold tracking-tight text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 ring-1 ring-white/20">
              <Users size={20} />
            </span>
            Schülerliste
          </h2>
          <p className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-100">
            Fahrlehrer · {instructorName}
          </p>
        </div>
      </div>

      {/* Aktionsleiste */}
      <div className="flex flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center">
        <Button
          variant="ghost"
          onClick={() => setShowRegister(true)}
          className={`${btnBase} ${btnCyan} sm:w-52`}
        >
          <Plus size={15} />
          Schüler hinzufügen
        </Button>

        {showRegister &&
          createPortal(
            <div className={modalOverlay}>
              <div className={modalPanel}>
                <Button
                  variant="ghost"
                  onClick={() => setShowRegister(false)}
                  className={modalCloseBtn}
                >
                  <X size={15} />
                </Button>

                <StudentRegisterForm
                  onClose={() => {
                    setShowRegister(false);
                    setShowDeleteDialog(false);
                    fetchStudents();
                  }}
                />
              </div>
            </div>,
            document.body,
          )}

        <Button
          variant="ghost"
          onClick={() => setActiveTab("dashboard")}
          className={`${btnBase} ${btnCyan}`}
        >
          <X size={15} />
          schließen
        </Button>
      </div>

      {loading && (
        <p className="py-6 text-center text-xs text-slate-400">
          Lade Schüler...
        </p>
      )}

      {!loading && students.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-xs text-slate-400 backdrop-blur">
          Keine Schüler gefunden.
        </div>
      )}

      {/* Schüler Karten durchgehen und anzeigen */}
      {!loading &&
        students.map((student) => {
          const formattedDate = student.driving_students.created_at
            ? new Date(student.driving_students.created_at).toLocaleDateString(
                "de-DE",
              )
            : "Unbekannt";

          // Prüft, ob genau DIESER Schüler gerade bearbeitet wird
          const isEditing = editingStudentId === student.driving_students.id;

          const licenseClassesText =
            student.driving_students.student_license_classes
              ?.map((l) => l.license_class)
              .join(", ") || "Keine Klasse";

          return (
            <div
              key={student.id}
              className="rounded-2xl border border-cyan-400/25 bg-slate-900/75 p-4 text-slate-200 shadow-xl shadow-black/30 backdrop-blur-xl transition hover:border-cyan-400/45"
            >
              {/* OBERER BEREICH */}
              <div className="mb-4 flex items-start justify-between gap-4">
                <div className="flex w-full min-w-0 items-start gap-3.5">
                  <Avatar className="h-16 w-16 shrink-0 border-2 border-cyan-400/40 bg-slate-900/90 shadow-lg shadow-cyan-500/15 sm:h-20 sm:w-20">
                    <AvatarImage
                      src={student.driving_students.avatar_url || ""}
                    />
                    <AvatarFallback className="bg-cyan-950/80 text-cyan-300">
                      <Plus className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex w-full min-w-0 flex-col gap-2">
                    {/* Name-Bereich */}
                    <div className="flex w-full min-w-0 items-center gap-2 text-xs">
                      <label className="w-14 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                        Name:
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={studentFormData.full_name || ""}
                          onChange={(e) =>
                            handleStudentChange("full_name", e.target.value)
                          }
                          className={inputBase}
                        />
                      ) : (
                        <h3 className="truncate text-xs font-semibold text-white">
                          {student.driving_students.full_name}
                        </h3>
                      )}
                    </div>

                    {/* E-Mail-Bereich */}
                    <div className="flex w-full min-w-0 items-center gap-2 text-xs">
                      <label className="w-14 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                        Email:
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={studentFormData.email || ""}
                          onChange={(e) =>
                            handleStudentChange("email", e.target.value)
                          }
                          className={inputBase}
                        />
                      ) : (
                        <p className="truncate text-xs font-normal text-slate-300">
                          {student.driving_students.email}
                        </p>
                      )}
                    </div>

                    <span className="mt-1 text-xs text-slate-400">
                      wurde am{" "}
                      <strong className="font-semibold text-slate-200">
                        {formattedDate}
                      </strong>{" "}
                      hinzugefügt.
                    </span>
                  </div>
                </div>

                {/* Feedback-Icon Button */}
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setFeedbackView(true);
                      setStudentId(student.driving_students.id);
                    }}
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border p-0 ${btnCyan}`}
                  >
                    <ExternalLink size={15} />
                  </Button>
                  <span className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] text-cyan-100">
                    Feedbacks: <strong>{student.feedback_count}</strong>
                  </span>
                </div>
              </div>

              {/* BEREICH: Führerscheinklassen */}
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-200">
                {isEditing ? (
                  <div className="flex flex-wrap items-center gap-4">
                    {/* Bike Dropdown */}
                    <div className="flex items-center gap-2">
                      <Bike className="text-cyan-300" size={16} />
                      <select
                        value={studentFormData.bike_license || ""}
                        onChange={(e) =>
                          handleStudentChange("bike_license", e.target.value)
                        }
                        className={`${selectBase} w-20`}
                      >
                        <option value="" className="bg-white text-black">
                          -
                        </option>
                        {bikeCategories.map((category) => (
                          <option
                            key={category.value}
                            value={category.value}
                            className="bg-white text-black"
                          >
                            {category.value}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Car Dropdown */}
                    <div className="flex items-center gap-2">
                      <Car className="text-cyan-300" size={16} />
                      <select
                        value={studentFormData.car_license || ""}
                        onChange={(e) =>
                          handleStudentChange("car_license", e.target.value)
                        }
                        className={`${selectBase} w-24`}
                      >
                        <option value="" className="bg-white text-black">
                          -
                        </option>
                        {carCategories.map((category) => (
                          <option
                            key={category.value}
                            value={category.value}
                            className="bg-white text-black"
                          >
                            {category.value}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Car size={16} className="text-cyan-300" />
                    <Bike size={16} className="text-cyan-300" />
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                      Klassen:
                      <span className="font-normal normal-case tracking-normal text-slate-200">
                        {licenseClassesText}
                      </span>
                    </span>
                  </div>
                )}
              </div>

              {/* BEREICH: Buttons */}
              {isEditing ? (
                <div className="mt-4 flex flex-wrap justify-start gap-2 border-t border-white/10 pt-3">
                  <Button
                    variant="ghost"
                    onClick={() => setEditingStudentId(null)}
                    className={`${btnBase} ${btnNeutral} w-full sm:w-36`}
                  >
                    <Ban size={14} /> Abbrechen
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      handleSaveStudent(student.driving_students.id);
                    }}
                    className={`${btnBase} ${btnCyan} w-full sm:w-36`}
                  >
                    <Save size={14} /> Speichern
                  </Button>
                </div>
              ) : (
                // Standard-Buttons im normalen Ansichtsmodus
                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <Button
                    variant="ghost"
                    onClick={() => handleStartEditStudent(student)}
                    className={`${btnBase} ${btnCyan} w-full sm:w-48`}
                  >
                    <Pencil size={14} />
                    Bearbeiten
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={() => {
                      setFeedbackGive(true);
                      setStudentId(student.driving_students.id);
                    }}
                    className={`${btnBase} ${btnCyan} w-full sm:w-48`}
                  >
                    <MessageSquareQuote size={14} />
                    Feedback geben
                  </Button>

                  <Button
                    variant="ghost"
                    className={`${btnBase} ${btnRose} w-full sm:w-48`}
                    onClick={() => {
                      setShowDeleteDialog(true);
                      setStudentToDelete(student);
                    }}
                  >
                    <Trash2 size={14} />
                    Löschen
                  </Button>
                </div>
              )}

              {/* Dialog Fenster für SchülerLöschung */}
              {showDeleteDialog &&
                createPortal(
                  <div className={modalOverlay}>
                    <div className="w-80 rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60">
                      <h2 className="text-center text-sm font-bold text-rose-300">
                        Schüler löschen?
                      </h2>

                      <p className="mt-2 text-center text-xs text-slate-400">
                        Möchtest du diesen Schüler wirklich entfernen?
                      </p>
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
                          onClick={() =>
                            studentToDelete &&
                            handleDeleteStudent(studentToDelete)
                          }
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
            </div>
          );
        })}

      {/* Anzeigen von Feedbacks */}
      {feedbackView &&
        createPortal(
          <div className={modalOverlay}>
            <div className={modalPanel}>
              <Button
                variant="ghost"
                onClick={() => setFeedbackView(false)}
                className={modalCloseBtn}
              >
                <X size={15} />
              </Button>
              <FeedbackCards studentId={studentId} />
            </div>
          </div>,
          document.body,
        )}

      {/* das Erstellen eines Feedbacks */}
      {feedbackGive &&
        createPortal(
          <div className={modalOverlay}>
            <div className={modalPanel}>
              <Button
                variant="ghost"
                onClick={() => setFeedbackGive(false)}
                className={modalCloseBtn}
              >
                <X size={15} />
              </Button>

              <FeedbackForm
                studentId={studentId}
                onClose={() => {
                  setFeedbackGive(false);
                  fetchStudents();
                }}
              />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
