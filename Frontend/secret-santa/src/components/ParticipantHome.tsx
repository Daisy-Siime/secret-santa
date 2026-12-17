import { useMemo, useState } from "react";
import {
  Gift,
  Image as ImageIcon,
  Link as LinkIcon,
  Lock,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type {
  Game,
  GameStore,
  Participant,
  WishlistItem,
} from "@/store/useGameStore";

interface Props {
  game: Game;
  participant: Participant;
  store: GameStore;
  onExit: () => void;
}

const MIN_ITEMS = 3;

export function ParticipantHome({ game, participant, store, onExit }: Props) {
  const myItems = useMemo(
    () => store.wishlist.filter((w) => w.participant_id === participant.id),
    [store.wishlist, participant.id]
  );

  const myAssignment = useMemo(
    () =>
      store.assignments.find((a) => a.giver_id === participant.id) ?? null,
    [store.assignments, participant.id]
  );

  const recipient = useMemo(
    () =>
      myAssignment
        ? store.participants.find((p) => p.id === myAssignment.recipient_id) ??
          null
        : null,
    [myAssignment, store.participants]
  );

  const recipientWishlist = useMemo(
    () =>
      recipient
        ? store.wishlist.filter((w) => w.participant_id === recipient.id)
        : [],
    [recipient, store.wishlist]
  );

  const [revealed, setRevealed] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<WishlistItem | null>(null);

  const canRemove = myItems.length > MIN_ITEMS;

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-900 to-emerald-700 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-emerald-100/70">
              {game.game_name}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold">
              Hi, {participant.name}
            </h2>
            <p className="mt-1 text-sm text-emerald-100/80">
              {myItems.length} wishlist item{myItems.length === 1 ? "" : "s"} ·{" "}
              {myItems.length >= MIN_ITEMS
                ? "Ready for the draw"
                : `Add ${MIN_ITEMS - myItems.length} more`}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={onExit}
            className="h-11 w-fit rounded-2xl border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            Sign out
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <WishlistSection
            items={myItems}
            canRemove={canRemove}
            showForm={showForm}
            editing={editing}
            onToggleForm={() => {
              setShowForm((s) => !s);
              setEditing(null);
            }}
            onEdit={(item) => {
              setEditing(item);
              setShowForm(true);
            }}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
            onSave={async (payload) => {
              if (editing) {
                await store.updateWishlistItem(editing.id, payload);
                toast.success("Wishlist item updated.");
              } else {
                await store.addWishlistItem(participant.id, payload);
                toast.success("Wishlist item added.");
              }
              setShowForm(false);
              setEditing(null);
            }}
            onRemove={async (id) => {
              if (!canRemove) {
                toast.error(`Keep at least ${MIN_ITEMS} items.`);
                return;
              }
              await store.removeWishlistItem(id);
              toast.success("Removed.");
            }}
          />
        </div>

        <div className="lg:col-span-2">
          <RevealPanel
            hasAssignment={!!myAssignment}
            revealed={revealed}
            onReveal={() => setRevealed(true)}
            recipientName={recipient?.name ?? null}
            recipientWishlist={recipientWishlist}
            gameLocked={game.status === "locked"}
          />
        </div>
      </div>
    </div>
  );
}

function WishlistSection({
  items,
  canRemove,
  showForm,
  editing,
  onToggleForm,
  onEdit,
  onCancel,
  onSave,
  onRemove,
}: {
  items: WishlistItem[];
  canRemove: boolean;
  showForm: boolean;
  editing: WishlistItem | null;
  onToggleForm: () => void;
  onEdit: (item: WishlistItem) => void;
  onCancel: () => void;
  onSave: (payload: {
    item_name: string;
    description: string;
    image: string;
    product_url: string;
  }) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-emerald-950">
              My Wishlist
            </h3>
            <p className="text-xs text-emerald-800/70">
              Minimum {MIN_ITEMS} items. Editable anytime.
            </p>
          </div>
        </div>
        <Button
          onClick={onToggleForm}
          className="h-10 rounded-xl bg-emerald-700 px-4 font-semibold text-white transition hover:bg-emerald-600"
        >
          {showForm ? (
            <>
              <X className="mr-1.5 h-4 w-4" /> Close
            </>
          ) : (
            <>
              <Plus className="mr-1.5 h-4 w-4" /> Add
            </>
          )}
        </Button>
      </div>

      {showForm && (
        <WishlistForm
          initial={editing}
          onCancel={onCancel}
          onSave={onSave}
        />
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-8 text-center text-sm text-emerald-800/80">
          Your wishlist is empty. Add at least {MIN_ITEMS} gift ideas.
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.item_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Gift className="h-6 w-6 text-emerald-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-emerald-950">
                  {item.item_name}
                </p>
                {item.description && (
                  <p className="mt-0.5 line-clamp-2 text-sm text-emerald-800/70">
                    {item.description}
                  </p>
                )}
                {item.product_url && (
                  <a
                    href={item.product_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-700 underline-offset-2 hover:underline"
                  >
                    <LinkIcon className="h-3 w-3" /> View product
                  </a>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onEdit(item)}
                  className="h-8 w-8 rounded-lg p-0 text-emerald-700 hover:bg-emerald-100"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!canRemove}
                  onClick={() => onRemove(item.id)}
                  className="h-8 w-8 rounded-lg p-0 text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function WishlistForm({
  initial,
  onCancel,
  onSave,
}: {
  initial: WishlistItem | null;
  onCancel: () => void;
  onSave: (payload: {
    item_name: string;
    description: string;
    image: string;
    product_url: string;
  }) => void;
}) {
  const [itemName, setItemName] = useState(initial?.item_name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [productUrl, setProductUrl] = useState(initial?.product_url ?? "");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (itemName.trim().length < 2) {
      setError("Item name must be at least 2 characters.");
      return;
    }
    if (productUrl && !/^https?:\/\//i.test(productUrl)) {
      setError("Product URL must start with http:// or https://");
      return;
    }
    onSave({
      item_name: itemName.trim(),
      description: description.trim(),
      image: image.trim(),
      product_url: productUrl.trim(),
    });
  };

  return (
    <form
      onSubmit={submit}
      className="mb-5 flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="itemName">Item name</Label>
        <Input
          id="itemName"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          placeholder="e.g. Cozy wool scarf"
          className="h-11 rounded-xl border-emerald-200 bg-white"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description (optional)</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Colour, size, or any details"
          className="min-h-20 rounded-xl border-emerald-200 bg-white"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="image">
            <span className="inline-flex items-center gap-1">
              <ImageIcon className="h-3.5 w-3.5" /> Image URL (optional)
            </span>
          </Label>
          <Input
            id="image"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://…/photo.jpg"
            className="h-11 rounded-xl border-emerald-200 bg-white"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="productUrl">
            <span className="inline-flex items-center gap-1">
              <LinkIcon className="h-3.5 w-3.5" /> Product URL (optional)
            </span>
          </Label>
          <Input
            id="productUrl"
            value={productUrl}
            onChange={(e) => setProductUrl(e.target.value)}
            placeholder="https://shop.com/item"
            className="h-11 rounded-xl border-emerald-200 bg-white"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="h-11 flex-1 rounded-xl border-emerald-200 bg-white"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="h-11 flex-1 rounded-xl bg-emerald-700 font-semibold text-white transition hover:bg-emerald-600"
        >
          {initial ? "Save changes" : "Add item"}
        </Button>
      </div>
    </form>
  );
}

function RevealPanel({
  hasAssignment,
  revealed,
  onReveal,
  recipientName,
  recipientWishlist,
  gameLocked,
}: {
  hasAssignment: boolean;
  revealed: boolean;
  onReveal: () => void;
  recipientName: string | null;
  recipientWishlist: WishlistItem[];
  gameLocked: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <Gift className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-emerald-950">
              My Secret Santa
            </h3>
            <p className="text-xs text-emerald-800/70">
              Only you can see this.
            </p>
          </div>
        </div>

        {!hasAssignment ? (
          <div className="rounded-2xl border border-dashed border-rose-200 bg-rose-50/50 px-4 py-6 text-center text-sm text-rose-800/80">
            {gameLocked
              ? "Assignments are being prepared. Check back soon."
              : "Assignments haven't been generated yet. Your organizer will do this soon."}
          </div>
        ) : !revealed ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-amber-50 px-4 py-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg">
              <Gift className="h-8 w-8" />
            </div>
            <p className="text-sm text-rose-900/80">
              Your recipient is ready. Tap to reveal.
            </p>
            <Button
              onClick={onReveal}
              className="h-12 rounded-2xl bg-rose-600 px-6 text-base font-semibold text-white transition hover:bg-rose-500 active:scale-[0.98]"
            >
              <Sparkles className="mr-2 h-5 w-5" /> Reveal my recipient
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
              <p className="text-xs uppercase tracking-widest text-emerald-700/70">
                You are gifting
              </p>
              <p className="mt-1 font-serif text-2xl font-bold text-emerald-950">
                {recipientName}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-emerald-950">
                Their wishlist
              </p>
              {recipientWishlist.length === 0 ? (
                <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-6 text-center text-sm text-emerald-800/80">
                  They haven't added any items yet.
                </div>
              ) : (
                <ul className="flex flex-col gap-2">
                  {recipientWishlist.map((item) => (
                    <li
                      key={item.id}
                      className="flex gap-3 rounded-2xl border border-emerald-100 bg-white p-3 shadow-sm"
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.item_name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Gift className="h-5 w-5 text-emerald-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-emerald-950">
                          {item.item_name}
                        </p>
                        {item.description && (
                          <p className="mt-0.5 line-clamp-2 text-xs text-emerald-800/70">
                            {item.description}
                          </p>
                        )}
                        {item.product_url && (
                          <a
                            href={item.product_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-700 underline-offset-2 hover:underline"
                          >
                            <LinkIcon className="h-3 w-3" /> View product
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/60 px-4 py-3 text-xs text-amber-900">
        <Lock className="h-4 w-4 shrink-0" />
        <span>
          Your assignment is private. Keep your access code safe to return later.
        </span>
      </div>
    </div>
  );
}
