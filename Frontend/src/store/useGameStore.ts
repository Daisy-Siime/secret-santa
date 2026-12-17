import { useCallback, useEffect, useState } from "react";

export type GameStatus = "open" | "locked";

export interface Game {
  id: string;
  game_name: string;
  status: GameStatus;
  created_at: number | string;
}

export interface Participant {
  id: string;
  game_id: string;
  name: string;
  access_code: string;
}

export interface WishlistItem {
  id: string;
  participant_id: string;
  item_name: string;
  description: string;
  image: string;
  product_url: string;
}

export interface Assignment {
  id: string;
  game_id: string;
  giver_id: string;
  recipient_id: string;
}

export interface StoreData {
  games: Game[];
  participants: Participant[];
  wishlist: WishlistItem[];
  assignments: Assignment[];
}

const API = import.meta.env.VITE_API_BASE_URL || "/api";

const EMPTY: StoreData = {
  games: [],
  participants: [],
  wishlist: [],
  assignments: [],
};

async function api<T>(path: string, method = "GET", payload?: unknown, extraHeaders: Record<string, string> = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...extraHeaders },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? "Request failed.");
  return result as T;
}

export function makeId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now()
    .toString(36)
    .slice(-4)}`;
}

export function makeCode(length = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function useGameStore() {
  const [data, setData] = useState<StoreData>(EMPTY);

  useEffect(() => {
    void api<{ games: Game[] }>("/games/").then(({ games }) => setData((d) => ({ ...d, games }))).catch(() => {});
  }, []);

  const refreshGame = useCallback(async (id: string, code: string) => {
    const result = await api<{ game: Game; participants: Participant[]; wishlist: WishlistItem[]; assignments: Assignment[] }>(`/games/${id}/`, "GET", undefined, { "X-Admin-Code": code });
    setData((d) => ({ ...d, games: d.games.some((g) => g.id === id) ? d.games.map((g) => g.id === id ? result.game : g) : [result.game, ...d.games], participants: [...d.participants.filter((p) => p.game_id !== id), ...result.participants], wishlist: [...d.wishlist.filter((w) => !result.participants.some((p) => p.id === w.participant_id)), ...result.wishlist], assignments: [...d.assignments.filter((a) => a.game_id !== id), ...result.assignments] }));
  }, []);

  const verifyAdmin = useCallback(async (id: string, code: string) => {
    await refreshGame(id, code);
    sessionStorage.setItem(`admin:${id}`, code.trim().toUpperCase());
  }, [refreshGame]);

  const joinGame = useCallback(async (game_code: string, access_code: string) => {
    const result = await api<{ game: Game; participant: Participant; wishlist: WishlistItem[]; recipient: Participant | null; recipient_wishlist: WishlistItem[] }>("/join/", "POST", { game_code, access_code });
    sessionStorage.setItem(`participant:${result.participant.id}`, access_code.trim().toUpperCase());
    setData((d) => ({ ...d, games: d.games.some((g) => g.id === result.game.id) ? d.games.map((g) => g.id === result.game.id ? result.game : g) : [result.game, ...d.games], participants: [...d.participants.filter((p) => p.game_id !== result.game.id), result.participant, ...(result.recipient ? [result.recipient] : [])], wishlist: [...d.wishlist.filter((w) => w.participant_id !== result.participant.id && w.participant_id !== result.recipient?.id), ...result.wishlist, ...result.recipient_wishlist], assignments: result.recipient ? [...d.assignments.filter((a) => a.giver_id !== result.participant.id), { id: `private-${result.participant.id}`, game_id: result.game.id, giver_id: result.participant.id, recipient_id: result.recipient.id }] : d.assignments.filter((a) => a.giver_id !== result.participant.id) }));
    return result.participant;
  }, []);

  const createGame = useCallback(async (game_name: string, admin_code: string) => {
    const { game } = await api<{ game: Game }>("/games/", "POST", { game_name, admin_code });
    sessionStorage.setItem(`admin:${game.id}`, admin_code.trim().toUpperCase());
    setData((d) => ({ ...d, games: [game, ...d.games] }));
    return game;
  }, []);

  const addParticipant = useCallback(async (game_id: string, name: string) => {
    const { participant } = await api<{ participant: Participant }>("/participants/", "POST", { game_id, name, admin_code: sessionStorage.getItem(`admin:${game_id}`) });
    setData((d) => ({ ...d, participants: [...d.participants, participant] }));
    return participant;
  }, []);

  const updateParticipant = useCallback(async (id: string, name: string) => {
    const existing = data.participants.find((p) => p.id === id);
    if (!existing) return;
    const { participant } = await api<{ participant: Participant }>(`/participants/${id}/`, "PATCH", { name, admin_code: sessionStorage.getItem(`admin:${existing.game_id}`) });
    setData((d) => ({
      ...d,
      participants: d.participants.map((p) => p.id === id ? participant : p),
    }));
  }, [data.participants]);

  const deleteParticipant = useCallback(async (id: string) => {
    const existing = data.participants.find((p) => p.id === id);
    if (!existing) return;
    await api(`/participants/${id}/`, "DELETE", { admin_code: sessionStorage.getItem(`admin:${existing.game_id}`) });
    setData((d) => ({
      ...d,
      participants: d.participants.filter((p) => p.id !== id),
      wishlist: d.wishlist.filter((w) => w.participant_id !== id),
      assignments: d.assignments.filter(
        (a) => a.giver_id !== id && a.recipient_id !== id
      ),
    }));
  }, [data.participants]);

  const regenerateAccessCode = useCallback(async (id: string) => {
    const existing = data.participants.find((p) => p.id === id);
    if (!existing) return "";
    const { participant } = await api<{ participant: Participant }>(`/participants/${id}/`, "PATCH", { action: "regenerate", admin_code: sessionStorage.getItem(`admin:${existing.game_id}`) });
    const code = participant.access_code;
    setData((d) => ({
      ...d,
      participants: d.participants.map((p) =>
        p.id === id ? participant : p
      ),
    }));
    return code;
  }, [data.participants]);

  const addWishlistItem = useCallback(
    async (participant_id: string, item: Omit<WishlistItem, "id" | "participant_id">) => {
      const code = sessionStorage.getItem(`participant:${participant_id}`) ?? "";
      const { item: newItem } = await api<{ item: WishlistItem }>("/wishlist/", "POST", { participant_id, access_code: code, ...item });
      setData((d) => ({ ...d, wishlist: [...d.wishlist, newItem] }));
      return newItem;
    },
    []
  );

  const updateWishlistItem = useCallback(
    async (id: string, patch: Partial<Omit<WishlistItem, "id" | "participant_id">>) => {
      const old = data.wishlist.find((w) => w.id === id);
      if (!old) return;
      const { item } = await api<{ item: WishlistItem }>(`/wishlist/${id}/`, "PATCH", { ...patch, access_code: sessionStorage.getItem(`participant:${old.participant_id}`) });
      setData((d) => ({
        ...d,
        wishlist: d.wishlist.map((w) => (w.id === id ? item : w)),
      }));
    },
    [data.wishlist]
  );

  const removeWishlistItem = useCallback(async (id: string) => {
    const old = data.wishlist.find((w) => w.id === id);
    if (!old) return;
    await api(`/wishlist/${id}/`, "DELETE", { access_code: sessionStorage.getItem(`participant:${old.participant_id}`) });
    setData((d) => ({
      ...d,
      wishlist: d.wishlist.filter((w) => w.id !== id),
    }));
  }, [data.wishlist]);

  const generateAssignments = useCallback(
    async (game_id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        await api(`/games/${game_id}/`, "POST", { action: "generate", admin_code: sessionStorage.getItem(`admin:${game_id}`) });
        await refreshGame(game_id, sessionStorage.getItem(`admin:${game_id}`) ?? "");
        return { ok: true };
      } catch (error) { return { ok: false, error: error instanceof Error ? error.message : "Could not generate." }; }
    }, [refreshGame]
  );

  const resetGame = useCallback(async (game_id: string) => {
    await api(`/games/${game_id}/`, "PATCH", { action: "reset", admin_code: sessionStorage.getItem(`admin:${game_id}`) });
    await refreshGame(game_id, sessionStorage.getItem(`admin:${game_id}`) ?? "");
    setData((d) => ({
      ...d,
      assignments: d.assignments.filter((a) => a.game_id !== game_id),
      games: d.games.map((g) =>
        g.id === game_id ? { ...g, status: "open" } : g
      ),
    }));
  }, [refreshGame]);

  const deleteGame = useCallback(async (game_id: string) => {
    await api(`/games/${game_id}/`, "DELETE", { admin_code: sessionStorage.getItem(`admin:${game_id}`) });
    setData((d) => ({
      games: d.games.filter((g) => g.id !== game_id),
      participants: d.participants.filter((p) => p.game_id !== game_id),
      wishlist: d.wishlist.filter((w) => {
        const p = d.participants.find((pp) => pp.id === w.participant_id);
        return p ? p.game_id !== game_id : false;
      }),
      assignments: d.assignments.filter((a) => a.game_id !== game_id),
    }));
  }, []);

  return {
    ...data,
    verifyAdmin,
    joinGame,
    refreshGame,
    createGame,
    addParticipant,
    updateParticipant,
    deleteParticipant,
    regenerateAccessCode,
    addWishlistItem,
    updateWishlistItem,
    removeWishlistItem,
    generateAssignments,
    resetGame,
    deleteGame,
  };
}

export type GameStore = ReturnType<typeof useGameStore>;
