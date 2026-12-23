import { useLoaderData } from "@tanstack/react-router";
import { getPublicSiteData } from "./public-data.functions";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Json } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import game1Asset from "@/assets/game-1.jpg.asset.json";
const game1 = game1Asset.url;
import game2Asset from "@/assets/game-2.jpg.asset.json";
const game2 = game2Asset.url;
import game3Asset from "@/assets/game-3.jpg.asset.json";
const game3 = game3Asset.url;
import game4Asset from "@/assets/game-4.jpg.asset.json";
const game4 = game4Asset.url;

export type Game = {
  id: string;
  name: string;
  image: string;
  link: string;
  description: string;
};

export type Feature = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

export type CardItem = {
  id: string;
  icon: string; // emoji or short text
  image?: string; // optional image URL
  title: string;
  description: string;
  link: string;
};

export type SocialItem = {
  id: string;
  platform: string; // twitter, instagram, tiktok, youtube, twitch, discord, facebook, custom
  label: string;
  link: string;
  image?: string; // optional channel/account image
};

export type Block =
  | { id: string; type: "heading"; text: string }
  | { id: string; type: "text"; text: string }
  | { id: string; type: "image"; src: string; alt: string }
  | { id: string; type: "button"; text: string; link: string }
  | { id: string; type: "cards"; items: CardItem[] }
  | { id: string; type: "video"; url: string; caption?: string }
  | { id: string; type: "list"; items: string[] }
  | { id: string; type: "divider" }
  | { id: string; type: "social"; items: SocialItem[] };

export type CustomSection = {
  id: string;
  slug: string; // used in nav
  title: string;
  active?: boolean; // default true; hide section when false
  blocks: Block[];
};

export type ServerStat = {
  id: string;
  label: string;
  value: string;
  icon: string;
};

export type ServerPerk = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

export type Streamer = {
  id: string;
  name: string;
  image: string;
  platform: string; // Twitch, YouTube, Kick, TikTok...
  link: string;
  isLive: boolean;
  youtubeChannelId?: string; // For automatic YouTube status detection
};

export type UpcomingEvent = {
  id: string;
  title: string;
  description: string;
  date: string; // ISO datetime
};

export type LeaderboardEntry = {
  id: string;
  rank: number;
  name: string;
  image: string;
  points: number;
  badge: string;
};

export type HallOfFameEntry = {
  id: string;
  championName: string;
  image: string;
  tournament: string;
  year: string;
};

export type SiteData = {
  siteName: string;
  tagline: string;
  discordLink: string;
  discordServerId: string; // for live member count widget
  showVisitorCounter: boolean;
  games: Game[];
  features: Feature[];
  serverStats: ServerStat[];
  serverPerks: ServerPerk[];
  streamers: Streamer[];
  upcomingEvent: UpcomingEvent | null;
  leaderboard: LeaderboardEntry[];
  hallOfFame: HallOfFameEntry[];
  customSections: CustomSection[];
};

const SITE_ROW_ID = "main";
export function mergeWithDefaults(parsed: Partial<SiteData> | null | undefined): SiteData {
 const p=parsed??{};
 return {...defaultData,...p,siteName:p.siteName||defaultData.siteName,tagline:p.tagline||defaultData.tagline,customSections:p.customSections??[],serverStats:p.serverStats??defaultData.serverStats,serverPerks:p.serverPerks??defaultData.serverPerks,streamers:p.streamers??[],upcomingEvent:p.upcomingEvent??null,leaderboard:p.leaderboard??[],hallOfFame:p.hallOfFame??[]};
}
export const siteDataOptions = {queryKey:["site-data"],queryFn:async()=>mergeWithDefaults(await getPublicSiteData()),staleTime:30_000};
export const defaultData: SiteData = {
  siteName: "ULTRA TEAM",
  tagline: "فريق يجمع عشاق الألعاب وصناع المحتوى",
  discordLink: "#",
  discordServerId: "801068128766",
  showVisitorCounter: true,
  games: [
    { id: "1", name: "Fortnite", image: game1, link: "#", description: "باتل رويال أسطوري" },
    { id: "2", name: "Minecraft", image: game2, link: "#", description: "عالم لا حدود له" },
    { id: "3", name: "Valorant", image: game3, link: "#", description: "إطلاق نار تكتيكي" },
    { id: "4", name: "Warzone", image: game4, link: "#", description: "ساحة المعركة الحديثة" },
  ],
  features: [
    { id: "f1", title: "بطولات أسبوعية", description: "نظم بطولات وفز بجوائز قيمة", icon: "🏆" },
    { id: "f2", title: "فرق ومجموعات", description: "كوّن فريقك واطلع للقمة", icon: "⚔️" },
    { id: "f3", title: "مجتمع نشط", description: "آلاف اللاعبين العرب 24/7", icon: "🎮" },
    { id: "f4", title: "بث مباشر", description: "شاهد أفضل اللاعبين على الهواء", icon: "📡" },
  ],
  serverStats: [
    { id: "s1", label: "عضو", value: "5,000+", icon: "👥" },
    { id: "s3", label: "بطولة شهرياً", value: "12", icon: "🏆" },
    { id: "s4", label: "قنوات", value: "40+", icon: "💬" },
  ],
  serverPerks: [
    { id: "p1", title: "رتب وأدوار حصرية", description: "احصل على رتب مميزة حسب نشاطك ومستواك", icon: "⭐" },
    { id: "p2", title: "بوتات متطورة", description: "موسيقى، ألعاب، ومستويات داخل السيرفر", icon: "🤖" },
    { id: "p3", title: "إيفنتات أسبوعية", description: "أنشطة وجوائز كل أسبوع للأعضاء النشطين", icon: "🎉" },
    { id: "p4", title: "دعم 24/7", description: "فريق إدارة متواجد على مدار الساعة", icon: "🛡️" },
  ],
  streamers: [],
  upcomingEvent: null,
  leaderboard: [],
  hallOfFame: [],
  customSections: [],
};

export function loadData():SiteData {return defaultData;}
export async function saveData(data:SiteData){
 const {error}=await supabase.from("site_data").upsert({id:SITE_ROW_ID,data:data as unknown as NonNullable<Json>,updated_at:new Date().toISOString()});
 if(error)throw error;
}
export function useSiteData(){
 const queryClient=useQueryClient();
 const initialData=useLoaderData({from:"__root__"});
 const {data}=useQuery({...siteDataOptions,initialData});
 useEffect(()=>{
 const channel=supabase.channel(`site-data-${crypto.randomUUID()}`).on("postgres_changes",{event:"UPDATE",schema:"public",table:"site_data",filter:"id=eq.main"},()=>{void queryClient.invalidateQueries({queryKey:siteDataOptions.queryKey});}).subscribe();
 return()=>{void supabase.removeChannel(channel);};
 },[queryClient]);
 return [data,(d:SiteData)=>queryClient.setQueryData(siteDataOptions.queryKey,d)] as const;
}
export function useSiteDataDraft(){
 const [serverData]=useSiteData();const queryClient=useQueryClient();
 const [draft,setDraft]=useState(serverData);const [saving,setSaving]=useState(false);const touchedRef=useRef(false);
 useEffect(()=>{if(!touchedRef.current)setDraft(serverData);},[serverData]);
 const setData:typeof setDraft=(value)=>{touchedRef.current=true;setDraft(value);};
 const save=async()=>{setSaving(true);try{await saveData(draft);queryClient.setQueryData(siteDataOptions.queryKey,draft);touchedRef.current=false;}finally{setSaving(false);}};
 const reset=()=>{touchedRef.current=false;setDraft(serverData);};
 return {data:draft,setData,save,reset,dirty:JSON.stringify(draft)!==JSON.stringify(serverData),saving};
}

// Convert Arabic-Indic digits to ASCII
export function normalizeDigits(s: string) {
  return s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
          .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}

// Only allow http(s) URLs in user-controlled hrefs to prevent javascript: XSS.
export function safeHref(url: string | undefined | null): string {
  if (!url) return "#";
  const trimmed = String(url).trim();
  if ((trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("\\")) || trimmed.startsWith("#")) return trimmed;
  if (trimmed.startsWith("//") || trimmed.includes("\\")) return "#";
  try {
    const u = new URL(trimmed, typeof window !== "undefined" ? window.location.origin : "http://localhost");
    if (u.protocol === "https:" || u.protocol === "http:" || u.protocol === "mailto:") return u.toString();
  } catch {
    // fall through
  }
  return "#";
  }
     
