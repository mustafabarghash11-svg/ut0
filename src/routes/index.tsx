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
import heroBgAsset from "@/assets/hero-bg.jpg.asset.json";
import { Reveal } from "@/components/Reveal";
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

      <header
        className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20"
        style={{
          backgroundImage: `linear-gradient(180deg, oklch(0.14 0.045 262 / 0.8), oklch(0.14 0.045 262)), url(${heroBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundBlendMode: "normal, luminosity",
        }}
      >
        <div className="relative z-10 text-center max-w-3xl">
          <UltraLogo className="h-36 w-28 mx-auto mb-4" />
          <h1 className="text-4xl sm:text-6xl md:text-7xl mb-5">
            {data.siteName === "ULTRA TEAM" ? <UltraWordmark /> : data.siteName}
          </h1>
          <p className="text-lg md:text-2xl font-bold leading-relaxed">{data.tagline}</p>
          <p className="text-base md:text-lg text-muted-foreground mb-6">ننافس في الميدان، ونبدع على الشاشة</p>
          <ul className="flex justify-center gap-3 mb-8 font-bold text-sm md:text-base">
            {["بطولات", "تحديات", "بثوث مباشرة"].map((x) => (
              <li key={x} className="flex items-center gap-3 last:[&>span]:hidden">
                {x}
                <span aria-hidden className="text-accent font-black">//</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col items-center gap-5">
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-8 shadow-[0_0_40px_oklch(0.54_0.26_262/0.5)]">
              <a href={safeHref(data.discordLink)} target="_blank" rel="noreferrer">انضم للديسكورد</a>
            </Button>
            {data.discordServerId && <DiscordLiveCount serverId={data.discordServerId} />}
            {data.showVisitorCounter && <VisitorCounter />}
          </div>
        </div>
      </header>

      {/* Event countdown */}
      {data.upcomingEvent && <EventCountdown event={data.upcomingEvent} />}

      {/* Server stats */}
      {data.serverStats.length > 0 && (
        <section className="py-20 px-6 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-black">إحصائيات السيرفر</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {data.serverStats.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl bg-card border border-border p-6 text-center hover:border-accent transition-all hover:-translate-y-1 hover:shadow-[0_20px_50px_-15px_oklch(0.54_0.26_262/0.4)]"
              >
                <div className="text-4xl mb-3">{s.icon}</div>
                <div className="text-3xl md:text-4xl font-black text-accent mb-1">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Server perks */}
      {data.serverPerks.length > 0 && (
        <section className="py-20 px-6 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-black">مميزات السيرفر</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {data.serverPerks.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-card border border-border p-6 flex gap-4 items-start hover:border-accent transition-all"
              >
                <div className="text-4xl shrink-0">{p.icon}</div>
                <div>
                  <h3 className="text-xl font-black mb-1">{p.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{p.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Streamers / Creators */}
      {data.streamers.length > 0 && (
        <section className="py-20 px-6 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-black">المبدعون واليوتيوبرز</h2>
            <p className="text-muted-foreground mt-4">تابع أفضل صنّاع المحتوى عندنا</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.streamers.map((s) => (
              <StreamerCard key={s.id} streamer={s} />
            ))}
          </div>
        </section>
      )}

      {/* Custom sections */}
      {data.customSections.filter((s) => s.active !== false).map((s) => (
        <CustomSectionView key={s.id} section={s} />
      ))}


      <footer className="border-t border-border py-8 px-6 text-center text-sm text-muted-foreground">
        جميع الحقوق محفوظة <span className="text-accent font-black">//</span> <bdi>© {new Date().getFullYear()} {data.siteName}</bdi>
      </footer>
    </div>
  );
          }
