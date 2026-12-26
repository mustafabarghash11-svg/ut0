import { Link } from "@tanstack/react-router";
import { ExternalLink, Gamepad2, Share2, Twitch, Twitter, Youtube } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getFavoriteGames, readSocialLinks, type Profile } from "@/lib/profile";
import { ProfileAvatar } from "./ProfileAvatar";

export function ProfileHero({ profile, owner = false }: { profile: Profile; owner?: boolean }) {
  const games = getFavoriteGames(profile);
  const social = readSocialLinks(profile.social_links);
  const links = [
    { key: "youtube", label: "YouTube", url: social.youtube, icon: Youtube },
    { key: "twitch", label: "Twitch", url: social.twitch, icon: Twitch },
    { key: "x", label: "X", url: social.x, icon: Twitter },
  ].filter((link) => link.url);

  async function share() {
    const url = `${window.location.origin}/u/${profile.user_id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("تم نسخ رابط الملف");
    } catch {
      toast.error("تعذر نسخ الرابط");
    }
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-accent/25 bg-card shadow-[0_24px_70px_-35px_oklch(0.54_0.26_262/0.65)]">
      <div className="relative h-32 overflow-hidden bg-linear-to-l from-accent/30 via-primary/15 to-background sm:h-36">
        <div className="animated-grid absolute inset-0 opacity-70" />
        <div className="absolute inset-0 bg-linear-to-t from-card/80 to-transparent" />
      </div>

      <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end">
          <ProfileAvatar
            name={profile.display_name}
            avatarUrl={profile.avatar_url}
            avatarPath={profile.avatar_path}
            priority
            className="h-28 w-28 rounded-3xl border-4 border-card bg-muted shadow-xl ring-1 ring-accent/40"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="wrap-break-word text-3xl font-black sm:text-4xl">{profile.display_name}</h1>
              <span className="rounded-full border border-accent/30 bg-accent/15 px-3 py-1 text-xs font-bold text-accent">
                المستوى {profile.level}
              </span>
            </div>
            {profile.discord_username && (
              <p dir="ltr" className="mt-2 text-left text-sm text-muted-foreground sm:text-right">Discord: {profile.discord_username}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {owner && (
              <Button asChild variant="outline">
                <Link to="/u/$userId" params={{ userId: profile.user_id }}>
                  <ExternalLink /> عرض الملف العام
                </Link>
              </Button>
            )}
            <Button variant="outline" onClick={share}>
              <Share2 /> مشاركة
            </Button>
          </div>
        </div>

        {profile.bio ? (
          <p className="mt-6 max-w-3xl whitespace-pre-wrap leading-relaxed text-muted-foreground">{profile.bio}</p>
        ) : owner ? (
          <p className="mt-6 text-sm text-muted-foreground">أضف نبذة عنك وألعابك المفضلة من نموذج التعديل بالأسفل.</p>
        ) : null}

        {games.length > 0 && (
          <div className="mt-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-muted-foreground">
              <Gamepad2 className="h-4 w-4 text-accent" /> الألعاب المفضلة
            </div>
            <div className="flex flex-wrap gap-2">
              {games.map((game) => (
                <span key={game} className="rounded-full border border-border bg-background/50 px-3 py-1.5 text-sm font-bold">
                  {game}
                </span>
              ))}
            </div>
          </div>
        )}

        {links.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {links.map((link) => (
              <Button key={link.key} asChild variant="secondary" size="sm">
                <a href={link.url} target="_blank" rel="noreferrer" aria-label={`${link.label} — ${profile.display_name}`}>
                  <link.icon /> {link.label}
                </a>
              </Button>
            ))}
          </div>
        )}

        <div className="mt-7 grid grid-cols-3 gap-3">
          <HeroStat label="المستوى" value={profile.level} />
          <HeroStat label="نقطة XP" value={profile.xp} />
          <HeroStat label="رصيد النقاط" value={profile.points} />
        </div>
      </div>
    </section>
  );
}

function HeroStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-background/45 p-3 text-center sm:p-4">
      <div className="text-xl font-black tabular-nums text-accent sm:text-2xl">{value.toLocaleString("en-US")}</div>
      <div className="mt-1 text-[11px] text-muted-foreground sm:text-xs">{label}</div>
    </div>
  );
}
