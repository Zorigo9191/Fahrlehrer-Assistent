import { Button } from "@/components/button";
import { Field, FieldGroup, FieldLabel } from "@/components/field";
import { Input } from "@/components/input";
import Textarea from "@/components/textArea";
import { Ban, Bike, Car, Check, ChevronsUpDown, Save } from "lucide-react";
import { useContext, useState } from "react";
import { createStudentFeedbacks } from "./sharedService/SharedService.ts";
import { appToast } from "@/toast/appToast.tsx";
import { AuthContext } from "../../context/AuthContext.tsx";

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

type FeedbackFormProps = {
  onClose: () => void;
  studentId: string;
};

/* Gemeinsame Styles */
const labelBase =
  "text-[11px] font-semibold uppercase tracking-wider text-cyan-300";

const fieldBase =
  "rounded-xl border border-white/10 bg-white/5 px-3 text-xs text-slate-100 placeholder:text-slate-500 transition outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20";

const inputBase = `${fieldBase} h-9 [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-80`;

const textareaBase = `${fieldBase} h-24 resize-none py-2`;

const btnBase =
  "flex h-9 w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const btnCyan =
  "border-cyan-400/20 bg-cyan-500/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

/* Gemeinsame Popover-Styles (gleich wie in ExamCard und StudentList) */
const popoverTrigger =
  "justify-between bg-slate-900 font-normal text-slate-400 hover:text-slate-300";

const popoverContent = "z-[9999] border-white/10 bg-white p-0 text-black";

const popoverCommand = "bg-white text-black";

// Scrollleiste ausblenden, Scrollen bleibt möglich
const popoverList =
  "bg-white text-black [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const popoverGroup = "bg-white text-black";

const popoverItem =
  "bg-white text-black data-[selected=true]:bg-sky-500/40 data-[selected=true]:text-black";

export default function FeedbackForm({
  onClose,
  studentId,
}: FeedbackFormProps) {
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

  const [selectedClass, setSelectedClass] = useState("B197");
  const [lessonDay, setLessonDay] = useState<string>("");
  const [feedbackData, setFeedbackData] = useState({
    verkehrsbeobachtung: "",
    geschwindigkeit: "",
    fahrzeugpositionierung: "",
    kommunikation: "",
    fahrzeugbedienung: "",
    allgemeines: "",
  });

  const handleChangeFeedbacks = (field: string, value: string) => {
    setFeedbackData((prev) => ({ ...prev, [field]: value }));
  };

  const instructorId = useContext(AuthContext)?.session?.user?.id;
  if (!instructorId) {
    return <div className="p-4 text-xs text-slate-400">Lädt Fahrlehrer...</div>;
  }

  const selectedLicense = licenseClasses.find(
    (license) => license.value === selectedClass,
  );

  async function handleSaveFeedback(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const { data, error } = await createStudentFeedbacks({
        feedback: JSON.stringify(feedbackData),
        license_class: selectedClass,
        student_id: studentId,
        created_at: lessonDay,
      });

      if (error) {
        throw error;
      }

      console.log("Feedbacks gespeichert:", data);

      appToast.success("Feedback wurde gespeichert");
      onClose();
    } catch (error) {
      console.error(error);

      appToast.warning("Feedback konnte nicht gespeichert werden");
    }
  }

  return (
    <form
      className="mx-auto mt-2 w-full max-w-md text-xs text-slate-200 scrollbar-none"
      onSubmit={handleSaveFeedback}
    >
      <FieldGroup className="space-y-4">
        <Field className="space-y-2">
          <FieldLabel htmlFor="date" className={labelBase}>
            Datum der Fahrstunde
          </FieldLabel>

          <Input
            id="date"
            value={lessonDay || ""}
            type="date"
            className={inputBase}
            onChange={(e) => setLessonDay(e.target.value)}
          />
        </Field>

        <Field className="space-y-2">
          <FieldLabel className={labelBase}>Führerscheinklasse</FieldLabel>

          <div className="flex items-center gap-2">
            {selectedLicense?.type === "bike" ? (
              <Bike className="text-cyan-300" size={18} />
            ) : (
              <Car className="text-cyan-300" size={18} />
            )}

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  role="combobox"
                  style={{ colorScheme: "dark" }}
                  className={`w-28 ${popoverTrigger} ${inputBase}`}
                >
                  <span className="truncate">{selectedClass}</span>
                  <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-60" />
                </Button>
              </PopoverTrigger>

              <PopoverContent
                style={{ colorScheme: "light" }}
                className={`w-32 ${popoverContent}`}
              >
                <Command className={popoverCommand}>
                  <CommandList className={popoverList}>
                    <CommandGroup className={popoverGroup}>
                      {licenseClasses.map((category) => (
                        <CommandItem
                          key={category.value}
                          value={category.value}
                          onSelect={() => setSelectedClass(category.value)}
                          className={popoverItem}
                        >
                          <Check
                            className={`mr-2 h-4 w-4 text-black ${
                              selectedClass === category.value
                                ? "opacity-100"
                                : "opacity-0"
                            }`}
                          />
                          {category.value}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </Field>

        <Field className="space-y-2">
          <FieldLabel className={labelBase}>Verkehrsbeobachtung</FieldLabel>

          <Textarea
            value={feedbackData.verkehrsbeobachtung}
            onChange={(e) =>
              handleChangeFeedbacks("verkehrsbeobachtung", e.target.value)
            }
            placeholder="..."
            className={textareaBase}
          />
        </Field>

        <Field className="space-y-2">
          <FieldLabel className={labelBase}>Geschwindigkeit</FieldLabel>

          <Textarea
            value={feedbackData.geschwindigkeit}
            onChange={(e) =>
              handleChangeFeedbacks("geschwindigkeit", e.target.value)
            }
            placeholder="..."
            className={textareaBase}
          />
        </Field>

        <Field className="space-y-2">
          <FieldLabel className={labelBase}>Fahrzeugpositionierung</FieldLabel>

          <Textarea
            value={feedbackData.fahrzeugpositionierung}
            onChange={(e) =>
              handleChangeFeedbacks("fahrzeugpositionierung", e.target.value)
            }
            placeholder="..."
            className={textareaBase}
          />
        </Field>

        <Field className="space-y-2">
          <FieldLabel className={labelBase}>Kommunikation</FieldLabel>

          <Textarea
            value={feedbackData.kommunikation}
            onChange={(e) =>
              handleChangeFeedbacks("kommunikation", e.target.value)
            }
            placeholder="..."
            className={textareaBase}
          />
        </Field>

        <Field className="space-y-2">
          <FieldLabel className={labelBase}>Fahrzeugbedienung</FieldLabel>

          <Textarea
            value={feedbackData.fahrzeugbedienung}
            onChange={(e) =>
              handleChangeFeedbacks("fahrzeugbedienung", e.target.value)
            }
            placeholder="..."
            className={textareaBase}
          />
        </Field>

        <Field className="space-y-2">
          <FieldLabel className={labelBase}>Allgemeines Feedback</FieldLabel>

          <Textarea
            value={feedbackData.allgemeines}
            onChange={(e) =>
              handleChangeFeedbacks("allgemeines", e.target.value)
            }
            placeholder="..."
            className={textareaBase}
          />
        </Field>

        <div className="flex gap-2 pt-2">
          <Button
            type="submit"
            variant="ghost"
            className={`${btnBase} ${btnCyan}`}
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
      </FieldGroup>
    </form>
  );
}
