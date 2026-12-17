import { motion } from "framer-motion";
import { Gift, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onJoin: () => void;
  onManage: () => void;
}

export function LandingPage({ onJoin, onManage }: Props) {
  return (
    <div className="flex flex-col gap-8">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-rose-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-amber-300/20 blur-3xl" />

        <div className="relative grid gap-8 md:grid-cols-2 md:items-center">
          <div className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-200">
              <Star className="h-3.5 w-3.5" /> Holiday Edition
            </span>
            <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">
              Secret Santa
            </h1>
            <p className="max-w-md text-base text-emerald-100/90 sm:text-lg">
              Give a little joy. Make someone's Christmas.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                onClick={onJoin}
                className="h-12 rounded-2xl bg-rose-600 px-6 text-base font-semibold text-white shadow-lg transition hover:bg-rose-500 active:scale-[0.98]"
              >
                <Gift className="mr-2 h-5 w-5" /> Join a Game
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={onManage}
                className="h-12 rounded-2xl border-white/30 bg-white/10 px-6 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20 active:scale-[0.98]"
              >
                <ShieldCheck className="mr-2 h-5 w-5" /> Manage a Game
              </Button>
            </div>
          </div>

          <GiftIllustration />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <FeatureCard
          icon={<Sparkles className="h-5 w-5" />}
          title="Build a wishlist"
          body="Add at least three gift ideas with photos or product links."
          tone="emerald"
        />
        <FeatureCard
          icon={<Gift className="h-5 w-5" />}
          title="Get matched"
          body="A fair, random draw ensures everyone gives and receives once."
          tone="rose"
        />
        <FeatureCard
          icon={<ShieldCheck className="h-5 w-5" />}
          title="Stay secret"
          body="Only you see your recipient. Assignments stay private."
          tone="amber"
        />
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  body,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  tone: "emerald" | "rose" | "amber";
}) {
  const toneMap = {
    emerald: "bg-emerald-100 text-emerald-800",
    rose: "bg-rose-100 text-rose-700",
    amber: "bg-amber-100 text-amber-800",
  } as const;
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div
        className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${toneMap[tone]}`}
      >
        {icon}
      </div>
      <h3 className="text-base font-semibold text-emerald-950">{title}</h3>
      <p className="mt-1 text-sm text-emerald-800/70">{body}</p>
    </div>
  );
}

function GiftIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative mx-auto w-full max-w-sm"
    >
      <svg viewBox="0 0 320 260" className="h-auto w-full drop-shadow-2xl">
        <defs>
          <linearGradient id="boxA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#be123c" />
          </linearGradient>
          <linearGradient id="boxB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="boxC" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>

        <ellipse cx="160" cy="235" rx="130" ry="14" fill="#000" opacity="0.12" />

        <g>
          <rect x="40" y="150" width="90" height="80" rx="8" fill="url(#boxC)" />
          <rect x="78" y="150" width="14" height="80" fill="#fef3c7" opacity="0.9" />
          <rect x="40" y="150" width="90" height="14" fill="#fef3c7" opacity="0.9" />
          <path
            d="M85 150c-14-10-26-4-26 6s14 12 26 4c12 8 26 6 26-4s-12-16-26-6z"
            fill="#fef3c7"
          />
        </g>

        <g>
          <rect x="150" y="120" width="120" height="110" rx="10" fill="url(#boxA)" />
          <rect x="200" y="120" width="18" height="110" fill="#fef3c7" opacity="0.9" />
          <rect x="150" y="120" width="120" height="18" fill="#fef3c7" opacity="0.9" />
          <path
            d="M210 120c-18-14-34-6-34 8s18 16 34 6c16 10 34 8 34-6s-16-22-34-8z"
            fill="#fef3c7"
          />
        </g>

        <g>
          <rect x="230" y="170" width="70" height="60" rx="8" fill="url(#boxB)" />
          <rect x="258" y="170" width="12" height="60" fill="#fff7ed" opacity="0.9" />
          <rect x="230" y="170" width="70" height="12" fill="#fff7ed" opacity="0.9" />
        </g>

        <circle cx="60" cy="60" r="4" fill="#fef3c7" opacity="0.9" />
        <circle cx="280" cy="50" r="3" fill="#fef3c7" opacity="0.8" />
        <circle cx="250" cy="90" r="2.5" fill="#fef3c7" opacity="0.7" />
        <circle cx="40" cy="100" r="2.5" fill="#fef3c7" opacity="0.7" />
      </svg>
    </motion.div>
  );
}