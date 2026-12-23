import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X, User as UserIcon } from "lucide-react";
import { useSiteData, safeHref } from "@/lib/site-store";
import { useAuth } from "@/hooks/useAuth";
import { UltraLogo } from "./UltraLogo";

export function SideNav() {
  const [open, setOpen] = useState(false);
  const [data] = useSiteData();
  const { user, profile } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <>
      {/* زر القائمة */}
      <button
        onClick={() => setOpen(true)}
        aria-label="فتح القائمة"
        className="group fixed top-5 right-5 z-40 rounded-xl border border-border bg-card/80 p-3 backdrop-blur-lg transition-all hover:border-accent hover:bg-card hover:shadow-[0_0_24px_oklch(0.54_0.26_262/0.35)] active:scale-95"
      >
        <Menu className="h-6 w-6 text-accent transition-transform group-hover:rotate-90" />
      </button>

      {/* الطبقة المعتمة */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-background/70 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* القائمة الجانبية */}
      <aside
        dir="rtl"
        className={`fixed top-0 right-0 z-50 h-full w-80 max-w-[85vw] overflow-y-auto border-l border-border bg-card/95 shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* رأس القائمة */}
        <div className="flex items-center justify-between border-b border-border p-5">
          <div className="flex items-center gap-3">
            <UltraLogo className="h-10 w-10 drop-shadow-[0_0_16px_oklch(0.54_0.26_262/0.5)]" />
            <span className="font-black tracking-tight">{data.siteName}</span>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="إغلاق"
            className="rounded-lg p-2 transition-colors hover:bg-secondary hover:text-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* كارت المستخدم */}
        {mounted && user && profile && (
          <Link
            to="/account"
            onClick={() => setOpen(false)}
            className="mx-5 mt-5 block rounded-xl border border-accent/30 bg-gradient-to-l from-accent/15 via-accent/5 to-transparent p-3 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_8px_24px_-8px_oklch(0.54_0.26_262/0.5)]"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-accent/50 bg-muted">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <UserIcon className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{profile.display_name}</div>
                <div className="text-xs text-accent">
                  Lv {profile.level} · {profile.points} نقطة
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* الروابط */}
        <nav className="space-y-1 p-5">
          <NavLink to="/" onClick={() => setOpen(false)}>الصفحة الرئيسية</NavLink>
          <NavLink to="/games" onClick={() => setOpen(false)}>الألعاب</NavLink>
          <NavLink to="/tournaments" onClick={() => setOpen(false)}>البطولات</NavLink>
          <NavLink to="/shop" onClick={() => setOpen(false)}>متجر النقاط</NavLink>
          <NavLink to="/streamers" onClick={() => setOpen(false)}>المبدعون</NavLink>
          <NavLink to="/leaderboard" onClick={() => setOpen(false)}>أفضل اللاعبين</NavLink>
          <NavLink to="/hall-of-fame" onClick={() => setOpen(false)}>قاعة الأبطال</NavLink>

          {mounted && !user && (
            <NavLink to="/auth" onClick={() => setOpen(false)}>تسجيل الدخول</NavLink>
          )}
          {mounted && user && (
            <NavLink to="/account" onClick={() => setOpen(false)}>حسابي</NavLink>
          )}

          {/* أقسام مخصصة */}
          {data.customSections.length > 0 && (
            <div className="mt-3 border-t border-border pt-3">
              <p className="px-4 pb-2 text-xs tracking-widest text-muted-foreground">// أقسام</p>
              {data.customSections.map((s) => (
                <Link
                  key={s.id}
                  to="/s/$slug"
                  params={{ slug: s.slug }}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-4 py-3 text-base transition-colors hover:bg-accent/10 hover:text-accent"
                >
                  {s.title}
                </Link>
              ))}
            </div>
          )}

          {/* زر الديسكورد */}
          <a
            href={safeHref(data.discordLink)}
            target="_blank"
            rel="noreferrer"
            className="mt-4 block rounded-lg bg-accent px-4 py-3 text-center font-bold text-accent-foreground shadow-[0_0_30px_oklch(0.54_0.26_262/0.35)] transition-all hover:-translate-y-0.5 hover:bg-accent/90"
          >
            انضم للديسكورد
          </a>
        </nav>
      </aside>
    </>
  );
}

type NavTo =
  | "/"
  | "/games"
  | "/tournaments"
  | "/shop"
  | "/streamers"
  | "/leaderboard"
  | "/hall-of-fame"
  | "/auth"
  | "/account";

function NavLink({
  to,
  onClick,
  children,
}: {
  to: NavTo;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      activeOptions={{ exact: true }}
      activeProps={{
        className:
          "block px-4 py-3 rounded-lg text-base bg-accent/15 text-accent font-bold transition-colors border-r-2 border-accent",
      }}
      inactiveProps={{
        className:
          "block px-4 py-3 rounded-lg text-base hover:bg-accent/10 hover:text-accent transition-colors",
      }}
    >
      {children}
    </Link>
  );
}
