import { Link } from "@tanstack/react-router";
import { UltraLogo } from "./UltraLogo";

export function Footer({ siteName }: { siteName: string }) {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="container mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {/* العلامة */}
          <div>
            <div className="flex items-center gap-3">
              <UltraLogo className="h-10 w-8" />
              <span className="text-lg font-black">{siteName}</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              ننافس في الميدان، ونبدع على الشاشة.
            </p>
          </div>

          {/* روابط */}
          <div>
            <h3 className="mb-4 text-sm font-black text-foreground">روابط سريعة</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/leaderboard" className="transition-colors hover:text-accent">الترتيب</Link></li>
              <li><Link to="/tournaments" className="transition-colors hover:text-accent">البطولات</Link></li>
              <li><Link to="/streamers" className="transition-colors hover:text-accent">الستريمرز</Link></li>
              <li><Link to="/shop" className="transition-colors hover:text-accent">المتجر</Link></li>
            </ul>
          </div>

          {/* مجتمع */}
          <div>
            <h3 className="mb-4 text-sm font-black text-foreground">المجتمع</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/hall-of-fame" className="transition-colors hover:text-accent">قاعة المشاهير</Link></li>
              <li><Link to="/auth" className="transition-colors hover:text-accent">تسجيل الدخول</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row">
          <span>
            © {new Date().getFullYear()} {siteName} — جميع الحقوق محفوظة
          </span>
          <span className="text-accent font-black">//</span>
        </div>
      </div>
    </footer>
  );
}
