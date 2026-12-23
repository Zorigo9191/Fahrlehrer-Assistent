import { Button } from "@/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/card";
import { Save, Pencil, Trash2, Ban } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  deleteInstructor,
  updateInstructor,
} from "./instructorService/InstructorService";
import { Input } from "@/components/input";
import { getStudentCount } from "./officeService/OfficeService.ts";
import { appToast } from "@/toast/appToast.tsx";

interface Instructor {
  id: string;
  first_name: string;
  last_name: string;
  phone_number: string | null;
  teaching_classes: string[];
  created_at: string;
}

interface InstructorProps {
  instructor: Instructor;
  refresh: () => void;
}

/* Gemeinsame Styles */
const labelBase =
  "shrink-0 text-[11px] font-semibold uppercase tracking-wider text-amber-300";

const inputBase =
  "h-8 w-0 min-w-0 flex-1 rounded-lg border-white/10 bg-white/5 px-2.5 text-xs text-slate-100 placeholder:text-slate-500 transition outline-none focus-visible:bg-white/10 focus:!border-amber-400 focus-visible:!border-amber-400 focus-visible:!ring-2 focus-visible:!ring-amber-400/30";

const btnBase =
  "flex h-9 w-full min-w-0 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition";

const btnAmber =
  "border-amber-400/20 bg-amber-500/5 text-amber-300 hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200";

const btnRose =
  "border-rose-400/20 bg-rose-500/5 text-rose-300 hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

export default function InstructorAccountCard({
  instructor,
  refresh,
}: InstructorProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState(instructor.first_name);
  const [lastName, setLastName] = useState(instructor.last_name);
  const [phone, setPhone] = useState(instructor.phone_number ?? "");
  const [classes, setClasses] = useState(
    instructor.teaching_classes.join(", "),
  );
  const [studentCount, setStudentCount] = useState(0);

  const handleSave = async () => {
    const { error: instructorError } = await updateInstructor(instructor.id, {
      first_name: firstName,
      last_name: lastName,
      phone_number: phone,
      teaching_classes: classes.split(",").map((item) => item.trim()),
    });
    if (instructorError) {
      appToast.warning(instructorError);

      return;
    }

    setIsEditing(false);
    refresh();
    appToast.success("Fahrlehrer wurde aktualisiert.");
  };

  const handleDelete = async () => {
    const { error: instructorError } = await deleteInstructor(instructor.id);

    if (instructorError) {
      appToast.warning(instructorError);
      return;
    }
    setShowDeleteDialog(false);
    refresh();

    appToast.delete("Fahrlehrer wurde gelöscht.");
  };

  // SchülerAnZahl holen aus der Supabase-Db

  async function fetchStundentCount() {
    const { count, error } = await getStudentCount(instructor.id);

    if (error) {
      console.error("Fehler beim Laden der Schüleranzahl!", error);
      appToast.error("Fehler beim Laden der Schüleranzahl!");
      return;
    }

    setStudentCount(count);
  }

  useEffect(() => {
    fetchStundentCount();
  }, [instructor.id]);

  return (
    <Card className="flex min-h-85 w-full min-w-0 max-w-full flex-col gap-3 overflow-hidden rounded-2xl border border-amber-400/20 bg-white/[0.03] py-4 text-slate-200 shadow-xl shadow-black/20 transition-all duration-300 ease-in-out hover:border-amber-400/40 hover:bg-white/[0.05]">
      <CardHeader className="min-w-0 border-b border-white/10 pb-3">
        {isEditing ? (
          <div className="min-w-0 space-y-2">
            <div className="flex min-w-0 items-center gap-2">
              <label className={`${labelBase} w-20`}>Vorname</label>
              <Input
                className={inputBase}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <label className={`${labelBase} w-20`}>Nachname</label>
              <Input
                className={inputBase}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <CardTitle className="flex min-w-0 items-center gap-2 text-sm font-semibold text-white">
            <span className="h-4 w-1 shrink-0 rounded-full bg-gradient-to-b from-amber-400 to-orange-600" />
            <span className="truncate">
              {instructor.first_name} {instructor.last_name}
            </span>
          </CardTitle>
        )}
      </CardHeader>

      <CardContent className="min-w-0 space-y-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-2 text-slate-200">
          <strong className={labelBase}>Ausbildungsklasse</strong>
          {isEditing ? (
            <Input
              className={inputBase}
              value={classes}
              onChange={(e) => setClasses(e.target.value)}
            />
          ) : (
            <span className="min-w-0 flex-1 break-words">
              {instructor.teaching_classes.join(", ")}
            </span>
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2 text-slate-200">
          <strong className={labelBase}>Telefon</strong>
          {isEditing ? (
            <Input
              className={inputBase}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          ) : (
            <span className="min-w-0 flex-1 break-words">
              {instructor.phone_number}
            </span>
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2 text-slate-200">
          <strong className={labelBase}>Erstellt am</strong>
          <span className="min-w-0 flex-1">
            {new Date(instructor.created_at).toLocaleString("de-DE", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })}
          </span>
        </div>

        <div className="flex min-w-0 items-center gap-2 text-slate-200">
          <strong className={labelBase}>Schülerzahl</strong>
          <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
            {studentCount}
          </span>
        </div>
      </CardContent>

      <div className="mt-auto flex min-w-0 flex-col gap-2 px-4 pt-1">
        <Button
          variant="ghost"
          onClick={() => {
            if (isEditing) {
              handleSave();
            } else {
              setIsEditing(true);
            }
          }}
          className={`${btnBase} ${btnAmber}`}
        >
          {isEditing ? (
            <>
              <Save size={14} />
              Speichern
            </>
          ) : (
            <>
              <Pencil size={14} />
              Bearbeiten
            </>
          )}
        </Button>

        {/* Abbrechen beim Bearbeiten */}
        {isEditing ? (
          <Button
            variant="ghost"
            onClick={() => {
              setFirstName(instructor.first_name);
              setLastName(instructor.last_name);
              setPhone(instructor.phone_number ?? "");
              setClasses(instructor.teaching_classes.join(", "));

              setIsEditing(false);
            }}
            className={`${btnBase} ${btnNeutral}`}
          >
            <Ban size={14} />
            Abbrechen
          </Button>
        ) : (
          <Button
            variant="ghost"
            onClick={() => setShowDeleteDialog(true)}
            className={`${btnBase} ${btnRose}`}
          >
            <Trash2 size={14} />
            Löschen
          </Button>
        )}
      </div>

      {showDeleteDialog &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
            <div className="w-80 rounded-2xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-black/60">
              <h2 className="text-sm font-bold text-rose-300">
                Fahrlehrer löschen?
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                Möchtest du diesen Fahrlehrer wirklich entfernen?
              </p>
              <div className="mt-5 flex gap-3">
                <Button
                  variant="ghost"
                  onClick={() => setShowDeleteDialog(false)}
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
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
    </Card>
  );
}
