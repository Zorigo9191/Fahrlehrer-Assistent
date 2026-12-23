import { Ban, CalendarPlus, Loader2, Save } from "lucide-react";
import { Button } from "../../../components/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../components/card.tsx";
import { Input } from "../../../components/input.tsx";
import { Label } from "../../../components/label.tsx";
import { useState } from "react";
import { createPortal } from "react-dom";
import { createAvailableLesson } from "./AppointmentService.ts";
import type { Database } from "../../../types/database.types.ts";
import { appToast } from "@/toast/appToast.tsx";

type AvailableLessonInsert =
  Database["public"]["Tables"]["available_lessons"]["Insert"];

interface AppointmentDialogProps {
  appointmentDialog: boolean;
  setAppointmentDialog: (open: boolean) => void;
  instructorId: string;
  onSave?: (lesson: AvailableLessonInsert) => void;
}

/* Gemeinsame Styles */
const labelBase =
  "text-[11px] font-semibold uppercase tracking-wider text-cyan-300";

const fieldBase =
  "h-9 rounded-xl border-white/10 bg-white/5 px-3 text-xs text-slate-100 placeholder:text-slate-500 transition outline-none focus-visible:bg-white/10 focus:!border-cyan-400 focus-visible:!border-cyan-400 focus-visible:!ring-2 focus-visible:!ring-cyan-400/40 [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-80";

const btnBase =
  "flex h-9 w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

export default function AppointmentDialog({
  appointmentDialog,
  setAppointmentDialog,
  instructorId,
  onSave,
}: AppointmentDialogProps) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    try {
      const newAvailableLesson = {
        lesson_date: date,
        lesson_time: time,
        license_class: category,
        duration_minutes: Number(duration),
        instructor_id: instructorId,
        status: "offen",
      };

      const { error } = await createAvailableLesson(newAvailableLesson);

      if (error) {
        appToast.warning("Die Fahrstundenanfrage kann nicht erstellt werden.");
        return;
      }

      appToast.success("Termin Anfrage wurde erfolgreich erstellt");

      if (onSave) {
        // Elternkomponente informieren, falls nötig
        onSave(newAvailableLesson);
      }

      setDate("");
      setTime("");
      setCategory("");
      setDuration("");
      setAppointmentDialog(false);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Ein unbekannter Fehler ist aufgetreten";

      appToast.error(errorMessage);
    } finally {
      // Ladezustand in jedem Fall zurücksetzen
      setIsLoading(false);
    }
  }

  return (
    <>
      {appointmentDialog &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md">
            <div className="relative w-full max-w-md">
              <form onSubmit={handleSave}>
                <Card className="w-full rounded-2xl border border-white/10 bg-slate-900/95 py-5 text-slate-300 shadow-2xl shadow-cyan-500/10 ring-1 ring-white/5">
                  <CardHeader className="border-b border-white/10 pb-4">
                    <CardTitle className="flex items-center gap-3 text-base font-semibold text-white">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-sky-600 text-white shadow-lg shadow-cyan-500/30">
                        <CalendarPlus size={18} />
                      </span>
                      Anfrage für Fahrstunde
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      Bitte alle Felder ausfüllen
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="date" className={labelBase}>
                        Tag für Fahrstunde
                      </Label>
                      <Input
                        id="date"
                        type="date"
                        className={fieldBase}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time" className={labelBase}>
                        Uhrzeit
                      </Label>
                      <Input
                        id="time"
                        type="time"
                        className={fieldBase}
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="klasse" className={labelBase}>
                        Klasse
                      </Label>
                      <Input
                        id="klasse"
                        type="text"
                        className={fieldBase}
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="B, BE, A ..."
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="duration" className={labelBase}>
                        Dauer
                      </Label>
                      <Input
                        id="duration"
                        type="text"
                        className={fieldBase}
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        placeholder="90-Min"
                        required
                      />
                    </div>
                  </CardContent>

                  <CardFooter className="border-t border-white/10 pt-4">
                    <div className="flex w-full gap-2">
                      <Button
                        variant="ghost"
                        type="submit"
                        disabled={isLoading}
                        className={`${btnBase} border-cyan-400/20 bg-cyan-500/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200`}
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        Speichern
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={isLoading}
                        onClick={() => setAppointmentDialog(false)}
                        className={`${btnBase} border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white`}
                      >
                        <Ban className="h-4 w-4" />
                        Abbrechen
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
