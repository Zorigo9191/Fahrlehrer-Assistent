import { Button } from "@/components/button";
import { Field, FieldGroup, FieldLabel } from "@/components/field";
import { Input } from "@/components/input";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase.ts";

type Role = "student" | "instructor" | "office";

interface LoginFormProps {
  buttonColor: string;
  role: Role | undefined;
}

export function LoginForm({ buttonColor, role }: LoginFormProps) {
  const navigate = useNavigate();

  // Fokus-Rahmen in der Farbe der jeweiligen Rolle
  const focusColor =
    role === "student"
      ? "focus:!border-emerald-400 focus-visible:!border-emerald-400 focus-visible:!ring-2 focus-visible:!ring-emerald-400/40"
      : role === "instructor"
        ? "focus:!border-cyan-400 focus-visible:!border-cyan-400 focus-visible:!ring-2 focus-visible:!ring-cyan-400/40"
        : role === "office"
          ? "focus:!border-amber-400 focus-visible:!border-amber-400 focus-visible:!ring-2 focus-visible:!ring-amber-400/40"
          : "focus:!border-white/40 focus-visible:!border-white/40 focus-visible:!ring-2 focus-visible:!ring-white/20";
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    //  direkt aus dem Formular auslesen
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // 1. Bei Supabase anmelden
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError || !authData.user) {
      setLoading(false);
      setError("E-Mail oder Passwort ist falsch.");
      return;
    }

    // Rolle aus der 'profiles'-Tabelle abrufen
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();

    console.log(profileData, profileError);
    if (profileError || !profileData) {
      setLoading(false);
      await supabase.auth.signOut();
      setError("Kein zugehöriges Benutzerprofil gefunden.");
      return;
    }

    if (role && profileData.role !== role) {
      setLoading(false);
      await supabase.auth.signOut();
      // Sofort wieder ausloggen, wenn der Bereich falsch ist!
      setError(
        `Zugriff verweigert. Du bist als ${profileData.role} registriert.`,
      );
      return;
    }

    setLoading(false);

    switch (profileData.role) {
      case "student":
        navigate("/dashboard/student");
        break;

      case "instructor":
        navigate("/dashboard/instructor");
        break;

      case "office":
        navigate("/dashboard/office");
        break;

      default:
        navigate("/");
    }
  }

  return (
    <form
      onSubmit={handleLogin}
      className="mx-auto w-full max-w-sm text-slate-200"
    >
      <FieldGroup className="space-y-5 sm:space-y-6">
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300 backdrop-blur-sm">
            {error}
          </div>
        )}

        <Field>
          <FieldLabel
            htmlFor="email"
            className="text-xs font-medium uppercase tracking-wider text-slate-400"
          >
            E-Mail-Adresse
          </FieldLabel>

          <Input
            id="email"
            name="email"
            type="email"
            placeholder="max@mustermann.de"
            required
            className={`h-12 w-full rounded-xl border-white/10 bg-white/5 px-4 text-base text-white placeholder:text-slate-500 transition outline-none focus-visible:bg-white/10 ${focusColor} md:h-11`}
          />
        </Field>

        <Field>
          <FieldLabel
            htmlFor="password"
            className="text-xs font-medium uppercase tracking-wider text-slate-400"
          >
            Passwort
          </FieldLabel>

          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••••••••••"
              required
              className={`h-12 w-full rounded-xl border-white/10 bg-white/5 pl-4 pr-12 text-base text-white placeholder:text-slate-500 transition outline-none focus-visible:bg-white/10 ${focusColor} md:h-11`}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </Field>

        <Button
          type="submit"
          disabled={loading}
          className={`
            mt-4
            h-12
            w-full
            rounded-xl
            font-semibold
            tracking-wide
            text-white
            transition
            duration-300
            hover:-translate-y-0.5
            disabled:opacity-60
            disabled:hover:translate-y-0
            md:h-11
            text-sm
            ${buttonColor}
          `}
        >
          {loading ? "Wird eingeloggt..." : "Login"}
        </Button>
      </FieldGroup>
    </form>
  );
}
