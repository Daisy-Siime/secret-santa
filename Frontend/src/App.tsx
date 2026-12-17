import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, Home, ShieldCheck, Sparkles } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { useGameStore } from "@/store/useGameStore";
import { LandingPage } from "@/components/LandingPage";
import { JoinFlow } from "@/components/JoinFlow";
import { AdminFlow } from "@/components/AdminFlow";
import { ParticipantHome } from "@/components/ParticipantHome";
import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { NotFoundPage } from "@/components/NotFoundPage";

export type View = "landing" | "join" | "admin" | "participant";

export default function App() {
  const store = useGameStore();
  const [view, setView] = useState<View>("landing");
  const [activeParticipantId, setActiveParticipantId] = useState<string | null>(
    null
  );

  const activeParticipant = useMemo(
    () => store.participants.find((p) => p.id === activeParticipantId) ?? null,
    [store.participants, activeParticipantId]
  );

  const activeGame = useMemo(
    () =>
      activeParticipant
        ? store.games.find((g) => g.id === activeParticipant.game_id) ?? null
        : null,
    [store.games, activeParticipant]
  );

  useEffect(() => {
    if (view === "participant" && !activeParticipant) {
      setView("landing");
    }
  }, [view, activeParticipant]);

  const handleJoined = (participantId: string) => {
    setActiveParticipantId(participantId);
    setView("participant");
    toast.success("Welcome back! Your wishlist is ready to edit.");
  };

  const handleExitParticipant = () => {
    setActiveParticipantId(null);
    setView("landing");
  };

  const navItems = useMemo(() => {
    const items: {
      key: View;
      label: string;
      icon: React.ReactNode;
    }[] = [
      { key: "landing", label: "Home", icon: <Home className="h-5 w-5" /> },
      { key: "join", label: "Join", icon: <Gift className="h-5 w-5" /> },
      {
        key: "admin",
        label: "Manage",
        icon: <ShieldCheck className="h-5 w-5" />,
      },
    ];
    if (activeParticipant) {
      items.push({
        key: "participant",
        label: "My List",
        icon: <Sparkles className="h-5 w-5" />,
      });
    }
    return items;
  }, [activeParticipant]);

  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
  if (currentPath !== "/" && currentPath !== "/index.html") {
    return <NotFoundPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-cream to-rose-50 text-emerald-950">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col">
        <TopBar
          view={view}
          onNavigate={setView}
          participantName={activeParticipant?.name ?? null}
          onExitParticipant={handleExitParticipant}
        />

        <main className="flex-1 px-4 pb-28 pt-4 sm:px-6 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {view === "landing" && (
                <LandingPage
                  onJoin={() => setView("join")}
                  onManage={() => setView("admin")}
                />
              )}
              {view === "join" && (
                <JoinFlow
                  games={store.games}
                  joinGame={store.joinGame}
                  onJoin={handleJoined}
                  onBack={() => setView("landing")}
                />
              )}
              {view === "admin" && (
                <AdminFlow
                  store={store}
                  onBack={() => setView("landing")}
                />
              )}
              {view === "participant" && activeParticipant && activeGame && (
                <ParticipantHome
                  game={activeGame}
                  participant={activeParticipant}
                  store={store}
                  onExit={handleExitParticipant}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <BottomNav
        items={navItems}
        active={view}
        onNavigate={(v) => {
          if (v === "participant" && !activeParticipant) return;
          setView(v);
        }}
      />

      <Toaster
        position="top-center"
        toastOptions={{
          className:
            "rounded-2xl border border-emerald-200 bg-white text-emerald-950 shadow-lg",
        }}
      />
    </div>
  );
}
