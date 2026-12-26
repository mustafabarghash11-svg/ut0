export type SocialLinks = {
  youtube: string;
  twitch: string;
  x: string;
};

export type Profile = {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  avatar_path: string | null;
  discord_username: string | null;
  favorite_game: string | null;
  favorite_games: string[];
  bio: string | null;
  social_links: unknown;
  points: number;
  xp: number;
  level: number;
};

export function isValidHttpUrl(value: string) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function cleanHttpUrl(value: string) {
  if (!isValidHttpUrl(value) || !value.trim()) return "";
  return new URL(value.trim()).toString();
}

export function parseFavoriteGames(value: string) {
  return Array.from(
    new Set(
      value
        .split(/[,،\n]/)
        .map((game) => game.trim())
        .filter(Boolean),
    ),
  ).slice(0, 5);
}

export function getFavoriteGames(profile: Pick<Profile, "favorite_game" | "favorite_games">) {
  const games = profile.favorite_games?.filter(Boolean) ?? [];
  if (games.length > 0) return games;
  return profile.favorite_game ? [profile.favorite_game] : [];
}

export function readSocialLinks(value: unknown): SocialLinks {
  const links = value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
  return {
    youtube: typeof links["youtube"] === "string" ? cleanHttpUrl(links["youtube"]) : "",
    twitch: typeof links["twitch"] === "string" ? cleanHttpUrl(links["twitch"]) : "",
    x: typeof links["x"] === "string" ? cleanHttpUrl(links["x"]) : "",
  };
}

export function socialLinksForSave(links: SocialLinks) {
  const result: Record<string, string> = {};
  for (const key of ["youtube", "twitch", "x"] as const) {
    const url = cleanHttpUrl(links[key]);
    if (url) result[key] = url;
  }
  return result;
}
