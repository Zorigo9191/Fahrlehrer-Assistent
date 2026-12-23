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
import { Ban, Eye, EyeOff, Save } from "lucide-react";
import { useState } from "react";
import { createInstructor } from "./instructorService/InstructorService";
import { appToast } from "@/toast/appToast.tsx";

type instructorCreateFormProps = {
  onClose: () => void;
};

const labelBase =
  "text-[11px] font-semibold uppercase tracking-wider text-amber-300";

const inputBase =
  "h-9 w-full min-w-0 rounded-xl border-white/10 bg-white/5 px-3 text-xs text-slate-100 placeholder:text-slate-500 transition outline-none focus-visible:bg-white/10 focus:!border-amber-400 focus-visible:!border-amber-400 focus-visible:!ring-2 focus-visible:!ring-amber-400/30";

const btnBase =
  "flex h-9 w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition";

const btnAmber =
  "border-amber-400/20 bg-amber-500/5 text-amber-300 hover:border-amber-400/50 hover:bg-amber-500/15 hover:text-amber-200";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

export default function InstructorCreateForm({
  onClose,
}: instructorCreateFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [teachingClasses, setTeachingClasses] = useState<string[]>([]);

  const handleSave = async () => {
    const { error } = await createInstructor({
      first_name: firstName,
      last_name: lastName,
      email,
      password,
      phone_number: phoneNumber,
      teaching_classes: teachingClasses,
    });

    if (error) {
      console.log("Supabase error:", error);
      appToast.warning(String(error));
      return;
    }
    console.log("Instructor saved");
    appToast.success("Fahrlehrer-Konto erstellt.");
    onClose();
  };

  return (
    <div className="flex w-full min-w-0 items-center justify-center overflow-x-hidden">
      <Card className="w-full max-w-lg min-w-0 rounded-2xl border border-amber-400/20 bg-slate-900/90 text-slate-200 shadow-2xl shadow-black/50 backdrop-blur-xl">
        <CardHeader className="border-b border-white/10 pb-4">
          <CardTitle className="flex items-center gap-2 text-sm font-bold text-white">
            <span className="h-4 w-1 shrink-0 rounded-full bg-gradient-to-b from-amber-400 to-orange-600" />
            Fahrlehrer-Konto erstellen
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Trage die vollständigen Daten für den neuen Fahrlehrer ein.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3.5 pt-4 text-xs text-slate-200">
          {/* Namen */}
          <div className="space-y-1.5">
            <Label htmlFor="firstName" className={labelBase}>
              Vorname
            </Label>
            <Input
              id="firstName"
              type="text"
              placeholder="Vorname"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className={inputBase}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lastName" className={labelBase}>
              Nachname
            </Label>
            <Input
              id="lastName"
              type="text"
              placeholder="Nachname"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className={inputBase}
              required
            />
          </div>

          {/* Email Adresse */}
          <div className="space-y-1.5">
            <Label htmlFor="email" className={labelBase}>
              E-Mail
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="max@example.com"
              className={inputBase}
            />
          </div>

          {/* Passwort */}
          <div className="space-y-1.5">
            <Label htmlFor="password" className={labelBase}>
              Passwort vergeben
            </Label>
            <div className="relative flex items-center">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`${inputBase} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-amber-300 focus:outline-none"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Ausbildungsklasse */}
          <div className="space-y-1.5">
            <Label htmlFor="klasse" className={labelBase}>
              Ausbildungsklasse
            </Label>
            <Input
              id="klasse"
              type="text"
              placeholder="B, BE, A"
              onChange={(e) =>
                setTeachingClasses(
                  e.target.value.split(",").map((item) => item.trim()),
                )
              }
              className={inputBase}
              required
            />
          </div>

          {/* Telefonnummer */}
          <div className="space-y-1.5">
            <Label htmlFor="telefon" className={labelBase}>
              Telefonnummer
            </Label>
            <Input
              id="telefon"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+49 ..........."
              className={inputBase}
              required
            />
          </div>
        </CardContent>

        <CardFooter className="border-t border-white/10 pt-4">
          <div className="flex w-full gap-2.5">
            <Button
              variant="ghost"
              type="button"
              onClick={handleSave}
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
