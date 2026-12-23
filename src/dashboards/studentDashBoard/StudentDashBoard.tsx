import { Button } from "@/components/button";
import Footer from "@/components/footer";

import {
  User,
  Pencil,
  Trash2,
  LogOut,
  Bell,
  House,
  MessagesSquare,
  FileX,
  Plus,
  StickyNotes,
  Ban,
} from "lucide-react";

import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/avatar";
import ExamAppointment from "./ExamAppointment.tsx";
import ReceivedFeedback from "./ReceivedFeedback";
import HiddenLessons from "./HiddenLessons";

import DrivingLessonAppointment from "../sharedAppointmentCards/DrivingLessonAppointment.tsx";
import { studentGetFeedbacks } from "../sharedStudentComponents/sharedService/SharedService.ts";

import type { Database } from "../../types/database.types.ts";
import { appToast } from "@/toast/appToast.tsx";
import { AuthContext } from "../../context/AuthContext.tsx";
import { supabase } from "../../lib/supabase.ts";

type SavedFeedbacksRow =
  Database["public"]["Tables"]["student_feedback"]["Row"] & {
    instructors: {
      id: string;
      first_name: string;
    } | null;
  };

const footerItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: House,
    color: "",
  },

  {
    id: "feedbacks",
    label: "Rückmeldungen",
    icon: MessagesSquare,
    color: "",
  },

  {
    id: "exams",
    label: "Prüfungstermine",
    icon: FileX,
    color: "",
  },
];

const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold backdrop-blur transition";

const btnEmerald =
  "border-white/15 bg-white/10 text-emerald-200 hover:border-emerald-400/50 hover:bg-emerald-500/20 hover:text-white";

const modalOverlay =
  "fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-emerald-500/10 ring-1 ring-white/5";

export default function studentDashBoard() {
  const navigate = useNavigate();

  const [savedFeedbacks, setSavedFeedbacks] = useState<SavedFeedbacksRow[]>([]);

  const [activeTab, setActiveTab] = useState("dashboard");

  const [showNotifications, setShowNotifications] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);

  const studentId = useContext(AuthContext)?.session?.user?.id;

  const [studentName, setStudentName] = useState<string>("Laden...");
  const [studentLicenseClass, setStudentLicenseClass] = useState<string[]>([]);

  const [instructorIds, setInstructorIds] = useState<string[]>([]);

  // States für das Profilbild
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  async function fetchInstructorIds() {
    if (!studentId) return;

    const { data, error } = await supabase
      .from("student_instructors")
      .select("*")
      .eq("student_id", studentId);

    if (error) {
      console.error(
        "Fehler beim Laden der SchülerId und der FahrlehrerId:",
        error,
      );

      return;
    }

    setInstructorIds(data?.map((row) => row.instructor_id) ?? []);
  }

  useEffect(() => {
    if (studentId) {
      fetchInstructorIds();
    }
  }, [studentId]);

  // Nur neue Feedbacks zählen
  const notificationCount = savedFeedbacks.filter(
    (feedback) => feedback.read_at === null,
  ).length;

  async function fetchStudentName() {
    if (!studentId) return;
    const { data, error } = await supabase
      .from("driving_students")
      .select("full_name, avatar_url, student_license_classes(license_class)")
      .eq("id", studentId)
      .single();
    console.log(data);

    if (error) {
      console.error("Fehler beim Laden des Fahrlehrernamens:", error);
      setStudentName("Schüler");
      return;
    }

    if (data) {
      setStudentName(data.full_name ?? "Schüler");
      if (data.avatar_url) {
        setAvatarUrl(data.avatar_url);
      }
      if (data.student_license_classes.length > 0) {
        setStudentLicenseClass(
          data.student_license_classes.map((entry) => entry.license_class),
        );
      }
    }
  }
  useEffect(() => {
    if (studentId) {
      fetchStudentName();
    }
  }, [studentId]);

  // ProfileBild hochladen
  async function handleAvatarChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file || !studentId) return;

    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type) || file.size > 2 * 1024 * 1024) {
      appToast.error("Nur PNG, JPG oder WebP bis 2 MB!");
      event.target.value = "";
      return;
    }

    const fileExt = file.type.split("/")[1];
    const fileName = `${studentId}/${Date.now()}.${fileExt}`;
    const oldPath = avatarUrl?.split("/images/")[1];

    try {
      setUploading(true);

      const { error: uploadError } = await supabase.storage
        .from("images")
        .upload(fileName, file);
      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("images")
        .getPublicUrl(fileName);
      const newUrl = publicUrlData.publicUrl;

      const { data: updated, error: updateError } = await supabase
        .from("driving_students")
        .update({ avatar_url: newUrl })
        .eq("id", studentId)
        .select();

      if (updateError || !updated || updated.length === 0) {
        await supabase.storage.from("images").remove([fileName]);
        throw updateError ?? new Error("Update ohne Treffer");
      }

      if (oldPath) {
        await supabase.storage.from("images").remove([oldPath]);
      }

      setAvatarUrl(newUrl);
      appToast.success("Profilbild erfolgreich aktualisiert!");
    } catch (error) {
      console.error("Fehler beim Hochladen:", error);
      appToast.error("Fehler beim Hochladen des Bildes!");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  // ProfileBild löschen
  async function handleAvatarDelete() {
    if (!avatarUrl || !studentId) return;
    const path = avatarUrl.split("/images/")[1];

    try {
      setUploading(true);

      const { data: updated, error: dbError } = await supabase
        .from("driving_students")
        .update({ avatar_url: null })
        .eq("id", studentId)
        .select();

      if (dbError || !updated || updated.length === 0) {
        throw dbError ?? new Error("Update ohne Treffer");
      }

      if (path) await supabase.storage.from("images").remove([path]);

      setAvatarUrl(null);
      appToast.delete("Profilbild wurde gelöscht!");
    } catch (error) {
      console.error("Fehler beim Löschen:", error);
      appToast.error("Profilbild konnte nicht gelöscht werden!");
    } finally {
      setUploading(false);
    }
  }

  async function loadSavedFeedbacks() {
    if (!studentId) return;
    const { data, error } = await studentGetFeedbacks();

    if (error) {
      console.error("Fehler beim Laden der gespeicherten Feedbacks", error);
      appToast.error("Fehler beim Laden der Feedbacks!");
      return;
    }

    setSavedFeedbacks(data ?? []);
  }

  useEffect(() => {
    loadSavedFeedbacks();
  }, [studentId]);

  // FeedbackGlocke schließt, wenn außerhalb geklickt wird
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (!studentId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Lädt Student...
      </div>
    );
  }

  const studentDashBoard = (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 overflow-x-clip py-6 text-slate-200">
      {/* Header */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/20 via-teal-600/15 to-slate-900/80 px-4 py-3 text-slate-100 shadow-[0_10px_40px_-15px_rgba(16,185,129,0.35)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="relative flex w-full items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 py-1 text-base font-bold tracking-tight text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 ring-1 ring-white/20">
              <User size={20} />
            </span>
            Schüler Dashboard
          </h1>

          {/* Profilbild */}
          <div className="flex items-center gap-3">
            <p className="hidden rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-100 sm:block">
              Schüler(in) · {studentName}
            </p>
            <div className="relative">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                accept="image/*"
                className="hidden"
              />
              <Avatar className="h-16 w-16 border-2 border-emerald-400/50 bg-slate-900/90 shadow-lg shadow-emerald-500/20">
                <AvatarImage src={avatarUrl || ""} />

                <AvatarFallback className="bg-emerald-950/80 text-emerald-300">
                  <Plus size={18} />
                </AvatarFallback>
              </Avatar>

              <div className="absolute -bottom-1.5 -right-1 flex gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="h-6 w-6 cursor-pointer rounded-full border border-white/15 bg-slate-900/95 text-emerald-300 shadow transition hover:border-emerald-400/50 hover:bg-emerald-500/20 hover:text-white"
                >
                  <Pencil size={12} />
                </Button>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="h-6 w-6 cursor-pointer rounded-full border border-white/15 bg-slate-900/95 text-rose-300 shadow transition hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-rose-200"
                >
                  <Trash2 size={12} />
                </Button>

                {showDeleteConfirm &&
                  createPortal(
                    <div className={modalOverlay}>
                      <div className={modalPanel}>
                        <div className="mb-3 flex justify-center">
                          <h2 className="text-sm font-bold text-emerald-300">
                            Profilbild löschen?
                          </h2>
                        </div>

                        <p className="mb-5 text-center text-xs text-slate-400">
                          Möchtest du dein aktuelles Profilbild wirklich
                          löschen?
                        </p>

                        <div className="flex justify-end gap-3">
                          <Button
                            variant="ghost"
                            onClick={() => setShowDeleteConfirm(false)}
                            className="flex-1 rounded-xl border border-white/10 bg-white/5 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
                          >
                            <Ban size={14} />
                            Abbrechen
                          </Button>

                          <Button
                            variant="ghost"
                            onClick={async () => {
                              await handleAvatarDelete();
                              setShowDeleteConfirm(false);
                            }}
                            disabled={uploading}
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
          </div>
        </div>
      </div>

      {/* Feedbacks + Abmelden */}
      <div className="relative z-30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-500/5 px-3 py-1.5 backdrop-blur">
          <StickyNotes size={18} className="text-emerald-300" />

          <strong className="text-xs font-semibold text-slate-200">
            Feedbacks
          </strong>

          <div className="relative z-30" ref={notificationRef}>
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              className="relative flex cursor-pointer items-center justify-center rounded-lg p-1.5 transition hover:bg-emerald-500/15"
            >
              <Bell className="relative z-10 text-emerald-300" size={18} />

              {notificationCount > 0 && (
                <span className="pointer-events-none absolute -right-1.5 -top-1.5 z-20 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-400 px-1 text-[10px] font-bold leading-none text-slate-950 shadow-md shadow-emerald-500/40 ring-2 ring-slate-900">
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              )}
            </button>

            {/* Dropdown */}
            {showNotifications && (
              <div className="absolute -left-24 top-10 z-50 w-80 rounded-2xl border border-emerald-400/25 bg-slate-900/95 p-3.5 shadow-2xl shadow-black/60 backdrop-blur-xl">
                <p className="mb-3 text-xs font-bold text-emerald-300">
                  Feedbacks
                </p>

                <div className="flex max-h-80 flex-col gap-2 overflow-y-auto">
                  {savedFeedbacks.map((feedback) => {
                    const isNew = feedback.read_at === null;

                    return (
                      <div
                        key={feedback.id}
                        className={`rounded-xl border p-2.5 transition ${
                          isNew
                            ? "border-emerald-400/30 bg-emerald-500/10 text-slate-200"
                            : "border-white/10 bg-slate-950/50 text-slate-400"
                        }`}
                      >
                        <div className="text-xs font-semibold">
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
                        </div>

                        <div className="text-xs">
                          Fahrlehrer:{" "}
                          {feedback.instructors?.first_name ?? "Unbekannt"}
                        </div>

                        <div className="text-xs">
                          Klasse: {feedback.license_class ?? "Unbekannt"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Abmelden */}
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className={`${btnBase} ${btnEmerald}`}
        >
          <LogOut size={15} />
          Abmelden
        </Button>
      </div>

      {/* Fahrstunde vergeben */}
      <DrivingLessonAppointment
        role="student"
        instructorIds={instructorIds}
        refreshKey={refreshKey}
        setRefreshKey={setRefreshKey}
        studentId={studentId}
        studentLicenseClass={studentLicenseClass}
      />

      {/* Angenommene Fahrstunde */}
      <HiddenLessons studentId={studentId} refreshKey={refreshKey} />
    </div>
  );

  return (
    <div className="relative flex min-h-screen w-full justify-center overflow-x-clip bg-slate-950 text-slate-200">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-teal-600/15 blur-3xl" />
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
          md:shadow-2xl
          md:shadow-emerald-500/10
          lg:max-w-5xl
        "
      >
        <main className="flex flex-1 flex-col p-4 pb-8">
          <div className="flex-1">
            {activeTab === "dashboard" && studentDashBoard}

            {activeTab === "feedbacks" && (
              <ReceivedFeedback
                studentName={studentName}
                setActiveTab={setActiveTab}
                studentId={studentId}
                avatarUrl={avatarUrl}
              />
            )}

            {activeTab === "exams" && (
              <ExamAppointment
                studentName={studentName}
                setActiveTab={setActiveTab}
                studentId={studentId}
                avatarUrl={avatarUrl}
              />
            )}
          </div>

          <div className="mt-auto w-full pt-4">
            <Footer
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              items={footerItems}
              color="text-emerald-300"
            />
          </div>
        </main>
      </div>
    </div>
  );
}
