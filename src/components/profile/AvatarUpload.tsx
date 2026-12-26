import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ProfileAvatar } from "./ProfileAvatar";

const MAX_SIZE = 2 * 1024 * 1024;
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function AvatarUpload({
  userId,
  name,
  path,
  externalUrl,
  onChange,
  onRemove,
}: {
  userId: string;
  name: string;
  path: string;
  externalUrl: string;
  onChange: (path: string) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    const extension = extensions[file.type];
    if (!extension) {
      toast.error("اختار صورة بصيغة JPG أو PNG أو WebP");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("حجم الصورة يجب ألا يتجاوز 2MB");
      return;
    }

    setUploading(true);
    const objectPath = `${userId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("avatars").upload(objectPath, file, {
      contentType: file.type,
      upsert: false,
    });
    setUploading(false);
    if (error) {
      toast.error("تعذر رفع الصورة، حاول مرة أخرى");
      return;
    }
    onChange(objectPath);
    toast.success("تم رفع الصورة؛ احفظ التغييرات لتثبيتها");
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-background/40 p-4 sm:flex-row sm:items-center">
      <ProfileAvatar
        name={name}
        avatarPath={path}
        avatarUrl={externalUrl}
        className="h-20 w-20 rounded-2xl border border-accent/30"
      />
      <div className="min-w-0 flex-1">
        <p className="font-bold">الصورة الرمزية</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">JPG أو PNG أو WebP، بحد أقصى 2MB.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>
            <Camera /> {uploading ? "جارٍ الرفع..." : "رفع صورة"}
          </Button>
          {(path || externalUrl) && (
            <Button type="button" variant="ghost" size="sm" disabled={uploading} onClick={onRemove}>
              <Trash2 /> إزالة
            </Button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        aria-label="اختيار الصورة الرمزية"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}
