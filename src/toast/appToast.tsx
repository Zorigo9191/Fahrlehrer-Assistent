import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Trash2,
  XCircle,
  type LucideIcon,
} from "lucide-react";

type Variant = "success" | "error" | "warning" | "info" | "delete";

const variants: Record<
  Variant,
  { icon: LucideIcon; iconColor: string; box: string; title: string }
> = {
  success: {
    icon: CheckCircle2,
    iconColor: "text-emerald-300",
    box: "border-emerald-400/30 bg-emerald-500/10 shadow-emerald-500/10",
    title: "text-emerald-200",
  },
  error: {
    icon: XCircle,
    iconColor: "text-rose-300",
    box: "border-rose-400/30 bg-rose-500/10 shadow-rose-500/10",
    title: "text-rose-200",
  },
  warning: {
    icon: AlertTriangle,
    iconColor: "text-amber-300",
    box: "border-amber-400/30 bg-amber-500/10 shadow-amber-500/10",
    title: "text-amber-200",
  },
  info: {
    icon: Info,
    iconColor: "text-cyan-300",
    box: "border-cyan-400/30 bg-cyan-500/10 shadow-cyan-500/10",
    title: "text-cyan-200",
  },
  delete: {
    icon: Trash2,
    iconColor: "text-rose-300",
    box: "border-rose-400/30 bg-rose-500/10 shadow-rose-500/10",
    title: "text-rose-200",
  },
};

function show(variant: Variant, message: string) {
  const { icon: Icon, iconColor, box, title } = variants[variant];

  toast(message, {
    unstyled: true,
    icon: <Icon className={`h-5 w-5 ${iconColor}`} />,
    classNames: {
      toast: `flex w-full items-center gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-xl bg-slate-900/90 ${box}`,
      title: `text-sm font-medium ${title}`,
      icon: "flex items-center justify-center",
    },
  });
}

export const appToast = {
  success: (message: string) => show("success", message),
  error: (message: string) => show("error", message),
  warning: (message: string) => show("warning", message),
  info: (message: string) => show("info", message),
  delete: (message: string) => show("delete", message),
};
