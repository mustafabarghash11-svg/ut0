import { useEffect, useState } from "react";
import { CalendarDays, Crown, Medal, Swords, Trophy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { LocalDate } from "@/components/LocalDate";

type Participation = { match_id: string; side: "a" | "b"; is_mvp: boolean };
type Match = {
  id: string;
  tournament_id: string;
  match_order: number | null;
  status: string;
  winner_side: string | null;
};
type Tournament = {
  id: string;
  title: string;
  game: string;
  prize: string | null;
  start_date: string;
};
type HistoryItem = {
  tournament: Tournament;
  won: boolean;
  matches: number;
  mvp: number;
};

export function ProfileTournamentHistory({ userId }: { userId: string }) {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setFailed(false);

    void (async () => {
      const { data: participationData, error: participationError } = await supabase
        .from("match_participants")
        .select("match_id, side, is_mvp")
        .eq("user_id", userId);
      if (!live) return;
      if (participationError) {
        setFailed(true);
        setLoading(false);
        return;
      }

      const participations = (participationData ?? []) as Participation[];
      const matchIds = participations.map((part) => part.match_id);
      if (matchIds.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      const { data: matchData, error: matchError } = await supabase
        .from("tournament_matches")
        .select("id, tournament_id, match_order, status, winner_side")
        .in("id", matchIds);
      if (!live) return;
      if (matchError) {
        setFailed(true);
        setLoading(false);
        return;
      }

      const matches = (matchData ?? []) as Match[];
      const tournamentIds = Array.from(new Set(matches.map((match) => match.tournament_id)));
      if (tournamentIds.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      const [{ data: tournamentData, error: tournamentError }, { data: completedData }] = await Promise.all([
        supabase
          .from("tournaments")
          .select("id, title, game, prize, start_date")
          .in("id", tournamentIds),
        supabase
          .from("tournament_matches")
          .select("id, tournament_id, match_order, status, winner_side")
          .in("tournament_id", tournamentIds)
          .eq("status", "completed"),
      ]);
      if (!live) return;
      if (tournamentError) {
        setFailed(true);
        setLoading(false);
        return;
      }

      const tournaments = (tournamentData ?? []) as Tournament[];
      const completedMatches = (completedData ?? []) as Match[];
      const participationByMatch = new Map(participations.map((part) => [part.match_id, part]));
      const nextItems = tournaments.map((tournament) => {
        const userMatches = matches.filter((match) => match.tournament_id === tournament.id);
        const finalOrder = Math.max(
          0,
          ...completedMatches
            .filter((match) => match.tournament_id === tournament.id)
            .map((match) => match.match_order ?? 0),
        );
        const won = userMatches.some((match) => {
          const participation = participationByMatch.get(match.id);
          return match.status === "completed"
            && (match.match_order ?? 0) === finalOrder
            && finalOrder > 0
            && match.winner_side === participation?.side;
        });
        return {
          tournament,
          won,
          matches: userMatches.filter((match) => match.status === "completed").length,
          mvp: userMatches.filter((match) => participationByMatch.get(match.id)?.is_mvp).length,
        };
      }).sort((a, b) => b.tournament.start_date.localeCompare(a.tournament.start_date));

      setItems(nextItems);
      setLoading(false);
    })();

    return () => {
      live = false;
    };
  }, [userId]);

  const wins = items.filter((item) => item.won);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-accent">// ACHIEVEMENTS</p>
            <h2 className="mt-1 text-xl font-black">الجوائز والإنجازات</h2>
          </div>
          <Medal className="h-6 w-6 text-accent" />
        </div>
        {loading ? (
          <p className="text-sm text-muted-foreground">جارٍ تحميل الإنجازات...</p>
        ) : failed ? (
          <p className="text-sm text-muted-foreground">تعذر تحميل الإنجازات حالياً.</p>
        ) : wins.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background/35 p-5 text-center">
            <Trophy className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">لا توجد ألقاب بعد؛ أول بطولة تفوز فيها ستظهر هنا.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {wins.map((item) => (
              <article key={item.tournament.id} className="rounded-2xl border border-accent/30 bg-accent/10 p-4">
                <div className="flex items-start gap-3">
                  <span className="rounded-xl bg-accent/15 p-2 text-accent"><Crown className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <h3 className="font-black">{item.tournament.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">بطل البطولة · {item.tournament.game}</p>
                    {item.tournament.prize && <p className="mt-2 text-sm font-bold text-accent">الجائزة: {item.tournament.prize}</p>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-accent">// TOURNAMENTS</p>
            <h2 className="mt-1 text-xl font-black">سجل البطولات</h2>
          </div>
          <span className="rounded-full bg-background/50 px-3 py-1 text-xs text-muted-foreground">{items.length} بطولة</span>
        </div>
        {loading ? (
          <p className="text-sm text-muted-foreground">جارٍ تحميل السجل...</p>
        ) : failed ? (
          <p className="text-sm text-muted-foreground">تعذر تحميل السجل حالياً.</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background/35 p-5 text-center text-sm text-muted-foreground">
            لم تبدأ المشاركة في البطولات بعد.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <article key={item.tournament.id} className="rounded-2xl border border-border/70 bg-background/40 p-4 transition-colors hover:border-accent/50">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black">{item.tournament.title}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${item.won ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>
                        {item.won ? "بطل" : "مشارك"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{item.tournament.game}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Swords className="h-3.5 w-3.5" /> {item.matches} مباراة</span>
                    {item.mvp > 0 && <span className="flex items-center gap-1 text-accent"><Medal className="h-3.5 w-3.5" /> MVP ×{item.mvp}</span>}
                    <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> <LocalDate value={item.tournament.start_date} dateOnly /></span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
