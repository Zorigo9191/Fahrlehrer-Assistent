import { Button } from "@/components/button";
import { Field, FieldGroup, FieldLabel } from "@/components/field";
import { Input } from "@/components/input";
import { Ban, Bike, Car, Check, ChevronsUpDown, Save } from "lucide-react";
import { useContext, useState } from "react";
import { createPortal } from "react-dom";
import { createStudentWithLicenseClasses } from "./sharedService/SharedService.ts";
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

type StudentRegisterFormProps = {
  onClose: () => void;
};

/* Gemeinsame Styles */
const labelBase =
  "text-[11px] font-semibold uppercase tracking-wider text-cyan-300";

const inputBase =
  "h-9 w-full rounded-xl border-white/10 bg-white/5 px-3 text-xs text-slate-100 placeholder:text-slate-500 transition outline-none focus-visible:bg-white/10 focus:!border-cyan-400 focus-visible:!border-cyan-400 focus-visible:!ring-2 focus-visible:!ring-cyan-400/40";

const editField =
  "h-8 rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-slate-100 outline-none transition focus-visible:border-cyan-400/60 focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-cyan-400/25";

const btnBase =
  "flex h-9 w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const btnCyan =
  "border-cyan-400/20 bg-cyan-500/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200";

const btnNeutral =
  "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white";

/* Gemeinsame Popover-Styles (gleich wie in ExamCard, StudentList, FeedbackForm) */
const popoverTrigger =
  "justify-between bg-slate-900/90 font-normal text-slate-300 hover:border-cyan-400/40 hover:bg-white/10 hover:text-white";

const popoverContent =
  "z-[9999] rounded-xl border-slate-200 bg-white p-0 text-black shadow-2xl";

const popoverCommand = "bg-white text-black";

// Scrollleiste ausblenden, Scrollen bleibt möglich
const popoverList =
  "bg-white text-black [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const popoverGroup = "bg-white text-black";

const popoverItem =
  "cursor-pointer bg-white text-black data-[selected=true]:bg-sky-500/40 data-[selected=true]:text-black";

export default function StudentRegisterForm({
  onClose,
}: StudentRegisterFormProps) {
  const bikeCategories = [
    { value: "AM", type: "bike" },
    { value: "A1", type: "bike" },
    { value: "A2", type: "bike" },
    { value: "A", type: "bike" },
  ];

  const carCategories = [
    { value: "B197", type: "car" },
    { value: "B78", type: "car" },
    { value: "B", type: "car" },
    { value: "BE", type: "car" },
  ];

  const [bikeLicense, setBikeLicense] = useState("");
  const [carLicense, setCarLicense] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const instructorId = useContext(AuthContext)?.session?.user?.id;
  if (!instructorId) {
    return <div className="p-4 text-xs text-slate-400">Lädt Fahrlehrer...</div>;
  }
  async function handleSaveStudent() {
    if (!instructorId) return;

    if (!fullName.trim() || !email.trim() || !password.trim()) {
      appToast.warning("Bitte Name, E-Mail und Passwort eingeben");

      return;
    }

    if (!bikeLicense && !carLicense) {
      appToast.warning("Bitte mindestens eine Führerscheinklasse auswählen");

      return;
    }

    const categories = [bikeLicense, carLicense].filter(Boolean);

    const { error } = await createStudentWithLicenseClasses(
      {
        full_name: fullName,
        email: email,
        password: password,
      },
      categories,
    );

    // Falls E-Mail bereits vorhanden
    if (error) {
      const errorCode =
        typeof error === "object" && error !== null && "code" in error
          ? (error as { code?: string }).code
          : undefined;

      const errorMessage = error instanceof Error ? error.message : undefined;

      if (
        errorCode === "23505" ||
        errorMessage ===
          "User existiert bereits, aber kein Schüler-Datensatz wurde gefunden."
      ) {
        appToast.warning(
          "Dieser Schüler mit dieser E-Mail-Adresse existiert bereits",
        );
        return;
      }

      // anderer Fehler
      appToast.error("Schüler konnte nicht angelegt werden");

      return;
    }

    // erfolgreich gespeichert
    appToast.success("Schüler wurde erfolgreich angelegt");

    onClose();
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSaveStudent();
      }}
      className="mx-auto mt-2 w-full max-w-md"
    >
      <FieldGroup className="space-y-5">
        <Field className="space-y-2">
          <FieldLabel htmlFor="name" className={labelBase}>
            Name eingeben
          </FieldLabel>
          <Input
            className={inputBase}
            id="name"
            type="text"
            placeholder="Max Mustermann"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </Field>

        <Field className="space-y-2">
          <FieldLabel htmlFor="email" className={labelBase}>
            E-Mail-Adresse
          </FieldLabel>
          <Input
            className={inputBase}
            id="email"
            type="email"
            placeholder="max@mustermann.de"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        {/* Neues Passwort-Feld */}
        <Field className="space-y-2">
          <FieldLabel htmlFor="password" className={labelBase}>
            Passwort
          </FieldLabel>
          <Input
            className={inputBase}
            id="password"
            type="password"
            placeholder="Mindestens 6 Zeichen"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        {/* Führerscheinklassen */}
        <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-4">
          {/* Bike Dropdown */}
          <div className="flex items-center gap-2">
            <Bike className="text-cyan-300" size={18} />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  role="combobox"
                  style={{ colorScheme: "dark" }}
                  className={`w-24 ${popoverTrigger} ${editField}`}
                >
                  <span
                    className={`truncate ${
                      bikeLicense
                        ? "font-medium text-slate-100"
                        : "text-slate-400"
                    }`}
                  >
                    {bikeLicense || "-"}
                  </span>
                  <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-60" />
                </Button>
              </PopoverTrigger>

              {createPortal(
                <PopoverContent
                  style={{ colorScheme: "light" }}
                  className={`w-32 ${popoverContent}`}
                >
                  <Command className={popoverCommand}>
                    <CommandList className={popoverList}>
                      <CommandGroup className={popoverGroup}>
                        <CommandItem
                          value="-"
                          onSelect={() => setBikeLicense("")}
                          className={popoverItem}
                        >
                          <Check
                            className={`mr-2 h-4 w-4 text-black ${
                              bikeLicense === "" ? "opacity-100" : "opacity-0"
                            }`}
                          />
                          -
                        </CommandItem>

                        {bikeCategories.map((category) => (
                          <CommandItem
                            key={category.value}
                            value={category.value}
                            onSelect={() => setBikeLicense(category.value)}
                            className={popoverItem}
                          >
                            <Check
                              className={`mr-2 h-4 w-4 text-black ${
                                bikeLicense === category.value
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
                </PopoverContent>,
                document.body,
              )}
            </Popover>
          </div>

          {/* Car Dropdown */}
          <div className="flex items-center gap-2">
            <Car className="text-cyan-300" size={18} />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  role="combobox"
                  style={{ colorScheme: "dark" }}
                  className={`w-24 ${popoverTrigger} ${editField}`}
                >
                  <span
                    className={`truncate ${
                      carLicense
                        ? "font-medium text-slate-100"
                        : "text-slate-400"
                    }`}
                  >
                    {carLicense || "-"}
                  </span>
                  <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-60" />
                </Button>
              </PopoverTrigger>

              {createPortal(
                <PopoverContent
                  style={{ colorScheme: "light" }}
                  className={`w-32 ${popoverContent}`}
                >
                  <Command className={popoverCommand}>
                    <CommandList className={popoverList}>
                      <CommandGroup className={popoverGroup}>
                        <CommandItem
                          value="-"
                          onSelect={() => setCarLicense("")}
                          className={popoverItem}
                        >
                          <Check
                            className={`mr-2 h-4 w-4 text-black ${
                              carLicense === "" ? "opacity-100" : "opacity-0"
                            }`}
                          />
                          -
                        </CommandItem>

                        {carCategories.map((category) => (
                          <CommandItem
                            key={category.value}
                            value={category.value}
                            onSelect={() => setCarLicense(category.value)}
                            className={popoverItem}
                          >
                            <Check
                              className={`mr-2 h-4 w-4 text-black ${
                                carLicense === category.value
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
                </PopoverContent>,
                document.body,
              )}
            </Popover>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            type="submit"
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
