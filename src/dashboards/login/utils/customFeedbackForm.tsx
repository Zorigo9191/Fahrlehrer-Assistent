import { useState } from "react";
import { Field, FieldGroup, FieldLabel } from "../../../components/field.tsx";
import { Input } from "../../../components/input.tsx";
import Textarea from "../../../components/textArea.tsx";
import { Button } from "../../../components/button.tsx";
import { Ban, CheckCircle2, MessageCircle, Save } from "lucide-react";

export function CustomFeedbackForm({ onClose }: { onClose: () => void }) {
  const [customComment, setCustomComment] = useState("");
  const [commentTouched, setCommentTouched] = useState(false);
  const [customEmail, setCustomEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isValidComment = (value: string) => value.trim().length >= 5;
  const isValidEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

  const showCommentError = commentTouched && !isValidComment(customComment);
  const showEmailError = emailTouched && !isValidEmail(customEmail);

  const handleSaveCustomFeedback = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEmailTouched(true);
    setCommentTouched(true);
    if (!isValidEmail(customEmail) || !isValidComment(customComment)) return;

    setSubmitted(true);
  };

  const cardBase =
    "w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/80 p-6 text-sm text-slate-300 shadow-2xl shadow-black/40 backdrop-blur-xl";

  const fieldBase =
    "rounded-xl border-white/10 bg-white/5 px-3 text-xs text-white placeholder:text-slate-500 transition outline-none focus-visible:bg-white/10 focus:!border-cyan-400 focus-visible:!border-cyan-400 focus-visible:!ring-2 focus-visible:!ring-cyan-400/40 aria-invalid:!border-red-400/60 aria-invalid:!ring-red-400/20";

  const labelBase =
    "text-xs font-medium uppercase tracking-wider text-slate-400";

  const ghostButton =
    "flex h-9 flex-1 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition";

  if (submitted) {
    return (
      <div className={cardBase}>
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 ring-1 ring-emerald-400/30">
            <CheckCircle2 className="h-6 w-6 text-emerald-300" />
          </div>
          <p className="text-sm font-semibold text-white">
            Vielen Dank für Ihr Feedback!
          </p>
        </div>

        <div className="mt-2 flex w-full justify-end">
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

  return (
    <form
      className={`${cardBase} mx-auto scrollbar-none`}
      onSubmit={handleSaveCustomFeedback}
    >
      {/* Kopfzeile */}
      <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
          <MessageCircle className="h-4 w-4 text-white" />
        </div>
        <h2 className="text-base font-semibold text-white">Feedback & Hilfe</h2>
      </div>

      <FieldGroup className="space-y-4">
        <Field>
          <FieldLabel htmlFor="email" className={labelBase}>
            Bitte geben Sie Ihre E-Mail-Adresse ein
          </FieldLabel>

          <Input
            id="email"
            value={customEmail}
            type="email"
            aria-invalid={showEmailError}
            className={`h-10 ${fieldBase}`}
            onChange={(e) => setCustomEmail(e.target.value)}
            onBlurCapture={() => setEmailTouched(true)}
          />

          {showEmailError && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
              Bitte eine gültige E-Mail eingeben
            </p>
          )}
        </Field>

        <Field>
          <FieldLabel className={labelBase}>
            <p>Haben Sie Feedback für uns?</p>
          </FieldLabel>

          <Textarea
            value={customComment}
            aria-invalid={showCommentError}
            onChange={(e) => setCustomComment(e.target.value)}
            onBlurCapture={() => setCommentTouched(true)}
            placeholder="..."
            className={`h-24 resize-none py-2 ${fieldBase}`}
          />

          {showCommentError && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
              Bitte mindestens 5 Zeichen eingeben
            </p>
          )}
        </Field>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <Button
            type="submit"
            variant="ghost"
            className={`${ghostButton} border-cyan-400/20 bg-cyan-500/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200`}
          >
            <Save className="h-4 w-4" />
            Feedback senden
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className={`${ghostButton} border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white`}
          >
            <Ban className="h-4 w-4" />
            Abbrechen
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
