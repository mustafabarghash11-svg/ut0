export function UltraLogo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="148 113 313 396" role="img" aria-label="ULTRA TEAM" className={`${className} drop-shadow-[0_0_18px_rgba(10,82,255,0.55)]`}>
      <path fill="#0a52ff" d="M305 117 448 205 400 240 337 203V378L305 396 273 378V203L212 240 160 205Z"/><path fill="#fff" d="M152 232 214 268V382L305 436 395 382V268L457 232V415L305 505 152 415Z"/>
    </svg>
  );
}

export function UltraWordmark({ className = "" }: { className?: string }) {
  return (
    <span dir="ltr" className={`inline-block font-display font-black italic whitespace-nowrap ${className}`}>
      <span className="text-foreground">ULTRA</span> <span className="text-accent">TEAM</span>
    </span>
  );
}
