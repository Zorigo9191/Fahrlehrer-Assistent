import { Button } from "@/components/button";
import Footer from "@/components/footer";
import {
  LogOut,
  Briefcase,
  Plus,
  House,
  User,
  X,
  ListCheck,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import InstructoAccountItems from "./InstructorAccountItems";
import DateCreateForm from "./DateCreateFrom";

import StudentCheck from "./StudentCheck";
import ExamList from "../sharedExamLists/ExamList.tsx";
import { supabase } from "../../lib/supabase.ts";
import { AuthContext } from "../../context/AuthContext.tsx";

const footerItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: House,
    color: "text-blue-600 bg-transparent",
  },

  {
    id: "student_check",
    label: "Schüler überprüfen",
    icon: ListCheck,
    color: "text-blue-600 bg-transparent",
  },
  {
    id: "instructor_acc",
    label: "Fahrlehrer Konto",
    icon: User,
    color: "text-blue-600 bg-transparent",
  },
];

/* Gemeinsame Styles */
const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold backdrop-blur transition";

const btnAmber =
  "border-white/10 bg-white/5 text-amber-300 hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200";

const modalOverlay =
  "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60";

const modalCloseBtn =
  "absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 p-0 text-slate-400 transition hover:bg-white/10 hover:text-white";

export default function OfficeDashBoard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [createDate, setCreateDate] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const officeId = useContext(AuthContext)?.session?.user?.id;

  const [officeName, setOfficeName] = useState<string>("Laden...");

  useEffect(() => {
    if (!officeId) return;

    async function fetchOfficeName() {
      if (!officeId) return;
      const { data, error } = await supabase
        .from("profiles")
        .select("profile_name")
        .eq("id", officeId)
        .single();

      if (error) {
        console.error("Fehler beim Laden des Büromitarbeiter-Namens:", error);
        setOfficeName("Büro");
        return;
      }

      setOfficeName(data?.profile_name ?? "Büro");
    }

    fetchOfficeName();
  }, [officeId]);

  const handleSaved = () => {
    setCreateDate(false);
    setRefreshTrigger((prev) => prev + 1);
  };

  if (!officeId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Lädt Officemitarbeiter...
      </div>
    );
  }

  const officeDashBoard = (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 overflow-x-hidden py-6">
      {/* Header */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent px-4 py-3 text-slate-100 shadow-[0_10px_40px_-15px_rgba(251,191,36,0.35)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="relative flex w-full items-center justify-between gap-2">
          <h1 className="flex items-center gap-3 py-1 text-base font-bold tracking-tight text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-amber-500/30">
              <Briefcase size={20} />
            </span>
            Büro Dashboard
          </h1>

          <p className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-amber-100">
            Mitarbeiter · {officeName}
          </p>
        </div>
      </div>

      {/* Aktionsleiste */}
      <div className="flex flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center">
        <Button
          variant="ghost"
          onClick={() => setCreateDate(true)}
          className={`${btnBase} ${btnAmber}`}
        >
          <Plus size={16} />
          Prüfungsdatum hinzufügen
        </Button>

        {createDate && (
          <div className={modalOverlay}>
            <div className={modalPanel}>
              <Button
                variant="ghost"
                onClick={() => setCreateDate(false)}
                className={modalCloseBtn}
              >
                <X size={15} />
              </Button>

              <DateCreateForm
                onClose={() => {
                  setCreateDate(false);
                }}
                onSaved={handleSaved}
              />
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className={`${btnBase} ${btnAmber}`}
        >
          <LogOut size={16} />
          Abmelden
        </Button>
      </div>

      <ExamList
        setActiveTab={setActiveTab}
        showActions={true}
        role={"office"}
        refreshTrigger={refreshTrigger}
        instructorName={""}
      />
    </div>
  );

  return (
    <div className="relative flex min-h-screen w-full justify-center overflow-hidden bg-slate-950">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-orange-600/15 blur-3xl" />
      <div
        className="
          relative
          flex
          min-h-screen
          w-full
          flex-col
          overflow-hidden
          bg-slate-900/70
          backdrop-blur-xl
          md:my-8
          md:min-h-[calc(100vh-4rem)]
          md:max-w-3xl
          md:rounded-2xl
          md:border
          md:border-white/10
          md:shadow-2xl
          md:shadow-black/50
          lg:max-w-5xl
        "
      >
        <main className="flex flex-1 flex-col p-4 pb-8">
          <div className="flex-1">
            {activeTab === "dashboard" && officeDashBoard}
            {activeTab === "instructor_acc" && (
              <InstructoAccountItems
                setActiveTab={setActiveTab}
                officeName={officeName}
              />
            )}
            {activeTab === "student_check" && (
              <StudentCheck
                setActiveTab={setActiveTab}
                officeName={officeName}
                role={"office"}
              />
            )}
          </div>

          <div className="mt-auto w-full pt-4">
            <Footer
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              items={footerItems}
              color="text-amber-300"
            />
          </div>
        </main>
      </div>
    </div>
  );
}
