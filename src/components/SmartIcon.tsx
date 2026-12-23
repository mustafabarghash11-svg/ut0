import {
  Users, Swords, Trophy, Gamepad2, Target, Zap, Star, Crown,
  Shield, Flame, Heart, Rocket, Gift, Coins, Calendar, Clock,
  MessageCircle, Radio, Video, Mic, Bell, BookOpen, Globe,
  Award, Sparkles, TrendingUp, Activity, Wifi, Lock,
  Unlock, CheckCircle2, CircleDot, Layers, Box, Package,
  ShoppingBag, Wallet, BarChart3, PieChart, Gauge, Timer,
  type LucideIcon,
} from "lucide-react";

const EMOJI_MAP: Record<string, LucideIcon> = {
  "👥": Users, "👤": Users, "🧑‍🤝‍🧑": Users, "🫂": Users,
  "⚔️": Swords, "🗡️": Swords, "🛡️": Shield, "🏰": Shield,
  "🏆": Trophy, "🥇": Award, "🥈": Award, "🥉": Award,
  "👑": Crown, "🎖️": Award, "🏅": Award,
  "🎮": Gamepad2, "🕹️": Gamepad2, "🎯": Target, "🎲": Box,
  "⚡": Zap, "🔥": Flame, "💥": Zap, "💫": Sparkles, "✨": Sparkles,
  "⭐": Star, "🌟": Star, "💎": Sparkles,
  "❤️": Heart, "💚": Heart, "💙": Heart, "💜": Heart,
  "🚀": Rocket, "🎁": Gift, "🎉": Sparkles,
  "💰": Coins, "🪙": Coins, "💵": Wallet, "💳": Wallet, "🛒": ShoppingBag,
  "📅": Calendar, "⏰": Clock, "⏳": Timer, "⌛": Timer,
  "💬": MessageCircle, "📢": Bell, "🔔": Bell, "📣": Radio,
  "🎥": Video, "📹": Video, "🎙️": Mic, "🎤": Mic, "📺": Video,
  "📖": BookOpen, "📚": BookOpen, "🌍": Globe, "🌐": Globe,
  "📈": TrendingUp, "📊": BarChart3, "📉": TrendingUp, "🥧": PieChart,
  "⚙️": Gauge, "🔧": Gauge, "🛠️": Gauge, "🧭": Target,
  "🔒": Lock, "🔓": Unlock, "✅": CheckCircle2, "☑️": CheckCircle2,
  "⚪": CircleDot, "🔘": CircleDot, "📦": Package, "🗂️": Layers,
  "🧩": Layers, "🔷": Box, "🔶": Box, "💠": Box,
  "🏃": Activity, "🏋️": Activity, "🧠": Sparkles, "💪": Flame,
  "📡": Wifi, "📶": Wifi, "🎵": Radio, "🎧": Radio,
};

export function SmartIcon({
  emoji,
  className = "h-6 w-6",
  strokeWidth = 2,
}: {
  emoji: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = EMOJI_MAP[emoji?.trim()] ?? Sparkles;
  return <Icon className={className} strokeWidth={strokeWidth} />;
}
