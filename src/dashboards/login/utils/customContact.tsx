import { User, Building2, Mail, Phone, MapPin } from "lucide-react";
import { Button } from "../../../components/button.tsx";

export function ContactCard({ onClose }: { onClose: () => void }) {
  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/80 p-6 text-sm text-slate-300 shadow-2xl shadow-black/40 backdrop-blur-xl">
      {/* Kopfzeile mit Name und Firma */}
      <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
          <User className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-base font-semibold text-white">Zo En</p>
          <p className="flex items-center gap-1.5 text-xs text-slate-400">
            <Building2 className="h-3.5 w-3.5" />
            ZO Digital GmbH
          </p>
        </div>
      </div>

      {/* Kontaktdaten & Adresse */}
      <div className="mb-6 space-y-3 text-xs sm:text-sm">
        <div className="flex items-center gap-3">
          <Mail className="h-4 w-4 shrink-0 text-slate-400" />
          <a
            href="mailto:info@zo-digital.example"
            className="text-cyan-300 transition hover:text-cyan-200 hover:underline"
          >
            info@zo-digital.example
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Phone className="h-4 w-4 shrink-0 text-slate-400" />
          <a href="tel:+4915123456789" className="transition hover:text-white">
            +49 151 23456789
          </a>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <div className="leading-relaxed">
            <p>Hauptstraße 42</p>
            <p>10115 Beispielstadt</p>
            <p className="text-slate-400">Deutschland</p>
          </div>
        </div>
      </div>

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
