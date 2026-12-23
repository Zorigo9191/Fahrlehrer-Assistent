import { Briefcase, Plus, X } from "lucide-react";
import InstructorAccountCard from "./InstructorAccountCard";
import { Button } from "@/components/button";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import InstructorCreateForm from "./InstructorCreateForm";
import { getInstructors } from "./instructorService/InstructorService";

type InstructorAccountItemsProps = {
  setActiveTab: (tab: string) => void;
  officeName: string;
};

type Instructor = {
  created_at: string;
  first_name: string;
  id: string;
  last_name: string;
  phone_number: string | null;
  student_count: number;
  teaching_classes: string[];
};

const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold backdrop-blur transition";

const btnAmber =
  "border-white/10 bg-white/5 text-amber-300 hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200";

const modalOverlay =
  "fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md";

const modalPanel =
  "relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60";

const modalCloseBtn =
  "absolute right-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 p-0 text-slate-400 transition hover:bg-white/10 hover:text-white";

export default function InstructoAccountItems({
  setActiveTab,
  officeName,
}: InstructorAccountItemsProps) {
  const [createInstructor, setCreateInstructor] = useState(false);
  const [instructors, setInstructors] = useState<Instructor[]>([]);

  const loadInstructors = async () => {
    const { data: instructorData, error: instructorError } =
      await getInstructors();

    if (instructorError) {
      console.error(instructorError);
      return;
    }
    setInstructors(instructorData ?? []);
  };

  useEffect(() => {
    loadInstructors();
  }, []);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 overflow-x-hidden py-6 text-sm text-slate-200">
      {/* Header */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent px-4 py-3 text-slate-100 shadow-[0_10px_40px_-15px_rgba(251,191,36,0.35)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="relative flex w-full items-center justify-between gap-2">
          <h1 className="flex items-center gap-3 py-1 text-base font-bold tracking-tight text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-amber-500/30">
              <Briefcase size={20} />
            </span>
            Fahrlehrer Konto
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
          onClick={() => setCreateInstructor(true)}
          className={`${btnBase} ${btnAmber} sm:w-52`}
        >
          <Plus size={16} />
          Fahrlehrer hinzufügen
        </Button>

        {createInstructor &&
          createPortal(
            <div className={modalOverlay}>
              <div className={modalPanel}>
                <Button
                  variant="ghost"
                  onClick={() => setCreateInstructor(false)}
                  className={modalCloseBtn}
                >
                  <X size={15} />
                </Button>

                <InstructorCreateForm
                  onClose={() => {
                    setCreateInstructor(false);
                    loadInstructors();
                  }}
                />
              </div>
            </div>,
            document.body,
          )}

        <Button
          variant="ghost"
          onClick={() => setActiveTab("dashboard")}
          className={`${btnBase} ${btnAmber}`}
        >
          <X size={15} />
          schließen
        </Button>
      </div>

      {/* Karten-Grid */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6 transition-all duration-900 ease-in-out">
        {instructors.map((instructor) => (
          <InstructorAccountCard
            key={instructor.id}
            instructor={instructor}
            refresh={loadInstructors}
          />
        ))}
      </div>
    </div>
  );
}
