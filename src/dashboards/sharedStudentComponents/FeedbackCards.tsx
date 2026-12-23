import { Button } from "@/components/button";
import { Ban, Bike, Car, Pencil, Save } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getFeedbacks,
  updateStudentFeedback,
} from "./sharedService/SharedService.ts";
import type { Database } from "../../types/database.types.ts";
import { appToast } from "@/toast/appToast.tsx";

type FeedbackCardProps = {
  studentId: string;
};

type FeedbackContent = {
  verkehrsbeobachtung?: string;
  geschwindigkeit?: string;
  fahrzeugpositionierung?: string;
  kommunikation?: string;
  fahrzeugbedienung?: string;
  allgemein?: string;
};

type feedBacksUpdate =
  Database["public"]["Tables"]["student_feedback"]["Update"];

/* Gemeinsame Styles */
const labelBase =
  "text-[11px] font-semibold uppercase tracking-wider text-cyan-300";

const textareaBase =
  "min-h-20 w-full resize-none rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20";

const btnBase =
  "flex h-9 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const btnCyan =
  "border-cyan-400/20 bg-cyan-500/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

const fields: { key: keyof FeedbackContent; label: string }[] = [
  { key: "verkehrsbeobachtung", label: "Verkehrsbeobachtung" },
  { key: "geschwindigkeit", label: "Geschwindigkeit" },
  { key: "fahrzeugpositionierung", label: "Fahrzeugpositionierung" },
  { key: "kommunikation", label: "Kommunikation" },
  { key: "fahrzeugbedienung", label: "Fahrzeugbedienung" },
  { key: "allgemein", label: "Allgemein" },
];

export default function FeedbackCards({ studentId }: FeedbackCardProps) {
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

  const [loading, setLoading] = useState(false);
  const [feedbacks, setFeedbacks] = useState<feedBacksUpdate[]>([]);

  // Speichert die ID des Feedbacks, das gerade bearbeitet wird (null = keins)
  const [editingId, setEditingId] = useState<number | null>(null);

  // Hält die temporären Formulardaten während der Bearbeitung
  const [formData, setFormData] = useState<FeedbackContent>({});

  async function loadFeedback() {
    setLoading(true);
    const { data, error } = await getFeedbacks(studentId);

    if (error || !data) {
      console.error("Fehler beim Laden:", error);
      appToast.error("Fehler beim Laden der Feedbacks!");
      setLoading(false);
      return;
    }

    setFeedbacks(data);
    setLoading(false);
  }

  useEffect(() => {
    loadFeedback();
  }, []);

  // Startet den Bearbeitungsmodus
  const handleStartEdit = (item: feedBacksUpdate) => {
    setEditingId(item.id ?? null);
    const parsedFeedback =
      typeof item.feedback === "string"
        ? JSON.parse(item.feedback)
        : item.feedback;

    setFormData({ ...parsedFeedback });
  };

  // Ändert Werte im temporären State
  const handleChange = (field: string, value: string) => {
    setFormData((prev: FeedbackContent) => ({
      ...prev,
      [field]: value,
    }));
  };

  //Speichern in die Datenbank
  const handleSave = async (id: number) => {
    setLoading(true);

    try {
      //  das formData-Objekt wieder in einen String um,
      const feedbackPayload = JSON.stringify(formData);

      const { error } = await updateStudentFeedback(
        studentId,
        id,
        feedbackPayload,
      );
      if (error) {
        console.error("Fehler beim Speichern:", error);
        appToast.warning("Feedback konnte nicht gespeichert werden");
        setLoading(false);
        return;
      }

      console.log("Erfolgreich gespeichert für ID:", id);
      appToast.success("Feedback wurde aktualisiert");

      // Bearbeitungsmodus beenden
      setEditingId(null);

      //  neu  laden
      await loadFeedback();
    } catch (err) {
      console.error("Unerwarteter Fehler", err);
      appToast.error("Unerwarteter Fehler beim Speichern");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-10 flex max-h-[90vh] w-full max-w-3xl flex-col items-center gap-3 overflow-y-auto break-all scrollbar-none">
      {loading && (
        <p className="py-6 text-center text-xs font-medium text-slate-400">
          Lade Feedbacks...
        </p>
      )}

      {!loading && feedbacks.length === 0 && (
        <p className="py-6 text-center text-xs font-medium text-slate-400">
          Keine Feedbacks gefunden
        </p>
      )}

      {!loading &&
        feedbacks.map((item) => {
          const isEditing = editingId === item.id;

          const feedbackData =
            typeof item.feedback === "string"
              ? JSON.parse(item.feedback)
              : item.feedback;

          const currentLicense = licenseClasses.find(
            (license) => license.value === item.license_class,
          );

          const formattedDate = item.created_at
            ? new Date(item.created_at).toLocaleDateString("de-DE")
            : "Unbekannt";

          return (
            <div
              key={item.id}
              className="flex w-full flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 shadow-xl shadow-black/20 backdrop-blur transition hover:border-cyan-400/20 hover:bg-white/[0.04]"
            >
              {/* Kopfzeile */}
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                  <span className="h-4 w-1 rounded-full bg-gradient-to-b from-cyan-400 to-sky-600" />
                  Feedback vom {formattedDate}
                </h2>

                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200">
                  <strong className="text-slate-400">Klasse:</strong>
                  <span className="font-semibold">{item.license_class}</span>
                  {currentLicense?.type === "bike" ? (
                    <Bike className="text-cyan-300" size={16} />
                  ) : (
                    <Car className="text-cyan-300" size={16} />
                  )}
                </div>
              </div>

              {/* Felder */}
              <div className="flex max-h-[60vh] w-full flex-col gap-2 overflow-y-auto scrollbar-none">
                {fields.map(({ key, label }) => (
                  <div
                    key={key}
                    className="flex w-full flex-col gap-1.5 rounded-xl border border-white/5 bg-white/[0.02] p-3"
                  >
                    <h3 className={labelBase}>{label}</h3>
                    {isEditing ? (
                      <textarea
                        className={textareaBase}
                        value={formData[key] || ""}
                        onChange={(e) => handleChange(key, e.target.value)}
                      />
                    ) : (
                      <p className="text-xs text-slate-200">
                        {feedbackData?.[key]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/*  umschalten je nach Status */}
              {isEditing ? (
                <div className="flex w-full gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => setEditingId(null)}
                    className={`${btnBase} ${btnNeutral} flex-1`}
                  >
                    <Ban size={14} /> Abbrechen
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      if (item.id) handleSave(item.id);
                    }}
                    className={`${btnBase} ${btnCyan} flex-1`}
                  >
                    <Save size={14} /> Speichern
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => handleStartEdit(item)}
                  className={`${btnBase} ${btnCyan} w-full sm:w-52`}
                >
                  <Pencil size={14} /> Bearbeiten
                </Button>
              )}
            </div>
          );
        })}
    </div>
  );
}
