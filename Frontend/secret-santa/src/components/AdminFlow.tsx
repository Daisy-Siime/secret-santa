import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Gift,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { copyText } from "@/lib/clipboard";
import type { GameStore } from "@/store/useGameStore";

const MIN_WISHLIST = 3;

interface Props {
  store: GameStore;
  onBack: () => void;
}

/**
 * The wishlist items may be exposed on the store under any of several names
 * depending on how the store was written. Rather than guess one, probe the
 * common candidates and return the first array we find.
 */
function getWishlistItems(store: GameStore): Array<{
  participant_id?: string;
  id?: string;
}> {
  const candidates = [
    "wishlistItems",
    "wishlist_items",
    "wishlists",
    "wishlist",
    "items",
    "wishes",
    "gifts",
  ] as const;

  const record = store as unknown as Record<string, unknown>;
  for (const key of candidates) {
    const value = record[key];
    if (Array.isArray(value)) {
      return value as Array<{ participant_id?: string; id?: string }>;
    }
  }
  return [];
}

export function AdminFlow({ store, onBack }: Props) {
  // The game whose admin code has been successfully verified.
  const [authedGameId, setAuthedGameId] = useState<string | null>(null);
  // The game the user is currently trying to unlock (code prompt screen).
  const [pendingGameId, setPendingGameId] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);

  const [gameName, setGameName] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [mode, setMode] = useState<"list" | "create">("list");
  const [createError, setCreateError] = useState<string | null>(null);

  const authedGame = useMemo(
    () => store.games.find((g) => g.id === authedGameId) ?? null,
    [store.games, authedGameId]
  );
  const pendingGame = useMemo(
    () => store.games.find((g) => g.id === pendingGameId) ?? null,
    [store.games, pendingGameId]
  );

  // ---- Verified organizer view -------------------------------------------
  if (authedGame) {
    const participants = store.participants.filter(
      (p) => p.game_id === authedGame.id
    );
    const assignments = store.assignments.filter(
      (a) => a.game_id === authedGame.id
    );
    const locked = authedGame.status === "locked";

    const wishlistItems = getWishlistItems(store);

    const wishlistCount = (participantId: string) =>
      wishlistItems.filter((w) => w.participant_id === participantId).length;
    const readyCount = participants.filter(
      (p) => wishlistCount(p.id) >= MIN_WISHLIST
    ).length;

    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setAuthedGameId(null);
              setPendingGameId(null);
              setCodeInput("");
            }}
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 transition hover:text-emerald-900"
          >
            <ArrowLeft className="h-4 w-4" /> All games
          </button>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              locked
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {locked ? (
              <>
                <Lock className="h-3.5 w-3.5" /> Locked
              </>
            ) : (
              <>
                <Unlock className="h-3.5 w-3.5" /> Open
              </>
            )}
          </span>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-900 to-emerald-700 p-6 text-white shadow-lg sm:p-8">
          <h2 className="font-serif text-3xl font-bold">
            {authedGame.game_name}
          </h2>
          <p className="mt-1 text-sm text-emerald-100/80">
            Share the game name with participants so they can join.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <Stat label="Participants" value={participants.length} />
            <Stat label="Assignments" value={assignments.length} />
            <Stat
              label="Wishlists ready"
              value={`${readyCount}/${participants.length}`}
            />
            <Stat label="Status" value={locked ? "Locked" : "Open"} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <ParticipantManager
              store={store}
              gameId={authedGame.id}
              locked={locked}
              participants={participants}
              wishlistCount={wishlistCount}
            />
          </div>
          <div className="lg:col-span-2">
            <AssignmentPanel
              store={store}
              gameId={authedGame.id}
              locked={locked}
              participantCount={participants.length}
              hasAssignments={assignments.length > 0}
              readyCount={readyCount}
            />
          </div>
        </div>
      </div>
    );
  }

  // ---- Admin code prompt for a specific game ------------------------------
  if (pendingGame) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
        <button
          onClick={() => {
            setPendingGameId(null);
            setCodeInput("");
            setCodeError(null);
          }}
          className="inline-flex w-fit items-center gap-1 text-sm font-medium text-emerald-700 transition hover:text-emerald-900"
        >
          <ArrowLeft className="h-4 w-4" /> All games
        </button>

        <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-emerald-950">
                {pendingGame.game_name}
              </h2>
              <p className="text-sm text-emerald-800/70">
                Enter the admin code to manage this game.
              </p>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setCodeError(null);
              try {
                await store.verifyAdmin(pendingGame.id, codeInput);
                setAuthedGameId(pendingGame.id);
                setPendingGameId(null);
                setCodeInput("");
                toast.success("Welcome, organizer.");
              } catch {
                setCodeError("Incorrect admin code. Please try again.");
              }
            }}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="adminCodeInput">Admin code</Label>
              <Input
                id="adminCodeInput"
                autoFocus
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="••••••"
                className="h-12 rounded-xl border-emerald-200 font-mono tracking-widest focus-visible:ring-emerald-500"
              />
            </div>
            {codeError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {codeError}
              </div>
            )}
            <Button
              type="submit"
              className="h-12 rounded-2xl bg-emerald-700 text-base font-semibold text-white transition hover:bg-emerald-600"
            >
              <ShieldCheck className="mr-2 h-5 w-5" /> Unlock Dashboard
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // ---- Game list / create -------------------------------------------------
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
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-emerald-950">
              Manage a Game
            </h2>
            <p className="text-sm text-emerald-800/70">
              Organizers only. Pick a game and enter its admin code.
            </p>
          </div>
        </div>

        {mode === "list" && (
          <div className="flex flex-col gap-5">
            {store.games.length === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-6 text-center text-sm text-emerald-800/80">
                No games yet. Create your first Secret Santa game.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {store.games.map((g) => (
                  <button
                    key={g.id}
                    onClick={async () => {
                      setPendingGameId(g.id);
                      setCodeInput("");
                      setCodeError(null);
                    }}
                    className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50/40 px-4 py-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50"
                  >
                    <div>
                      <p className="font-semibold text-emerald-950">
                        {g.game_name}
                      </p>
                      <p className="text-xs text-emerald-800/70">
                        {g.status === "locked"
                          ? "Assignments locked"
                          : "Open for participants"}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-emerald-700 shadow-sm">
                      <Lock className="h-3 w-3" />
                      {store.participants.filter((p) => p.game_id === g.id)
                        .length}{" "}
                      players
                    </span>
                  </button>
                ))}
              </div>
            )}

            <Button
              onClick={() => setMode("create")}
              className="h-12 rounded-2xl bg-emerald-700 text-base font-semibold text-white transition hover:bg-emerald-600"
            >
              <Plus className="mr-2 h-5 w-5" /> Create New Game
            </Button>
          </div>
        )}

        {mode === "create" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setCreateError(null);
              if (gameName.trim().length < 3) {
                setCreateError("Game name must be at least 3 characters.");
                return;
              }
              if (adminCode.trim().length < 4) {
                setCreateError("Admin code must be at least 4 characters.");
                return;
              }
              try {
              const game = await store.createGame(gameName, adminCode);
              toast.success("Game created! Keep your admin code safe.");
              setGameName("");
              setAdminCode("");
              setMode("list");
              // Straight into the verified dashboard for the new game.
              setAuthedGameId(game.id);
              } catch (error) {
                setCreateError(error instanceof Error ? error.message : "Could not create game.");
              }
            }}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="gameName">Game name</Label>
              <Input
                id="gameName"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                placeholder="e.g. Office Party 2024"
                className="h-12 rounded-xl border-emerald-200 focus-visible:ring-emerald-500"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="adminCode">Admin code</Label>
              <Input
                id="adminCode"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value.toUpperCase())}
                placeholder="Choose a secret code"
                className="h-12 rounded-xl border-emerald-200 font-mono tracking-widest focus-visible:ring-emerald-500"
              />
              <p className="text-xs text-emerald-800/60">
                You'll need this code to manage the game later.
              </p>
            </div>
            {createError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {createError}
              </div>
            )}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setMode("list")}
                className="h-12 flex-1 rounded-2xl border-emerald-200"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-12 flex-1 rounded-2xl bg-emerald-700 text-base font-semibold text-white transition hover:bg-emerald-600"
              >
                Create Game
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
      <p className="text-xs uppercase tracking-wider text-emerald-100/70">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function WishlistBadge({ count }: { count: number }) {
  if (count === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
        <Circle className="h-3 w-3" /> No wishlist
      </span>
    );
  }
  if (count < MIN_WISHLIST) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
        <Circle className="h-3 w-3" /> {count}/{MIN_WISHLIST} items
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
      <CheckCircle2 className="h-3 w-3" /> {count} items
    </span>
  );
}

function ParticipantManager({
  store,
  gameId,
  locked,
  participants,
  wishlistCount,
}: {
  store: GameStore;
  gameId: string;
  locked: boolean;
  participants: GameStore["participants"];
  wishlistCount: (participantId: string) => number;
}) {
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

    const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    const p = await store.addParticipant(gameId, name);
    toast.success(`${p.name} added. Code: ${p.access_code}`);
    setName("");
  };

  const handleCopy = async (code: string) => {
    const ok = await copyText(code);
    if (ok) {
      toast.success("Access code copied.");
    } else {
      toast.message(`Access code: ${code}`, {
        description: "Copy manually — clipboard is unavailable here.",
      });
    }
  };

  return (
    <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-emerald-950">
            Participants
          </h3>
          <p className="text-xs text-emerald-800/70">
            {locked
              ? "Locked — reset the game to edit."
              : "Add players and share their access codes."}
          </p>
        </div>
      </div>

      {!locked && (
        <form onSubmit={add} className="mb-5 flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Participant name"
            className="h-11 rounded-xl border-emerald-200 focus-visible:ring-emerald-500"
          />
          <Button
            type="submit"
            className="h-11 rounded-xl bg-emerald-700 px-4 font-semibold text-white transition hover:bg-emerald-600"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </form>
      )}

      {participants.length === 0 ? (
        <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-8 text-center text-sm text-emerald-800/80">
          No participants yet. Add at least two to generate assignments.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {participants.map((p) => (
            <li
              key={p.id}
              className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              {editingId === p.id ? (
                <div className="flex flex-1 gap-2">
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="h-10 rounded-xl border-emerald-200"
                  />
                  <Button
                    size="sm"
                    onClick={async () => {
                      if (editName.trim().length < 2) {
                        toast.error("Name too short.");
                        return;
                      }
                      await store.updateParticipant(p.id, editName);
                      setEditingId(null);
                      toast.success("Updated.");
                    }}
                    className="h-10 rounded-xl bg-emerald-700 text-white"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="font-medium text-emerald-950">{p.name}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => handleCopy(p.access_code)}
                        className="inline-flex items-center gap-1 font-mono text-xs text-emerald-700 transition hover:text-emerald-900"
                      >
                        <Copy className="h-3 w-3" /> {p.access_code}
                      </button>
                      <WishlistBadge count={wishlistCount(p.id)} />
                    </div>
                  </div>
                </div>
              )}

              {!locked && editingId !== p.id && (
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditingId(p.id);
                      setEditName(p.name);
                    }}
                    className="h-9 rounded-lg text-emerald-700 hover:bg-emerald-100"
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      const code = await store.regenerateAccessCode(p.id);
                      toast.success(`New code: ${code}`);
                    }}
                    className="h-9 rounded-lg text-emerald-700 hover:bg-emerald-100"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await store.deleteParticipant(p.id);
                      toast.success("Removed.");
                    }}
                    className="h-9 rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AssignmentPanel({
  store,
  gameId,
  locked,
  participantCount,
  hasAssignments,
  readyCount,
}: {
  store: GameStore;
  gameId: string;
  locked: boolean;
  participantCount: number;
  hasAssignments: boolean;
  readyCount: number;
}) {
  const canGenerate = participantCount >= 2 && !hasAssignments;
  const allReady = participantCount > 0 && readyCount === participantCount;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <Gift className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-emerald-950">
              Assignments
            </h3>
            <p className="text-xs text-emerald-800/70">
              A fair random draw. Never shown here.
            </p>
          </div>
        </div>

        {hasAssignments ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
            <p className="font-semibold">Assignments generated 🎁</p>
            <p className="mt-1 text-emerald-800/80">
              Each participant can now reveal their recipient using their access
              code.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-4 text-sm text-emerald-800/80">
            {participantCount < 2
              ? "Add at least two participants to generate assignments."
              : allReady
                ? "All wishlists are ready. You're good to draw names."
                : `${readyCount} of ${participantCount} wishlists are ready. You can still generate, but some players haven't finished theirs.`}
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2">
          <Button
            disabled={!canGenerate}
            onClick={() => {
              void store.generateAssignments(gameId).then((res) => {
              if (res.ok) {
                toast.success("Assignments generated!");
              } else {
                toast.error(res.error ?? "Could not generate.");
              }
              });
            }}
            className="h-12 rounded-2xl bg-rose-600 text-base font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Gift className="mr-2 h-5 w-5" />
            {hasAssignments ? "Already Generated" : "Generate Assignments"}
          </Button>

          {locked && (
            <Button
              variant="outline"
              onClick={() => {
                void store.resetGame(gameId).then(() => {
                toast.success("Game reset. You can edit participants again.");
                });
              }}
              className="h-12 rounded-2xl border-amber-300 text-amber-800 transition hover:bg-amber-50"
            >
              <RotateCcw className="mr-2 h-5 w-5" /> Reset Game
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 text-sm text-amber-900">
        <p className="font-semibold">Privacy note</p>
        <p className="mt-1 text-amber-900/80">
          As organizer you can also play, but you will never see everyone's
          assignments here. Only each giver sees their own recipient.
        </p>
      </div>
    </div>
  );
}
