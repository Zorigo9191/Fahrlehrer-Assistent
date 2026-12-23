import AcceptedDrivingLesson from "../sharedAppointmentCards/AcceptedDrivingLesson.tsx";

export default function HiddenLessons({
  studentId,
  refreshKey,
}: {
  studentId: string;
  refreshKey: number;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 overflow-x-hidden py-4 text-slate-200">
      {/* Header */}
      <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/20 via-teal-600/15 to-slate-900/80 px-4 py-2.5 text-white shadow-[0_10px_30px_-15px_rgba(16,185,129,0.35)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-emerald-400/20 blur-2xl" />
        <h5 className="relative flex items-center gap-2 text-sm font-bold tracking-tight text-emerald-100">
          <span className="h-3.5 w-1 rounded-full bg-gradient-to-b from-emerald-400 to-teal-500" />
          Gebuchte Fahrstunden
        </h5>
      </div>

      <div className="flex flex-wrap gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur">
        <AcceptedDrivingLesson
          role="student"
          variant="hidden"
          studentId={studentId}
          refreshCount={refreshKey}
        />
      </div>
    </div>
  );
}
