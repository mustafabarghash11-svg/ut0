import { createFileRoute } from "@tanstack/react-router";
import { useSiteData, safeHref } from "@/lib/site-store";
import { UltraLogo, UltraWordmark } from "@/components/UltraLogo";
import { SideNav } from "@/components/SideNav";
import { Button } from "@/components/ui/button";
import { VisitorCounter } from "@/components/VisitorCounter";
import { DiscordLiveCount } from "@/components/DiscordLiveCount";
import { EventCountdown } from "@/components/EventCountdown";
import { CustomSectionView } from "@/components/CustomSectionView";
import { StreamerCard } from "@/components/StreamerCard";
import { Reveal } from "@/components/Reveal";
import heroBgAsset from "@/assets/hero-bg.jpg.asset.json";
const heroBg = heroBgAsset.url;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ULTRA TEAM — فريق الألعاب وصناع المحتوى" },
      { name: "description", content: "انضم إلى ULTRA TEAM، أكبر مجتمع عربي للاعبين." },
      { property: "og:title", content: "ULTRA TEAM — فريق الألعاب وصناع المحتوى" },
      { property: "og:description", content: "انضم إلى ULTRA TEAM، أكبر مجتمع عربي للاعبين." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const [data] = useSiteData();

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <SideNav />

      <header className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20 overflow-hidden">
        {/* الخلفية */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(180deg, oklch(0.14 0.045 262 / 0.8), oklch(0.14 0.045 262)), url(${heroBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundBlendMode: "normal, luminosity",
          }}
        />
        {/* توهّج مركزي خفيف */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(60rem 30rem at 50% 20%, oklch(0.54 0.26 262 / 0.25), transparent 60%)",
          }}
        />

        <div className="relative z-10 text-center max-w-3xl">
          <UltraLogo className="h-36 w-28 mx-auto mb-4 drop-shadow-[0_0_30px_oklch(0.54_0.26_262/0.5)]" />
          <h1 className="text-4xl sm:text-6xl md:text-7xl mb-5">
            {data.siteName === "ULTRA TEAM" ? <UltraWordmark /> : data.siteName}
          </h1>
          <p className="text-lg md:text-2xl font-bold leading-relaxed">{data.tagline}</p>
          <p className="text-base md:text-lg text-muted-foreground mb-6">
            ننافس في الميدان، ونبدع على الشاشة
          </p>
          <ul className="flex justify-center gap-3 mb-8 font-bold text-sm md:text-base">
            {["بطولات", "تحديات", "بثوث مباشرة"].map((x) => (
              <li key={x} className="flex items-center gap-3 last:[&>span]:hidden">
                {x}
                <span aria-hidden className="text-accent font-black">//</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col items-center gap-5">
            <Button
              asChild
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-8 shadow-[0_0_40px_oklch(0.54_0.26_262/0.5)]"
            >
              <a href={safeHref(data.discordLink)} target="_blank" rel="noreferrer">
                انضم للديسكورد
              </a>
            </Button>
            {data.discordServerId && <DiscordLiveCount serverId={data.discordServerId} />}
            {data.showVisitorCounter && <VisitorCounter />}
          </div>
        </div>

        {/* مؤشر التمرير */}
        <a
          href="#stats"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-muted-foreground animate-bounce"
          aria-label="تمرير للأسفل"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </a>
      </header>

      {/* Event countdown */}
      {data.upcomingEvent && (
        <Reveal>
          <EventCountdown event={data.upcomingEvent} />
        </Reveal>
      )}

      {/* Server stats */}
      {data.serverStats.length > 0 && (
        <section id="stats" className="py-20 px-6 max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-black">إحصائيات السيرفر</h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {data.serverStats.map((s, i) => (
              <Reveal key={s.id} delay={i * 80}>
                <div className="group relative rounded-2xl bg-card border border-border p-6 text-center hover:border-accent transition-all hover:-translate-y-1 hover:shadow-[0_20px_50px_-15px_oklch(0.54_0.26_262/0.4)] overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="text-4xl mb-3">{s.icon}</div>
                  <div className="text-3xl md:text-4xl font-black text-accent mb-1">{s.value}</div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Server perks */}
      {data.serverPerks.length > 0 && (
        <section className="py-20 px-6 max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-black">مميزات السيرفر</h2>
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-5">
            {data.serverPerks.map((p, i) => (
              <Reveal key={p.id} delay={i * 80}>
                <div className="rounded-2xl bg-card border border-border p-6 flex gap-4 items-start hover:border-accent transition-all">
                  <div className="text-4xl shrink-0">{p.icon}</div>
                  <div>
                    <h3 className="text-xl font-black mb-1">{p.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{p.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Streamers / Creators */}
      {data.streamers.length > 0 && (
        <section className="py-20 px-6 max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-black">المبدعون واليوتيوبرز</h2>
              <p className="text-muted-foreground mt-4">تابع أفضل صنّاع المحتوى عندنا</p>
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.streamers.map((s, i) => (
              <Reveal key={s.id} delay={i * 80}>
                <StreamerCard streamer={s} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Custom sections */}
      {data.customSections
        .filter((s) => s.active !== false)
        .map((s) => (
          <Reveal key={s.id}>
            <CustomSectionView section={s} />
          </Reveal>
        ))}

      <footer className="border-t border-border py-8 px-6 text-center text-sm text-muted-foreground">
        جميع الحقوق محفوظة <span className="text-accent font-black">//</span>{" "}
        <bdi>© {new Date().getFullYear()} {data.siteName}</bdi>
      </footer>
    </div>
  );
}
