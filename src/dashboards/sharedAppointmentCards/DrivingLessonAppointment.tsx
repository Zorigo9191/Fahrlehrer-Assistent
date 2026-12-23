import { Button } from "@/components/button";
import {
  Ban,
  Bike,
  CalendarDays,
  Car,
  Check,
  ChevronsUpDown,
  Clock,
  Dot,
  IdCard,
  Pencil,
  Route,
  Save,
  Timer,
  Trash2,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

import { appToast } from "@/toast/appToast.tsx";
import {
  acceptLessonByStudent,
  deleteLesson,
  getAvailableLesson,
  updateAvailableLesson,
} from "../instructorDashBoard/instructorDashBoardItem/AppointmentService.ts";
import type { Database } from "../../types/database.types.ts";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "../../components/command.tsx";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/popover.tsx";

type Role = "student" | "instructor";

type DrivingLessonAppointmentProps = {
  role: Role;
  instructorIds: string[];
  refreshKey: number;
  studentId: string;
  studentLicenseClass: string[];
  setRefreshKey: React.Dispatch<React.SetStateAction<number>>;
};

type AvailableLessonRow =
  Database["public"]["Tables"]["available_lessons"]["Row"];

type AvailableLessonUpdate =
  Database["public"]["Tables"]["available_lessons"]["Update"];

/* Gemeinsame Styles */
const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

const btnRose =
  "border-rose-400/20 bg-rose-500/5 text-rose-300 hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200";

const modalOverlay =
  "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "w-80 rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60";

const modalBtn = "flex-1 rounded-xl border text-xs transition";

export default function DrivingLessonAppointment({
  role,
  instructorIds,
  refreshKey,
  studentId,
  studentLicenseClass,
  setRefreshKey,
}: DrivingLessonAppointmentProps) {
  let titleColor = "";
  let textColor = "";
  let borderColor = "";
  let fieldFocus = "";
  let btnRole = "";

  switch (role) {
    case "student":
      titleColor = "text-emerald-300";
      textColor = "text-emerald-300";
      borderColor = "border-emerald-400/20";
      fieldFocus =
        "focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20";
      btnRole =
        "border-emerald-400/20 bg-emerald-500/5 text-emerald-300 hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200";
      break;

    case "instructor":
      titleColor = "text-cyan-300";
      textColor = "text-cyan-300";
      borderColor = "border-cyan-400/20";
      fieldFocus =
        "focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20";
      btnRole =
        "border-cyan-400/20 bg-cyan-500/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200";
      break;

    default:
      titleColor = "text-slate-100";
      textColor = "text-slate-200";
      borderColor = "border-white/10";
      fieldFocus = "focus:border-white/40 focus:ring-2 focus:ring-white/20";
      btnRole = btnNeutral;
  }

  const editField = `h-8 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-slate-100 outline-none transition ${fieldFocus} [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-80`;

  const licenseClasses = [
    { value: "B197", type: "car", color: "text-blue-700" },
    { value: "B78", type: "car", color: "text-blue-700" },
    { value: "B", type: "car", color: "text-blue-700" },
    { value: "BE", type: "car", color: "text-blue-700" },
    { value: "AM", type: "bike", color: "text-blue-700" },
    { value: "A1", type: "bike", color: "text-blue-700" },
    { value: "A2", type: "bike", color: "text-blue-700" },
    { value: "A", type: "bike", color: "text-blue-700" },
  ];

  const [lessons, setLessons] = useState<AvailableLessonRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [activeDeleteId, setActiveDeleteId] = useState<number | null>(null);
  const [activeAcceptId, setActiveAcceptId] = useState<number | null>(null);
  const [editingFormData, setEditingFormData] =
    useState<AvailableLessonRow | null>(null);

  async function fetchLessons() {
    if (!instructorIds || instructorIds.length === 0) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getAvailableLesson({
        instructorIds,
        studentLicenseClass:
          role === "student" ? studentLicenseClass : undefined,
      });

      if (data) {
        setLessons(data);
      }
    } catch (error) {
      console.error("Fehler beim Laden der Terminanfrage!", error);
      appToast.error("Fehler beim Laden der Terminanfrage!");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchLessons();
  }, [instructorIds, refreshKey, studentLicenseClass]);

  const handleStartEditLesson = (editLessonId: number) => {
    const lessonToEdit = lessons.find((lesson) => lesson.id === editLessonId);

    if (lessonToEdit) {
      setEditingItemId(lessonToEdit.id);
      setEditingFormData(lessonToEdit);
    }
  };

  const handleLessonChange = (
    field: keyof AvailableLessonUpdate,
    value: string,
  ) => {
    setEditingFormData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [field]: value,
      };
    });
  };
  const handleSaveLesson = async () => {
    if (!editingFormData || !editingItemId) return;
    setLoading(true);
    try {
      await updateAvailableLesson({
        lessonId: editingItemId,
        payload: {
          lesson_date: editingFormData.lesson_date,
          lesson_time: editingFormData.lesson_time,
          duration_minutes: editingFormData.duration_minutes,
          license_class: editingFormData.license_class,
          status: "vergeben",
        },
      });

      appToast.success("Terminanfrage erfolgreich aktualisiert!");

      setEditingItemId(null);
      setEditingFormData(null);
      setRefreshKey((prev) => prev + 1);
      fetchLessons();
    } catch (error) {
      console.error("Fehler beim Speichern:", error);
      appToast.warning("Fehler beim Speichern");
    } finally {
      setLoading(false);
    }
  };

  //  zum Annehmen der Terminanfrage durch den Schüler
  const handleAcceptLesson = async (lessonId: number) => {
    try {
      const { error } = await acceptLessonByStudent(lessonId);
      if (error) throw error;

      appToast.success("Terminanfrage erfolgreich angenommen!");

      setActiveAcceptId(null);
      setRefreshKey((prev) => prev + 1);
      fetchLessons();
    } catch (error) {
      console.error("Fehler beim Annehmen:", error);
      appToast.warning("Fehler beim Annehmen des Termins");
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    try {
      await deleteLesson(lessonId);
      setLessons((prev) => prev.filter((lesson) => lesson.id !== lessonId));
      setRefreshKey((prev) => prev + 1);
      appToast.delete("Termin Anfrage wurde gelöscht");
    } catch (error) {
      console.error("Fehler beim Löschen:", error);
      appToast.warning("Fehler beim Löschen");
    }

    setActiveDeleteId(null);
  };

  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-400">Lade Termineanfrage...</div>
    );
  }

  return (
    <div
      className={`rounded-2xl border bg-white/3 p-3 shadow-xl shadow-black/20 backdrop-blur ${borderColor}`}
    >
      {loading && (
        <p className="text-center text-slate-400">Lade Anfragen...</p>
      )}

      {lessons.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-3 py-10 text-center text-sm text-slate-400">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full ring-1 ${
              role === "student"
                ? "bg-emerald-500/10 ring-emerald-400/30"
                : "bg-cyan-500/10 ring-cyan-400/30"
            }`}
          >
            <Route className={`h-6 w-6 ${textColor}`} />
          </div>
          <p className="mt-3 text-xs font-medium text-slate-400">
            Keine Fahrstundenanfrage.
          </p>
        </div>
      ) : (
        lessons.map((lesson) => {
          const lessonDate = lesson.lesson_date
            ? new Date(lesson.lesson_date)
            : null;

          const formattedLessonDate = lessonDate
            ? lessonDate.toLocaleDateString("de-DE", {
                weekday: "long",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })
            : "Datum n.v.";

          const lessonTime = lesson.lesson_time
            ? lesson.lesson_time.slice(0, 5)
            : null;
          const duration = lesson.duration_minutes
            ? lesson.duration_minutes
            : null;
          let lessonStatus = "Verfügbar";
          if (lesson.status === "vergeben") {
            if (role === "student" && lesson.student_id === studentId) {
              lessonStatus = "Bereits gebucht";
            } else {
              lessonStatus = "Vergeben";
            }
          }
          const formattedTime = lessonTime
            ? `${lessonTime} Uhr`
            : "Uhrzeit n.v.";

          const currentClass = lesson.license_class || "B";

          const selectedLicense = licenseClasses.find(
            (license) => license.value === currentClass,
          );

          const lessonEditing = editingItemId === lesson.id;

          return (
            <div
              key={lesson.id}
              className="mb-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition last:mb-0 hover:border-white/10 hover:bg-white/[0.04]"
            >
              {/* header für Anfrage */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 ring-1 ring-amber-400/30">
                    <Zap className="text-amber-300" size={16} />
                  </span>

                  <h2 className={`text-sm font-bold ${titleColor}`}>
                    Anfrage für Fahrstunde
                  </h2>
                </div>
                <p className="flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200">
                  <Dot size={18} className={textColor} />
                  {lessonStatus}
                </p>
              </div>

              <div className="mt-4 flex flex-col gap-3 text-slate-200 md:flex-row md:items-center">
                {/* Datum */}
                <div className="flex items-center gap-2">
                  <CalendarDays className={textColor} size={16} />
                  {lessonEditing ? (
                    <input
                      type="date"
                      value={editingFormData?.lesson_date || ""}
                      onChange={(e) =>
                        handleLessonChange("lesson_date", e.target.value)
                      }
                      className={`w-full ${editField}`}
                    />
                  ) : (
                    <p className="text-xs font-semibold">
                      {formattedLessonDate}
                    </p>
                  )}
                </div>

                {/* Uhrzeit */}
                <div className="flex items-center gap-2">
                  <Clock className={textColor} size={16} />
                  {lessonEditing ? (
                    <input
                      type="time"
                      value={editingFormData?.lesson_time || ""}
                      onChange={(e) =>
                        handleLessonChange("lesson_time", e.target.value)
                      }
                      className={`w-full ${editField}`}
                    />
                  ) : (
                    <p className="text-xs font-semibold">{formattedTime}</p>
                  )}
                </div>

                {/* Dauer */}
                <div className="flex items-center gap-2">
                  <Timer className={textColor} size={16} />
                  {lessonEditing ? (
                    <input
                      type="text"
                      value={editingFormData?.duration_minutes || ""}
                      onChange={(e) =>
                        handleLessonChange("duration_minutes", e.target.value)
                      }
                      className={`w-20 ${editField}`}
                    />
                  ) : (
                    <p className="text-xs font-semibold">{duration} min</p>
                  )}
                </div>

                {/* Klasse ändern */}
                <div className="flex items-center gap-2 text-sm text-slate-200">
                  <IdCard size={16} className={textColor} />
                  <span className="flex items-center gap-2 text-xs">
                    {!lessonEditing && (
                      <strong className="text-slate-400">Klasse:</strong>
                    )}
                    {lessonEditing ? (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="ghost"
                            role="combobox"
                            style={{ colorScheme: "light" }}
                            className={`w-24 justify-between bg-white font-normal  text-slate-400 hover:text-slate-300 ${editField}`}
                          >
                            <span className="truncate">
                              {editingFormData?.license_class || "B"}
                            </span>
                            <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-60" />
                          </Button>
                        </PopoverTrigger>

                        <PopoverContent
                          style={{ colorScheme: "light" }}
                          className="w-32 border-white/10 bg-white p-0 text-black"
                        >
                          <Command className="bg-white text-black">
                            <CommandList className="bg-white text-black">
                              <CommandGroup className="bg-white text-black">
                                {licenseClasses.map((license) => (
                                  <CommandItem
                                    key={license.value}
                                    value={license.value}
                                    onSelect={() =>
                                      handleLessonChange(
                                        "license_class",
                                        license.value,
                                      )
                                    }
                                    className="bg-white text-black data-[selected=true]:bg-sky-500/40 data-[selected=true]:text-black"
                                  >
                                    <Check
                                      className={`mr-2 h-4 w-4 ${
                                        (editingFormData?.license_class ||
                                          "B") === license.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      }`}
                                    />
                                    {license.value}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">{currentClass}</span>
                        {selectedLicense?.type === "bike" ? (
                          <Bike className={textColor} size={16} />
                        ) : (
                          <Car className={textColor} size={16} />
                        )}
                      </div>
                    )}
                  </span>
                </div>
              </div>

              {/* Buttons */}
              <div className="mt-5 flex flex-wrap gap-2">
                {role === "student" && (
                  <>
                    <Button
                      variant="ghost"
                      disabled={lesson.status === "vergeben"}
                      className={`${btnBase} ${btnRole} w-52`}
                      onClick={() => setActiveAcceptId(lesson.id)}
                    >
                      <Check size={14} />
                      {lesson.status === "vergeben"
                        ? "Bereits gebucht!"
                        : "Annehmen"}
                    </Button>
                  </>
                )}

                {activeAcceptId === lesson.id && (
                  <div className={modalOverlay}>
                    <div className={modalPanel}>
                      <h2
                        className={`flex justify-center text-sm font-bold ${titleColor}`}
                      >
                        Terminanfrage Annehmen?
                      </h2>

                      <p className="mt-2 text-center text-xs text-slate-400">
                        Möchtest du diese Terminanfrage wirklich annehmen?
                      </p>
                      <div className="mt-5 flex gap-3">
                        <Button
                          variant="ghost"
                          className={`${modalBtn} ${btnNeutral}`}
                          onClick={() => setActiveAcceptId(null)}
                        >
                          <Ban size={14} />
                          Abbrechen
                        </Button>

                        <Button
                          variant="ghost"
                          onClick={() => handleAcceptLesson(lesson.id)}
                          className={`${modalBtn} ${btnRole}`}
                        >
                          <Check size={14} />
                          Bestätigen
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {role === "instructor" && (
                  <>
                    {lessonEditing ? (
                      <div className="flex flex-wrap justify-start gap-2">
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setEditingItemId(null);
                            setEditingFormData(null);
                          }}
                          className={`${btnBase} ${btnNeutral} w-52`}
                        >
                          <Ban size={14} /> Abbrechen
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            handleSaveLesson();
                          }}
                          className={`${btnBase} ${btnRole} w-52`}
                        >
                          <Save size={14} /> Speichern
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="ghost"
                          className={`${btnBase} ${btnRole} w-52`}
                          onClick={() => handleStartEditLesson(lesson.id)}
                        >
                          <Pencil size={14} />
                          Bearbeiten
                        </Button>
                        <Button
                          variant="ghost"
                          className={`${btnBase} ${btnRose} w-52`}
                          onClick={() => setActiveDeleteId(lesson.id)}
                        >
                          <Trash2 size={14} />
                          Löschen
                        </Button>
                      </div>
                    )}

                    {activeDeleteId === lesson.id && (
                      <div className={modalOverlay}>
                        <div className={modalPanel}>
                          <h2 className="text-sm font-bold text-rose-300">
                            Terminanfrage löschen?
                          </h2>

                          <p className="mt-2 text-xs text-slate-400">
                            Möchtest du diese Terminanfrage wirklich entfernen?
                          </p>
                          <div className="mt-5 flex gap-3">
                            <Button
                              variant="ghost"
                              onClick={() => setActiveDeleteId(null)}
                              className={`${modalBtn} ${btnNeutral}`}
                            >
                              <Ban size={14} />
                              Abbrechen
                            </Button>

                            <Button
                              variant="ghost"
                              onClick={() => handleDeleteLesson(lesson.id)}
                              className={`${modalBtn} ${btnRose}`}
                            >
                              <Trash2 size={14} />
                              Löschen
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
