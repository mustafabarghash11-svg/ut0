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
import { SectionHeader } from "@/components/SectionHeader";
import { GlowCard } from "@/components/GlowCard";
import { IconBadge } from "@/components/IconBadge";
import { Footer } from "@/components/Footer";
import { AnimatedBackground } from "@/components/AnimatedBackground";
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
    <div dir="rtl" className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <SideNav />

      {/* ===== Hero ===== */}
      <header className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-20">
        {/* 1) الصورة + التدرّج */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(180deg, oklch(0.14 0.045 262 / 0.8), oklch(0.14 0.045 262)), url(${heroBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundBlendMode: "normal, luminosity",
          }}
        />

        {/* 2) الشبكة المتحركة */}
        <div className="animated-grid pointer-events-none absolute inset-0" />

        {/* 3) الجزيئات العائمة */}
        <AnimatedBackground />

        {/* 4) التوهّج المركزي */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60rem 30rem at 50% 20%, oklch(0.54 0.26 262 / 0.25), transparent 60%)",
          }}
        />

        {/* 5) المحتوى */}
        <div className="relative z-10 max-w-3xl text-center">
          <UltraLogo className="mx-auto mb-4 h-36 w-28 drop-shadow-[0_0_30px_oklch(0.54_0.26_262/0.5)]" />
          <h1 className="mb-5 text-4xl sm:text-6xl md:text-7xl">
            {data.siteName === "ULTRA TEAM" ? <UltraWordmark /> : data.siteName}
          </h1>
          <p className="text-lg font-bold leading-relaxed md:text-2xl">{data.tagline}</p>
          <p className="mb-6 text-base text-muted-foreground md:text-lg">
            ننافس في الميدان، ونبدع على الشاشة
          </p>
          <ul className="mb-8 flex justify-center gap-3 text-sm font-bold md:text-base">
            {["بطولات", "تحديات", "بثوث مباشرة"].map((x) => (
              <li key={x} className="flex items-center gap-3 last:[&>span]:hidden">
                {x}
                <span aria-hidden className="font-black text-accent">//</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col items-center gap-5">
            <Button
              asChild
              size="lg"
              className="bg-accent px-8 text-base font-bold text-accent-foreground shadow-[0_0_40px_oklch(0.54_0.26_262/0.5)] hover:bg-accent/90"
            >
              <a href={safeHref(data.discordLink)} target="_blank" rel="noreferrer">
                انضم للديسكورد
              </a>
            </Button>
            {data.discordServerId && <DiscordLiveCount serverId={data.discordServerId} />}
            {data.showVisitorCounter && <VisitorCounter />}
          </div>
        </div>

        {/* 6) مؤشر التمرير */}
        <a
          href="#stats"
          aria-label="تمرير للأسفل"
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 animate-bounce text-muted-foreground"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </a>
      </header>

      {/* ===== Event countdown ===== */}
      {data.upcomingEvent && (
        <Reveal>
          <EventCountdown event={data.upcomingEvent} />
        </Reveal>
      )}

      {/* ===== Server stats ===== */}
      {data.serverStats.length > 0 && (
        <section id="stats" className="mx-auto max-w-6xl px-6 py-20">
          <Reveal>
            <SectionHeader title="إحصائيات السيرفر" eyebrow="بالأرقام" />
          </Reveal>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {data.serverStats.map((s, i) => (
              <Reveal key={s.id} delay={i * 80}>
                <GlowCard className="flex flex-col items-center text-center">
                  <IconBadge emoji={s.icon} size="lg" />
                  <div className="mt-4 text-3xl font-black text-accent md:text-4xl">{s.value}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
                </GlowCard>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ===== Server perks ===== */}
      {data.serverPerks.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-20">
          <Reveal>
            <SectionHeader title="مميزات السيرفر" eyebrow="لماذا نحن؟" />
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2">
            {data.serverPerks.map((p, i) => (
              <Reveal key={p.id} delay={i * 80}>
                <GlowCard className="flex items-start gap-4">
                  <IconBadge emoji={p.icon} size="md" />
                  <div>
                    <h3 className="mb-1 text-xl font-black">{p.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                  </div>
                </GlowCard>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ===== Streamers ===== */}
      {data.streamers.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-20">
          <Reveal>
            <SectionHeader
              title="المبدعون واليوتيوبرز"
              subtitle="تابع أفضل صنّاع المحتوى عندنا"
              eyebrow="صنّاع المحتوى"
            />
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.streamers.map((s, i) => (
              <Reveal key={s.id} delay={i * 80}>
                <StreamerCard streamer={s} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ===== Custom sections ===== */}
      {data.customSections
        .filter((s) => s.active !== false)
        .map((s) => (
          <Reveal key={s.id}>
            <CustomSectionView section={s} />
          </Reveal>
        ))}

      {/* ===== Footer ===== */}
      <Footer siteName={data.siteName} />
    </div>
  );
}
