import { Button } from "@/components/button";
import Footer from "@/components/footer";

import {
  CalendarDays,
  User,
  Pencil,
  Trash2,
  LogOut,
  GraduationCap,
  Bell,
  ClipboardList,
  House,
  Users,
  CalendarPlus,
  Save,
  Timer,
  CalendarClock,
  Ban,
} from "lucide-react";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import StudentList from "../sharedStudentComponents/StudentList.tsx";

import ExamList from "../sharedExamLists/ExamList.tsx";

import AppointmentDialog from "./instructorDashBoardItem/AppointmentDialog.tsx";
import DrivingLessonAppointment from "../sharedAppointmentCards/DrivingLessonAppointment.tsx";
import {
  getAcceptedLessonsByStudent,
  updateAcceptedLesson,
} from "../officeDashBoard/instructorService/InstructorService.ts";
import { appToast } from "@/toast/appToast.tsx";
import type { Database } from "../../types/database.types.ts";
import { supabase } from "../../lib/supabase.ts";
import { deleteLesson } from "./instructorDashBoardItem/AppointmentService.ts";
import { AuthContext } from "../../context/AuthContext.tsx";
import { apiFetch } from "../../lib/apiFetch.ts";

const EMPTY_LICENSE_CLASSES: string[] = [];

const footerItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: House,
  },
  {
    id: "pruefungsliste",
    label: "Prüfungsliste",
    icon: ClipboardList,
  },
  {
    id: "schuelerliste",
    label: "Schülerliste",
    icon: Users,
  },
];

type AcceptedlessonRow =
  Database["public"]["Tables"]["available_lessons"]["Row"] & {
    driving_students: {
      full_name: string;
      id: string;
    } | null;
  };

const modalOverlay =
  "fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md";

export default function InstructorDashBoard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [appointmentDialog, setAppointmentDialog] = useState(false);
  const [acceptedLesson, setAcceptedLessons] = useState<AcceptedlessonRow[]>(
    [],
  );
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingLessonId, setEditingLessonId] = useState<number | null>(null);
  const [activeDeleteId, setActiveDeleteId] = useState<number | null>(null);

  const instructorId = useContext(AuthContext)?.session?.user?.id;

  const [editForm, setEditForm] = useState({
    lesson_date: "",
    lesson_time: "",
    duration_minutes: "",
    license_class: "",
  });

  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const [instructorName, setInstructorName] = useState<string>("Laden...");
  const studentId = acceptedLesson[0]?.student_id ?? "";
  const [refreshStudentList, setRefreshStudentList] = useState(0);
  const refreshStudents = () => {
    setRefreshStudentList((prev) => prev + 1);
  };

  // Nur neue acceptedLesson zählen
  const notificationCount = acceptedLesson.filter(
    (lesson) => lesson.read_at === null,
  ).length;

  // instructor Name holen
  async function getInstructorName(id: string): Promise<string> {
    const res = await apiFetch(`/instructor-dashboard/${id}`);
    if (!res.ok) throw new Error("Fahrlehrer nicht gefuden");
    const data: { first_name: string } = await res.json();
    return data.first_name;
  }

  useEffect(() => {
    if (!instructorId) return;
    getInstructorName(instructorId)
      .then(setInstructorName)
      .catch((error) => {
        console.error("Fehler beim Laden des Fahrlehrernamens:", error);
        setInstructorName("Fahrlehrer");
      });
  }, [instructorId]);

  async function acceptedLessonsByStudent() {
    if (!instructorId) return;
    const { data, error } = await getAcceptedLessonsByStudent();

    if (error) {
      console.error("Fehler beim Laden von angennomenen Fahrstuden!", error);
      appToast.warning("Fehler beim Laden von angennomenen Fahrstuden!");
      return;
    }

    setAcceptedLessons(data ?? []);
  }

  useEffect(() => {
    acceptedLessonsByStudent();

    const channel = supabase
      .channel("accepted-lessons")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "available_lessons",
        },
        (payload) => {
          console.log(" REALTIME EVENT:", payload);
          acceptedLessonsByStudent();
        },
      )
      .subscribe((status) => {
        console.log("Realtime Status:", status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [instructorId, refreshStudentList]);

  const handleUpdate = async (lesson: AcceptedlessonRow) => {
    const { data, error } = await updateAcceptedLesson(
      lesson.id,
      editForm.lesson_date,
      editForm.lesson_time,
      Number(editForm.duration_minutes),
      editForm.license_class,
    );

    if (error) {
      console.error("Fehler beim Aktualisieren:", error);
      appToast.error("Fahrstunde konnte nicht aktualisiert werden!");
      return;
    }

    if (data) {
      console.log("Erfolgreich aktualisiert:", data);

      setAcceptedLessons((prev) =>
        prev.map((item) => (item.id === lesson.id ? data : item)),
      );

      setEditingLessonId(null);
      appToast.success("Angenommene Fahrstunde wurde aktualisiert!");
    }
  };

  const handleStartEdit = (lesson: AcceptedlessonRow) => {
    setEditingLessonId(lesson.id);

    setEditForm({
      lesson_date: lesson.lesson_date ?? "",
      lesson_time: lesson.lesson_time?.slice(0, 5) ?? "",
      duration_minutes: lesson.duration_minutes?.toString() ?? "",
      license_class: lesson.license_class ?? "",
    });
  };

  const handleCancelEdit = () => {
    setEditingLessonId(null);

    setEditForm({
      lesson_date: "",
      lesson_time: "",
      duration_minutes: "",
      license_class: "",
    });
  };

  const handleDeleteLesson = async (lessonId: number) => {
    try {
      await deleteLesson(lessonId);
      setAcceptedLessons((prev) =>
        prev.filter((lesson) => lesson.id !== lessonId),
      );
      appToast.delete("Angenommene Fahrstunde wurde gelöscht");
    } catch (error) {
      console.error("Fehler beim Löschen:", error);
      appToast.warning("Fehler beim Löschen");
    } finally {
      setActiveDeleteId(null);
    }
  };

  // Außerhalb Click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const instructorIds = useMemo(
    () => (instructorId ? [instructorId] : []),
    [instructorId],
  );

  if (!instructorId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Lädt Fahrlehrer...
      </div>
    );
  }

  const instructorDashBoard = (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 overflow-x-clip py-6">
      {/* Header */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/20 via-sky-500/10 to-transparent px-4 py-3 text-slate-100 shadow-[0_10px_40px_-15px_rgba(34,211,238,0.5)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative flex w-full items-center justify-between gap-2">
          <h1 className="flex items-center gap-3 py-1 text-base font-bold tracking-tight text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-sky-600 text-white shadow-lg shadow-cyan-500/30 ring-1 ring-white/20">
              <GraduationCap size={20} />
            </span>
            Fahrlehrer Dashboard
          </h1>

          <p className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-100">
            Fahrlehrer · {instructorName}
          </p>
        </div>
      </div>

      <div className="relative z-30 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        {/* Prüfungsliste & Benachrichtigungen */}
        <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-100">
          <ClipboardList size={18} className="text-cyan-400" /> Angenommene
          Fahrstunden
          <div className="relative z-30" ref={notificationRef}>
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 transition hover:border-cyan-400/40 hover:bg-cyan-500/10"
            >
              <Bell className="relative z-10 text-cyan-300" size={18} />

              {notificationCount > 0 && (
                <span className="pointer-events-none absolute -right-1.5 -top-1.5 z-20 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white shadow-lg shadow-rose-500/40 ring-2 ring-slate-950">
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              )}
            </button>

            {/* Dropdown */}
            {showNotifications && (
              <div className="absolute -left-44 top-11 z-50 w-80 rounded-2xl border border-white/10 bg-slate-900/95 p-3 shadow-2xl shadow-black/60 backdrop-blur-xl">
                <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                  Angenommen von
                </h3>

                <div className="flex max-h-80 flex-col gap-2 overflow-y-auto">
                  {acceptedLesson.map((lesson) => {
                    const isNew = lesson.read_at === null;

                    return (
                      <div
                        key={lesson.id}
                        className={`rounded-xl border p-2.5 transition ${
                          isNew
                            ? "border-cyan-400/30 bg-cyan-500/10 text-slate-100"
                            : "border-white/5 bg-white/[0.03] text-slate-500"
                        }`}
                      >
                        <div className="text-xs font-semibold">
                          {new Date(lesson.lesson_date).toLocaleDateString(
                            "de-DE",
                            {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            },
                          )}
                        </div>

                        <div className="text-xs">
                          Schüler:{" "}
                          {lesson.driving_students?.full_name ?? "Unbekannt"}
                        </div>

                        <div className="text-xs">
                          Klasse: {lesson.license_class ?? "Unbekannt"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Anfrage erstellen + Abmelden */}
        <div className="flex w-full flex-col justify-end gap-3 md:w-auto md:flex-row">
          <div className="w-full md:w-auto">
            <Button
              variant="ghost"
              onClick={() => setAppointmentDialog(true)}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-cyan-300 backdrop-blur transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200 md:w-auto"
            >
              <CalendarPlus size={16} />
              Anfrage erstellen
            </Button>

            {/* Formular Modal */}
            <AppointmentDialog
              appointmentDialog={appointmentDialog}
              setAppointmentDialog={setAppointmentDialog}
              instructorId={instructorId}
              onSave={() => setRefreshKey((prev) => prev + 1)}
            />
          </div>

          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs font-semibold text-cyan-300 backdrop-blur transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200 md:w-auto"
          >
            <LogOut size={16} />
            Abmelden
          </Button>
        </div>
      </div>

      <DrivingLessonAppointment
        role={"instructor"}
        instructorIds={instructorIds}
        refreshKey={refreshKey}
        setRefreshKey={setRefreshKey}
        studentId={studentId}
        studentLicenseClass={EMPTY_LICENSE_CLASSES}
      />

      {/* Angenommene Fahrstunde */}
      <h2 className="flex w-full items-center gap-2 text-sm font-semibold tracking-tight text-slate-100">
        <span className="h-4 w-1 rounded-full bg-linear-to-b from-cyan-400 to-sky-600" />
        Angenommene Fahrstunde
      </h2>
      <div className="min-h-90 rounded-2xl border border-white/10 bg-white/[0.03] p-2 shadow-xl shadow-black/20 backdrop-blur">
        {acceptedLesson.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-3 py-10 text-center text-sm text-slate-400">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/10 ring-1 ring-cyan-400/30">
              <CalendarDays className="h-6 w-6 text-cyan-300" />
            </div>
            <p className="mt-3 text-xs font-medium text-slate-400">
              Keine Fahrstundenanfrage.
            </p>
          </div>
        ) : (
          acceptedLesson.map((lesson) => {
            const isEditing = editingLessonId === lesson.id;

            return (
              <div
                key={lesson.id}
                className="mb-2 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition last:mb-0 hover:border-cyan-400/20 hover:bg-white/[0.04]"
              >
                {isEditing ? (
                  <>
                    <div className="mb-3 flex flex-col items-start gap-2 text-xs text-slate-200 md:flex-row md:items-center">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-cyan-400" />
                        <input
                          type="date"
                          value={editForm.lesson_date}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              lesson_date: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-slate-100 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 [&::-webkit-calendar-picker-indicator]:opacity-80 [&::-webkit-calendar-picker-indicator]:invert"
                        />
                      </div>
                      <CalendarClock size={16} className="text-cyan-400" />
                      <input
                        type="time"
                        value={editForm.lesson_time}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            lesson_time: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-slate-100 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 md:w-auto [&::-webkit-calendar-picker-indicator]:opacity-80 [&::-webkit-calendar-picker-indicator]:invert"
                      />
                    </div>

                    <div className="mb-5 flex flex-col items-start gap-2 text-xs text-slate-200 md:flex-row md:items-center">
                      <div className="flex items-center gap-2">
                        <User size={16} className="text-cyan-400" />
                        <input
                          type="text"
                          value={editForm.license_class}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              license_class: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-slate-100 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                        />
                      </div>
                      <Timer size={16} className="text-cyan-400" />
                      <input
                        type="number"
                        value={editForm.duration_minutes}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            duration_minutes: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-slate-100 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 md:w-auto"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mb-3 flex items-center gap-2 text-xs text-slate-200">
                      <CalendarDays size={16} className="text-cyan-400" />

                      <span className="flex gap-1 text-xs">
                        Vergebene Fahrstunde:
                        <strong>
                          am{" "}
                          {new Date(lesson.lesson_date).toLocaleDateString(
                            "de-De",
                            {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            },
                          )}{" "}
                          - {lesson.lesson_time?.slice(0, 5)} Uhr
                        </strong>
                      </span>
                    </div>

                    <div className="mb-5 flex items-center gap-2 text-xs text-slate-200">
                      <User size={16} className="text-cyan-400" />

                      <span className="flex gap-1">
                        Angenommen von:
                        <strong>
                          {lesson.driving_students?.full_name} -{" "}
                          {lesson.license_class}
                        </strong>
                      </span>
                      <span className="flex gap-1 text-xs">
                        Dauer:
                        <strong>{lesson.duration_minutes}</strong>
                      </span>
                    </div>
                  </>
                )}

                <div className="flex flex-wrap gap-2">
                  {isEditing ? (
                    <>
                      <Button
                        variant="ghost"
                        onClick={() => handleUpdate(lesson)}
                        className="flex h-9 w-52 items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/5 px-3 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
                      >
                        <Save size={14} />
                        Speichern
                      </Button>

                      <Button
                        variant="ghost"
                        onClick={handleCancelEdit}
                        className="flex h-9 w-52 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                      >
                        <Ban />
                        Abbrechen
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        onClick={() => handleStartEdit(lesson)}
                        className="flex h-9 w-52 items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/5 px-3 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
                      >
                        <Pencil size={14} />
                        Bearbeiten
                      </Button>

                      <Button
                        variant="ghost"
                        className="flex h-9 w-52 items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-500/5 px-3 text-xs font-semibold text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200"
                        onClick={() => setActiveDeleteId(lesson.id)}
                      >
                        <Trash2 size={14} />
                        Löschen
                      </Button>
                    </>
                  )}

                  {activeDeleteId === lesson.id &&
                    createPortal(
                      <div className={modalOverlay}>
                        <div className="w-80 rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60">
                          <h2 className="text-sm font-bold text-rose-300">
                            Angenommene Fahrstunde löschen?
                          </h2>

                          <p className="mt-2 text-xs text-slate-400">
                            Möchtest du diese angenommene Fahrstunde wirklich
                            entfernen?
                          </p>
                          <div className="mt-5 flex gap-3">
                            <Button
                              variant="ghost"
                              onClick={() => setActiveDeleteId(null)}
                              className="flex-1 rounded-xl border border-white/10 bg-white/5 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
                            >
                              <Ban />
                              Abbrechen
                            </Button>

                            <Button
                              variant="ghost"
                              onClick={() => handleDeleteLesson(lesson.id)}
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
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen w-full justify-center overflow-x-clip bg-slate-950">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-sky-600/15 blur-3xl" />
      <div
        className="
          relative
          flex
          min-h-screen
          w-full
          flex-col
          overflow-x-clip
          bg-slate-900/70
          backdrop-blur-xl
          md:my-8
          md:min-h-[calc(100vh-4rem)]
          md:max-w-3xl
          md:rounded-2xl
          md:border
          md:border-white/10
          md:shadow-2xl md:shadow-black/50
          lg:max-w-5xl
        "
      >
        <main className="flex flex-1 flex-col p-4 pb-8">
          <div className="flex-1">
            {activeTab === "dashboard" && instructorDashBoard}
            {activeTab === "pruefungsliste" && (
              <ExamList
                role="instructor"
                setActiveTab={setActiveTab}
                instructorName={instructorName}
              />
            )}
            {activeTab === "schuelerliste" && (
              <StudentList
                setActiveTab={setActiveTab}
                instructorName={instructorName}
                refreshStudentList={refreshStudents}
              />
            )}
          </div>

          <div className="mt-auto w-full pt-4">
            <Footer
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              items={footerItems}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
