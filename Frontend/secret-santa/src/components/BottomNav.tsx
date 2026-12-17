import { cn } from "@/lib/utils";
import type { View } from "@/App";

interface NavItem {
  key: View;
  label: string;
  icon: React.ReactNode;
}

interface Props {
  items: NavItem[];
  active: View;
  onNavigate: (view: View) => void;
}

export function BottomNav({ items, active, onNavigate }: Props) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-emerald-100 bg-white/95 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition",
                isActive
                  ? "text-emerald-700"
                  : "text-emerald-900/50 hover:text-emerald-700"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-xl transition",
                  isActive ? "bg-emerald-100" : "bg-transparent"
                )}
              >
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}