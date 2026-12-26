import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export function ProfileAvatar({
  name,
  avatarUrl,
  avatarPath,
  className,
  imageClassName,
  priority = false,
}: {
  name: string;
  avatarUrl?: string | null;
  avatarPath?: string | null;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setSignedUrl(null);
    if (!avatarPath) return;
    void supabase.storage.from("avatars").createSignedUrl(avatarPath, 3600).then(({ data }) => {
      if (live) setSignedUrl(data?.signedUrl ?? null);
    });
    return () => {
      live = false;
    };
  }, [avatarPath]);

  const src = avatarPath ? signedUrl : avatarUrl;

  return (
    <div className={cn("flex shrink-0 items-center justify-center overflow-hidden bg-muted", className)}>
      {src ? (
        <img
          src={src}
          alt={name}
          width={192}
          height={192}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className={cn("h-full w-full object-cover", imageClassName)}
        />
      ) : (
        <span role="img" aria-label={name} className="flex h-full w-full items-center justify-center text-muted-foreground">
          <UserRound className="h-1/2 w-1/2" />
        </span>
      )}
    </div>
  );
}
