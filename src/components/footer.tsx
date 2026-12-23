import { type LucideIcon } from "lucide-react";
import { Button } from "./button";

interface FooterItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface FooterProps {
  activeTab: string;
  setActiveTab: (tabName: string) => void;
  items: FooterItem[];
  color?: string;
}

export default function Footer({
  activeTab,
  setActiveTab,
  items,
  color = "text-cyan-400",
}: FooterProps) {
  const getButtonClass = (tabName: string) => {
    const isActive = activeTab === tabName;
    return `
      group relative flex flex-1 flex-col items-center justify-center gap-1 h-12 max-w-32
      rounded-xl bg-transparent px-2 shadow-none transition-all duration-200
      ${
        isActive
          ? `${color} bg-white/[0.07] ring-1 ring-white/10 hover:bg-white/10`
          : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
      }
    `;
  };

  return (
    <footer className="sticky bottom-0 z-10 h-16 w-full rounded-2xl border border-white/10 bg-slate-900/80 px-2 shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.6)] backdrop-blur-xl">
      <div className="flex h-full items-center justify-around gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <Button
              key={item.id}
              className={getButtonClass(item.id)}
              onClick={() => setActiveTab(item.id)}
            >
              {isActive && (
                <span className="absolute -top-px left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-current shadow-[0_0_10px_currentColor]" />
              )}
              <Icon
                size={20}
                className={`transition-transform duration-200 ${
                  isActive ? "scale-110" : "group-hover:scale-105"
                }`}
              />
              <span
                className={`text-[11px] ${isActive ? "font-semibold" : "font-medium"}`}
              >
                {item.label}
              </span>
            </Button>
          );
        })}
      </div>
    </footer>
  );
}
