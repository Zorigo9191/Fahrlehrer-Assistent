import { Info } from "lucide-react";
import { Button } from "../../../components/button.tsx";

export function AboutApp({ onClose }: { onClose: () => void }) {
  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/80 p-6 text-sm text-slate-300 shadow-2xl shadow-black/40 backdrop-blur-xl">
      <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
          <Info className="h-4 w-4 text-white" />
        </div>
        <h2 className="text-base font-semibold text-white">Über die App</h2>
      </div>

      <p className="mb-6 leading-relaxed text-slate-300">
        Diese moderne App wurde speziell für den Einsatz in Fahrschulen
        entwickelt. Sie unterstützt Fahrlehrer dabei, ihren Arbeitsalltag
        effizienter zu organisieren und verschiedene Aufgaben zentral zu
        verwalten. Ziel der Anwendung ist es, den Fahrschulalltag zu
        vereinfachen und Fahrlehrern möglichst viele organisatorische Aufgaben
        abzunehmen.
      </p>

      <div className="flex w-full justify-end">
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          className="h-9 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-white hover:bg-white/15 hover:text-white"
        >
          Schließen
        </Button>
      </div>
    </div>
  );
}
