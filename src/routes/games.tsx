import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { ArrowUpLeft, Gamepad2, Search, Sparkles, X } from "lucide-react";
import { useSiteData, safeHref, type Game } from "@/lib/site-store";
import { SideNav } from "@/components/SideNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export const Route = createFileRoute("/games")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({ meta: [{ title: "الألعاب — ULTRA TEAM" }, { name: "description", content: "اكتشف ألعاب ULTRA TEAM، ابحث عن لعبتك واطّلع على تفاصيلها." }, { property: "og:title", content: "الألعاب — ULTRA TEAM" }, { property: "og:description", content: "اختَر عالمك القادم مع ULTRA TEAM" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: GamesPage,
});

function GamesPage() {
  const [data] = useSiteData();
  const route = getRouteApi("/games");
  const { q = "" } = route.useSearch();
  const navigate = route.useNavigate();
  const [selected, setSelected] = useState<Game | null>(null);
  const games = data.games.filter(g => `${g.name} ${g.description}`.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase()));
  const updateSearch = (value: string) => navigate({ search: prev => ({ ...prev, q: value || undefined }), replace: true });
  const selectedLink = selected ? safeHref(selected.link) : "#";
  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <SideNav />
      <main className="mx-auto max-w-7xl px-5 pb-20 pt-24 md:px-10">
        <header className="relative overflow-hidden rounded-3xl border border-border bg-linear-to-bl from-primary/20 via-card to-background p-7 md:p-12">
          <Gamepad2 aria-hidden="true" className="pointer-events-none absolute -left-8 -bottom-10 size-64 -rotate-12 text-primary/10 md:size-80" />
          <div className="relative max-w-2xl">
            <p className="mb-5 flex items-center gap-2 text-xs font-bold tracking-widest text-accent"><span className="h-2 w-2 rounded-full bg-accent" /> ULTRA TEAM / GAMES</p>
            <h1 className="text-4xl font-black leading-tight md:text-6xl">اختَر لعبتك.<br /><span className="text-accent">ابدأ حكايتك.</span></h1>
            <p className="mt-5 max-w-lg text-sm leading-8 text-muted-foreground md:text-base">عوالم مختلفة، وشغف واحد. اكتشف ألعاب الفريق، افتح تفاصيل لعبتك المفضلة وخذ خطوتك القادمة.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3"><span className="rounded-full border border-border bg-background/60 px-4 py-2 text-sm"><strong className="text-accent">{data.games.length}</strong> ألعاب في الفريق</span><span className="flex items-center gap-2 text-sm text-muted-foreground"><Sparkles className="size-4" /> لكل لاعب عالمه</span></div>
          </div>
        </header>
        <section aria-label="مكتبة الألعاب" className="mt-10">
          <div className="mb-7 grid gap-5 md:grid-cols-[1fr_minmax(260px,380px)] md:items-center">
            <div><h2 className="text-2xl font-black">مكتبة الألعاب <span className="mr-2 text-sm font-normal text-muted-foreground">/ {games.length}</span></h2><p className="mt-2 text-sm text-muted-foreground">اضغط على اللعبة لتستكشفها</p></div>
            <div className="relative"><Search aria-hidden="true" className="absolute right-4 top-3.5 size-4 text-muted-foreground" /><Input aria-label="ابحث عن لعبة" placeholder="ابحث بالاسم أو الوصف..." value={q} onChange={e => void updateSearch(e.target.value)} className="h-11 rounded-xl bg-card pr-11 pl-11" />{q && <Button size="icon" variant="ghost" aria-label="مسح البحث" onClick={() => void updateSearch("")} className="absolute left-1 top-1 size-9"><X className="size-4" /></Button>}</div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {games.map((g, index) => <button type="button" key={g.id} aria-label={`تفاصيل ${g.name}`} onClick={() => setSelected(g)} className="group overflow-hidden rounded-2xl border border-border bg-card text-right transition duration-300 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transform-none">
              <div className="relative aspect-[4/5] overflow-hidden"><img src={g.image} alt={g.name} width={480} height={600} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" /><div className="absolute inset-0 bg-linear-to-t from-card via-transparent to-background/15" /><span className="absolute right-4 top-4 rounded-lg border border-foreground/15 bg-background/75 px-3 py-1 font-display text-xs text-foreground">{String(data.games.indexOf(g) + 1).padStart(2, "0")}</span><div className="absolute inset-x-0 bottom-0 p-5"><h3 dir="auto" className="text-2xl font-black">{g.name}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{g.description}</p></div></div>
              <div className="flex items-center justify-between border-t border-border px-5 py-4 text-sm font-bold"><span>استكشف اللعبة</span><span className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-accent transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><ArrowUpLeft className="size-4" /></span></div>
            </button>)}
          </div>
          {games.length === 0 && <div className="rounded-2xl border border-dashed border-border p-12 text-center"><Gamepad2 className="mx-auto mb-4 size-10 text-muted-foreground" /><h3 className="text-xl font-bold">ما لقينا لعبة بهذا البحث</h3><p className="mt-2 text-muted-foreground">جرّب اسم ثاني أو ارجع لكل الألعاب.</p><Button variant="outline" className="mt-5" onClick={() => void updateSearch("")}>عرض كل الألعاب</Button></div>}
        </section>
        <div className="mt-12 border-t border-border pt-6"><Link to="/" className="text-sm text-muted-foreground hover:text-accent">العودة إلى الرئيسية ←</Link></div>
      </main>
      <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
        <DialogContent dir="rtl" className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl p-0">
          {selected && <><img src={selected.image} alt={selected.name} width={720} height={400} className="aspect-video w-full rounded-t-2xl object-cover" /><div className="space-y-5 p-6 md:p-8"><p className="text-xs font-bold tracking-widest text-accent">ULTRA TEAM / GAME</p><DialogTitle className="text-3xl font-black">{selected.name}</DialogTitle><DialogDescription className="text-base leading-8">{selected.description}</DialogDescription>{selectedLink && selectedLink !== "#" ? <Button asChild className="w-full"><a href={selectedLink} target="_blank" rel="noreferrer">زيارة رابط اللعبة <ArrowUpLeft className="size-4" /></a></Button> : <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">رابط اللعبة غير مضاف حالياً.</p>}</div></>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
