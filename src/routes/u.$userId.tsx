import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SideNav } from "@/components/SideNav";
import { TournamentStats, RecentMatches } from "@/components/profile/TournamentStats";
import { ProfileHero } from "@/components/profile/ProfileHero";
import { ProfileTournamentHistory } from "@/components/profile/ProfileTournamentHistory";
import type { Profile } from "@/lib/profile";

export const Route = createFileRoute("/u/$userId")({
  head: () => ({
    meta: [
      { title: "ملف اللاعب — ULTRA TEAM" },
      { name: "description", content: "الملف العام للاعب، ألعابه وإنجازاته في فريق ULTRA TEAM." },
      { property: "og:title", content: "ملف اللاعب — ULTRA TEAM" },
      { property: "og:description", content: "الملف العام للاعب، ألعابه وإنجازاته في فريق ULTRA TEAM." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PublicProfilePage,
});

function PublicProfilePage() {
  const { userId } = useParams({ from: "/u/$userId" });
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setNotFound(false);
    setFailed(false);
    void (async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, user_id, display_name, avatar_url, avatar_path, discord_username, favorite_game, favorite_games, bio, social_links, level, xp, points")
        .eq("user_id", userId)
        .maybeSingle();
      if (!live) return;
      if (error) setFailed(true);
      else if (!data) setNotFound(true);
      else setProfile(data as Profile);
      setLoading(false);
    })();
    return () => {
      live = false;
    };
  }, [userId]);

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <SideNav />
      <main className="mx-auto max-w-6xl px-5 py-20 sm:px-6">
        {loading ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center text-muted-foreground">جارٍ تحميل ملف اللاعب...</div>
        ) : failed ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center">
            <h1 className="text-2xl font-black">تعذر تحميل الملف</h1>
            <p className="mt-2 text-muted-foreground">حاول مرة أخرى بعد قليل.</p>
          </div>
        ) : notFound || !profile ? (
          <div className="rounded-3xl border border-border bg-card py-20 text-center">
            <h1 className="text-2xl font-black">لم يتم العثور على اللاعب</h1>
            <p className="mt-2 text-muted-foreground">قد يكون الحساب محذوفاً أو الرابط غير صحيح.</p>
          </div>
        ) : (
          <>
            <ProfileHero profile={profile} />
            <div className="mt-6 space-y-6">
              <TournamentStats userId={userId} />
              <ProfileTournamentHistory userId={userId} />
              <RecentMatches userId={userId} limit={10} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
