import { useState } from "react";
import { ArrowLeft, KeyRound, Loader2, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Game } from "@/store/useGameStore";

interface Props {
  games: Game[];
  onJoin: (participantId: string) => void;
  joinGame: (gameCode: string, accessCode: string) => Promise<{ id: string }>;
  onBack: () => void;
}

export function JoinFlow({ games, joinGame, onJoin, onBack }: Props) {
  const [gameCode, setGameCode] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const participant = await joinGame(gameCode.trim(), accessCode.trim());
      onJoin(participant.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join this game.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
      <button
        onClick={onBack}
        className="inline-flex w-fit items-center gap-1 text-sm font-medium text-emerald-700 transition hover:text-emerald-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-emerald-950">
              Join a Game
            </h2>
            <p className="text-sm text-emerald-800/70">
              Enter your game code and personal access code.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="gameCode">Game code or name</Label>
            <Input
              id="gameCode"
              value={gameCode}
              onChange={(e) => setGameCode(e.target.value)}
              placeholder="e.g. Office Party 2024"
              className="h-12 rounded-xl border-emerald-200 focus-visible:ring-emerald-500"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="accessCode">Personal access code</Label>
            <Input
              id="accessCode"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
              placeholder="e.g. AB3K9Q"
              className="h-12 rounded-xl border-emerald-200 font-mono tracking-widest focus-visible:ring-emerald-500"
              required
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="h-12 rounded-2xl bg-emerald-700 text-base font-semibold text-white transition hover:bg-emerald-600 active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Checking…
              </>
            ) : (
              <>
                <KeyRound className="mr-2 h-5 w-5" /> Enter Game
              </>
            )}
          </Button>
        </form>

        {games.length === 0 && (
          <div className="mt-6 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-3 text-sm text-emerald-800/80">
            No games exist yet. Ask your organizer to create one first.
          </div>
        )}
      </div>
    </div>
  );
}
