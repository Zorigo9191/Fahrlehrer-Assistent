import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/card";
import { Input } from "@/components/input";
import { Label } from "@/components/label";
import { Button } from "@/components/button";
import { Ban, CalendarPlus, Save } from "lucide-react";
import { useState } from "react";
import { createExamDay, getExamDays } from "./officeService/OfficeService.ts";
import { appToast } from "@/toast/appToast.tsx";

type DateCreateFormProps = {
  onClose: () => void;
  onSaved: () => void;
};

/* Gemeinsame Styles */
const labelBase =
  "text-[11px] font-semibold uppercase tracking-wider text-amber-300";

const fieldBase =
  "h-9 rounded-xl border-white/10 bg-white/5 px-3 text-xs text-slate-100 placeholder:text-slate-500 transition outline-none focus-visible:bg-white/10 focus:!border-amber-400 focus-visible:!border-amber-400 focus-visible:!ring-2 focus-visible:!ring-amber-400/40 [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-80";

const btnBase =
  "flex h-9 w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const btnAmber =
  "border-amber-400/20 bg-amber-500/5 text-amber-300 hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

export default function DateCreateForm({
  onClose,
  onSaved,
}: DateCreateFormProps) {
  const [examDay, setExamDate] = useState("");
  const [license, setLicense] = useState("");
  const [slot, setSlots] = useState<number | "">(0);

  async function saveExamDate() {
    const { data: existingExam } = await getExamDays("office");
    const dateAlreadyExists = existingExam?.some(
      (exam) => exam.exam_date === examDay,
    );

    if (dateAlreadyExists) {
      appToast.error("Achtung: Dieses Datum existiert bereits!");
      return;
    }

    // 1. Zuerst den Prüfungstag in exam_days erstellen
    const { data: newDayData, error: dayError } = await createExamDay({
      exam_date: examDay,
      license_class: license,
      slots: Number(slot) || 0,
    });

    if (dayError || !newDayData) {
      console.error("Fehler beim Erstellen des Prüfungstages:", dayError);

      appToast.error("Fehler beim Speichern des Prüfungstages!");
      return;
    }

    appToast.success("Prüfungstag und Slots erfolgreich erstellt!");
    setExamDate("");
    setLicense("");
    setSlots("");

    onSaved();
    onClose();
  }

  return (
    <div className="flex w-full items-center justify-center overflow-x-hidden pt-6">
      <Card className="w-full max-w-lg border-0 bg-transparent py-0 text-slate-300 shadow-none">
        <CardHeader className="border-b border-white/10 pb-4">
          <CardTitle className="flex items-center gap-3 text-base font-semibold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-amber-500/30">
              <CalendarPlus size={18} />
            </span>
            Prüfungstag erstellen
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Trage die Daten für den Prüfungstag ein. Die Plätze werden direkt
            als Slots generiert.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-4 text-slate-200">
          <div className="space-y-2">
            <Label htmlFor="date" className={labelBase}>
              Prüfungsdatum
            </Label>
            <Input
              id="date"
              type="date"
              className={fieldBase}
              value={examDay}
              onChange={(e) => setExamDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="klasse" className={labelBase}>
              Klassen
            </Label>
            <Input
              id="klasse"
              type="text"
              value={license}
              className={fieldBase}
              onChange={(e) => setLicense(e.target.value)}
              placeholder="B, BE, A ..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slots" className={labelBase}>
              Anzahl der Plätze
            </Label>
            <Input
              id="slots"
              type="number"
              min={0}
              max={20}
              value={slot}
              onChange={(e) =>
                setSlots(e.target.value === "" ? "" : Number(e.target.value))
              }
              onKeyDown={(e) => {
                if (["e", "E", "+", "-"].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              placeholder="8"
              required
              className={`${fieldBase} w-20`}
            />
          </div>
        </CardContent>

        <CardFooter>
          <div className="flex w-full gap-2">
            <Button
              variant="ghost"
              type="button"
              onClick={saveExamDate}
              className={`${btnBase} ${btnAmber}`}
            >
              <Save size={14} />
              Speichern
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className={`${btnBase} ${btnNeutral}`}
            >
              <Ban size={14} />
              Abbrechen
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
