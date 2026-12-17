import { Gift, Home, Snowflake, TreePine } from "lucide-react";

export function NotFoundPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-emerald-950 via-emerald-900 to-slate-950 px-5 py-12 text-center text-white">
      <Snowflake className="absolute left-[12%] top-[14%] h-8 w-8 animate-pulse text-cyan-100/60" />
      <Snowflake className="absolute right-[16%] top-[23%] h-5 w-5 animate-pulse text-cyan-100/50" />
      <Snowflake className="absolute bottom-[18%] left-[22%] h-6 w-6 animate-pulse text-cyan-100/40" />

      <section className="relative w-full max-w-lg rounded-[2rem] border border-white/15 bg-white/10 px-7 py-10 shadow-2xl shadow-black/20 backdrop-blur-sm sm:px-12 sm:py-12">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-rose-400/15 text-rose-200 ring-1 ring-rose-100/20">
          <Gift className="h-10 w-10" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-200">A little detour</p>
        <h1 className="mt-3 font-serif text-7xl font-bold tracking-tight sm:text-8xl">404</h1>
        <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">This gift went missing</h2>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-emerald-50/75 sm:text-base">
          The page you’re looking for isn’t under this tree. Let’s get you back to the festivities.
        </p>
        <a
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-6 py-3 font-semibold text-white shadow-lg shadow-rose-950/20 transition hover:-translate-y-0.5 hover:bg-rose-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Home className="h-4 w-4" /> Back to Secret Santa
        </a>
        <TreePine className="absolute -bottom-8 -right-5 h-20 w-20 text-emerald-300/15" />
      </section>
    </main>
  );
}
