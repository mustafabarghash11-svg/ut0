import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AlertCircle, CheckCircle2, LogOut, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, xpForNextLevel, xpProgress } from "@/hooks/useAuth";
import { SideNav } from "@/components/SideNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TournamentStats, RecentMatches } from "@/components/profile/TournamentStats";
import { ProfileHero } from "@/components/profile/ProfileHero";
import { AvatarUpload } from "@/components/profile/AvatarUpload";
import { ProfileTournamentHistory } from "@/components/profile/ProfileTournamentHistory";
import { isValidHttpUrl, parseFavoriteGames, readSocialLinks, socialLinksForSave } from "@/lib/profile";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "حسابي — ULTRA TEAM" },
      { name: "description", content: "أدر ملفك الشخصي وإنجازاتك في فريق ULTRA TEAM." },
      { property: "og:title", content: "حسابي — ULTRA TEAM" },
      { property: "og:description", content: "أدر ملفك الشخصي وإنجازاتك في فريق ULTRA TEAM." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccountPage,
});

const optionalUrl = z.string().trim().max(500).refine(isValidHttpUrl, "الرابط غير صالح؛ استخدم رابط http أو https");
const profileSchema = z.object({
  display_name: z.string().trim().min(2, "اسم العرض يجب أن يكون حرفين على الأقل").max(40),
  bio: z.string().trim().max(280),
  avatar_url: optionalUrl,
  youtube: optionalUrl,
  twitch: optionalUrl,
  x: optionalUrl,
});

function AccountPage() {
  const { user, profile, loading, refresh, signOut } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState({
    display_name: "",
    discord_username: "",
    games: "",
    bio: "",
    avatar_url: "",
    avatar_path: "",
    youtube: "",
    twitch: "",
    x: "",
  });

  useEffect(() => {
    if (!profile) return;
    const social = readSocialLinks(profile.social_links);
    setForm({
      display_name: profile.display_name ?? "",
      discord_username: profile.discord_username ?? "",
      games: (profile.favorite_games?.length ? profile.favorite_games : profile.favorite_game ? [profile.favorite_game] : []).join("، "),
      bio: profile.bio ?? "",
      avatar_url: profile.avatar_url ?? "",
      avatar_path: profile.avatar_path ?? "",
      youtube: social.youtube,
      twitch: social.twitch,
      x: social.x,
    });
  }, [profile]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!user) return;
    setFeedback(null);
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      setFeedback({ type: "error", text: parsed.error.issues[0]?.message ?? "راجع معلوماتك" });
      return;
    }

    const games = parseFavoriteGames(form.games);
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      display_name: parsed.data.display_name,
      favorite_game: games[0] ?? null,
      favorite_games: games,
      bio: parsed.data.bio || null,
      avatar_url: parsed.data.avatar_url || null,
      avatar_path: form.avatar_path || null,
      social_links: socialLinksForSave({
        youtube: parsed.data.youtube,
        twitch: parsed.data.twitch,
        x: parsed.data.x,
      }),
    }).eq("user_id", user.id);
    setSaving(false);

    if (error) {
      setFeedback({ type: "error", text: "تعذر حفظ التغييرات، حاول مرة أخرى" });
      return;
    }
    setFeedback({ type: "success", text: "تم حفظ ملفك بنجاح" });
    await refresh();
  }

  if (!loading && !user) {
    return (
      <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <SideNav />
        <h1 className="text-2xl font-black">حسابي</h1>
        <p className="text-muted-foreground">سجل دخولك لعرض ملفك الشخصي وتعديله.</p>
        <Button asChild><Link to="/auth">تسجيل الدخول</Link></Button>
      </div>
    );
  }

  if (loading || !profile) {
    return (
      <div dir="rtl" className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <SideNav />
        <p className="text-muted-foreground">جارٍ تحميل ملفك...</p>
      </div>
    );
  }

  const progress = xpProgress(profile.xp, profile.level);
  const need = xpForNextLevel(profile.level);

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <SideNav />
      <main className="mx-auto max-w-6xl px-5 py-20 sm:px-6">
        <div className="mb-7 flex items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-bold tracking-widest text-accent">// MY PROFILE</p>
            <h2 className="text-2xl font-black sm:text-3xl">ملفك وإنجازاتك</h2>
          </div>
          <Button variant="ghost" onClick={() => signOut().then(() => navigate({ to: "/auth", replace: true }))}>
            <LogOut /> تسجيل الخروج
          </Button>
        </div>

        <ProfileHero profile={profile} owner />

        <div className="mt-6 rounded-2xl border border-border bg-card p-5">
          <div className="mb-2 flex justify-between gap-3 text-xs text-muted-foreground">
            <span>تقدم المستوى {profile.level}</span>
            <span className="tabular-nums">{profile.xp} / {need} XP</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-background/70">
            <div className="h-full rounded-full bg-linear-to-l from-accent to-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">أكمل المشاركة في البطولات لتصل إلى المستوى {profile.level + 1}.</p>
        </div>

        <div className="mt-6 space-y-6">
          <TournamentStats userId={user!.id} />
          <ProfileTournamentHistory userId={user!.id} />
          <RecentMatches userId={user!.id} limit={5} />
        </div>

        <form id="edit-profile" onSubmit={save} className="mt-8 scroll-mt-8 rounded-3xl border border-border bg-card p-5 sm:p-7">
          <div className="mb-6">
            <p className="text-xs font-bold tracking-widest text-accent">// EDIT PROFILE</p>
            <h2 className="mt-1 text-2xl font-black">تعديل الملف الشخصي</h2>
            <p className="mt-2 text-sm text-muted-foreground">هذه المعلومات تظهر للزوار في ملفك العام.</p>
          </div>

          <div className="space-y-5">
            <AvatarUpload
              userId={user!.id}
              name={form.display_name || "العضو"}
              path={form.avatar_path}
              externalUrl={form.avatar_url}
              onChange={(path) => setForm({ ...form, avatar_path: path, avatar_url: "" })}
              onRemove={() => setForm({ ...form, avatar_path: "", avatar_url: "" })}
            />
            <div>
              <Label htmlFor="avatar-url">أو رابط صورة خارجي</Label>
              <Input
                id="avatar-url"
                dir="ltr"
                value={form.avatar_url}
                onChange={(event) => setForm({ ...form, avatar_url: event.target.value, avatar_path: "" })}
                placeholder="https://..."
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="display-name">اسم العرض</Label>
                <Input id="display-name" value={form.display_name} onChange={(event) => setForm({ ...form, display_name: event.target.value })} required maxLength={40} />
              </div>
              <div>
                <Label htmlFor="discord-username">يوزر الديسكورد</Label>
                <Input id="discord-username" dir="ltr" disabled value={form.discord_username} />
                <p className="mt-1 text-xs text-muted-foreground">تعديله متاح للإدارة فقط.</p>
              </div>
            </div>

            <div>
              <Label htmlFor="favorite-games">الألعاب المفضلة</Label>
              <Input id="favorite-games" value={form.games} onChange={(event) => setForm({ ...form, games: event.target.value })} placeholder="Fortnite، Valorant، Minecraft" maxLength={200} />
              <p className="mt-1 text-xs text-muted-foreground">افصل بين الألعاب بفاصلة، حتى 5 ألعاب.</p>
            </div>

            <div>
              <Label htmlFor="bio">نبذة عنك</Label>
              <Textarea id="bio" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} maxLength={280} rows={4} placeholder="عرّف المجتمع بنفسك، أسلوب لعبك، أو نوع المحتوى الذي تقدمه..." />
              <p className="mt-1 text-left text-xs tabular-nums text-muted-foreground">{form.bio.length}/280</p>
            </div>

            <div>
              <h3 className="mb-3 font-black">روابط الحسابات</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="youtube-url">YouTube</Label>
                  <Input id="youtube-url" dir="ltr" value={form.youtube} onChange={(event) => setForm({ ...form, youtube: event.target.value })} placeholder="https://youtube.com/..." />
                </div>
                <div>
                  <Label htmlFor="twitch-url">Twitch</Label>
                  <Input id="twitch-url" dir="ltr" value={form.twitch} onChange={(event) => setForm({ ...form, twitch: event.target.value })} placeholder="https://twitch.tv/..." />
                </div>
                <div>
                  <Label htmlFor="x-url">X</Label>
                  <Input id="x-url" dir="ltr" value={form.x} onChange={(event) => setForm({ ...form, x: event.target.value })} placeholder="https://x.com/..." />
                </div>
              </div>
            </div>
          </div>

          {feedback && (
            <div role={feedback.type === "error" ? "alert" : "status"} className={`mt-5 flex items-center gap-2 text-sm font-bold ${feedback.type === "error" ? "text-destructive" : "text-accent"}`}>
              {feedback.type === "error" ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
              {feedback.text}
            </div>
          )}
          <Button type="submit" disabled={saving} className="mt-6 bg-accent font-bold text-accent-foreground hover:bg-accent/90">
            <Save /> {saving ? "جارٍ الحفظ..." : "حفظ التغييرات"}
          </Button>
        </form>
      </main>
    </div>
  );
}
