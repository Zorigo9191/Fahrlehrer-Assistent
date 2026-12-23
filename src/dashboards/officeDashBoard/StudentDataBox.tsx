import { Card } from "@/components/card";
import { useDraggable } from "@dnd-kit/core";
import { Label } from "@radix-ui/react-label";
import { Pencil, MessageSquare } from "lucide-react";
import { CSS } from "@dnd-kit/utilities";

type StudentDataBoxProps = {
  id: string;
  studentName: string | null;
  licenseClass: string | null;
  instructorName: string | null;
  examDate: string;
  studentAppointment: string | null;
  examTime: string;
  status: string | null;
  notes: string | null;

  onEdit?: () => void;
  onNote?: () => void;
};

export default function StudentDataBox(props: StudentDataBoxProps) {
  const {
    id,
    studentName,
    licenseClass,
    instructorName,
    examDate,
    studentAppointment,
    examTime,
    status,
    notes,
    onEdit,
    onNote,
  } = props;

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
  });

  const styleObject = {
    transform: CSS.Translate.toString(transform),
  };

  const formattedDate = examDate
    ? new Date(examDate).toLocaleDateString("de-DE")
    : "-";

  const displayTime = studentAppointment || examTime || "00:00";

  return (
    <Card
      className="flex w-full cursor-grab select-none flex-col gap-1.5 overflow-hidden rounded-xl border border-white/10 bg-slate-900/90 p-3 text-slate-200 shadow-lg shadow-black/30 backdrop-blur transition hover:border-amber-400/40 hover:bg-slate-900 active:cursor-grabbing"
      ref={setNodeRef}
      style={styleObject}
      {...listeners}
      {...attributes}
    >
      <div className="flex flex-wrap gap-1 text-xs">
        <Label className="font-semibold text-amber-300">Name:</Label>
        <p className="text-slate-100">
          {studentName || "Kein Schüler zugewiesen"}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span className="flex items-center gap-1">
          <Label className="font-semibold text-amber-300">Klasse:</Label>
          <span className="text-slate-100">{licenseClass || "-"}</span>
        </span>
        <span className="flex items-center gap-1">
          <Label className="font-semibold text-amber-300">FL:</Label>
          <span className="text-slate-100">{instructorName || "-"}</span>
        </span>
      </div>

      <div className="flex flex-wrap gap-1 text-xs">
        <Label className="font-semibold text-amber-300">Prüfungstag:</Label>
        <p className="text-slate-100">{formattedDate}</p>
      </div>

      <div className="flex flex-wrap gap-1 text-xs">
        <Label className="font-semibold text-amber-300">Uhrzeit:</Label>
        <p className="text-slate-100">{displayTime}</p>
      </div>

      {notes && (
        <div className="mt-0.5 flex flex-wrap gap-1 rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-2 py-1 text-xs">
          <Label className="font-semibold text-cyan-300">Notiz:</Label>
          <p className="break-words text-cyan-100">{notes}</p>
        </div>
      )}

      {/* Verhindert, dass Klicks auf die Buttons das Drag-System auslösen */}
      <div
        className="mt-1.5 flex justify-end gap-1.5"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Schüler bearbeiten"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-amber-400/25 bg-amber-500/10 text-amber-300 transition hover:border-amber-400/50 hover:bg-amber-500/20 hover:text-amber-200"
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.();
          }}
        >
          <Pencil size={13} />
        </button>

        {status !== "green" && (
          <button
            type="button"
            aria-label="Notiz bearbeiten"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-500/10 text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-500/20 hover:text-cyan-200"
            onClick={(e) => {
              e.stopPropagation();
              onNote?.();
            }}
          >
            <MessageSquare size={13} />
          </button>
        )}
      </div>
    </Card>
  );
}
