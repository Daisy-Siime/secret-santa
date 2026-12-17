import { Gift, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { View } from "@/App";

interface Props {
  view: View;
  onNavigate: (view: View) => void;
  participantName: string | null;
  onExitParticipant: () => void;
}

export function TopBar({
  view,
  onNavigate,
  participantName,
  onExitParticipant,
}: Props) {
  const links: { key: View; label: string }[] = [
    { key: "landing", label: "Home" },
    { key: "join", label: "Join a Game" },
    { key: "admin", label: "Manage" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => onNavigate("landing")}
          className="flex items-center gap-2.5 transition hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <Gift className="h-5 w-5" />
          </span>
          <span className="font-serif text-lg font-bold text-emerald-950">
            Secret Santa
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <button
              key={l.key}
              onClick={() => onNavigate(l.key)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-medium transition",
                view === l.key
                  ? "bg-emerald-100 text-emerald-800"
                  : "text-emerald-900/60 hover:bg-emerald-50 hover:text-emerald-800"
              )}
            >
              {l.label}
            </button>
          ))}
          {participantName && (
            <button
              onClick={() => onNavigate("participant")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition",
                view === "participant"
                  ? "bg-rose-100 text-rose-700"
                  : "text-rose-700/70 hover:bg-rose-50 hover:text-rose-700"
              )}
            >
              <Sparkles className="h-4 w-4" /> My List
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {participantName ? (
            <button
              onClick={onExitParticipant}
              className="hidden items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-medium text-emerald-800 transition hover:bg-emerald-50 md:inline-flex"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                {participantName.charAt(0).toUpperCase()}
              </span>
              {participantName}
            </button>
          ) : (
            <span className="hidden items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" /> Private &amp; secure
            </span>
          )}
        </div>
      </div>
    </header>
  );
}