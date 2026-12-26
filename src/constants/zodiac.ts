import type { FortuneLevel, ZodiacSign } from "../types/fortune";

export interface ZodiacDisplayMeta {
  id: ZodiacSign;
  zhName: string;
  enName: string;
  symbol: string;
  dateRange: string;
  element: "火象" | "土象" | "风象" | "水象";
}

export const ZODIAC_LIST: readonly ZodiacDisplayMeta[] = [
  { id: "aries", zhName: "白羊座", enName: "Aries", symbol: "♈", dateRange: "3.21 – 4.19", element: "火象" },
  { id: "taurus", zhName: "金牛座", enName: "Taurus", symbol: "♉", dateRange: "4.20 – 5.20", element: "土象" },
  { id: "gemini", zhName: "双子座", enName: "Gemini", symbol: "♊", dateRange: "5.21 – 6.21", element: "风象" },
  { id: "cancer", zhName: "巨蟹座", enName: "Cancer", symbol: "♋", dateRange: "6.22 – 7.22", element: "水象" },
  { id: "leo", zhName: "狮子座", enName: "Leo", symbol: "♌", dateRange: "7.23 – 8.22", element: "火象" },
  { id: "virgo", zhName: "处女座", enName: "Virgo", symbol: "♍", dateRange: "8.23 – 9.22", element: "土象" },
  { id: "libra", zhName: "天秤座", enName: "Libra", symbol: "♎", dateRange: "9.23 – 10.23", element: "风象" },
  { id: "scorpio", zhName: "天蝎座", enName: "Scorpio", symbol: "♏", dateRange: "10.24 – 11.22", element: "水象" },
  { id: "sagittarius", zhName: "射手座", enName: "Sagittarius", symbol: "♐", dateRange: "11.23 – 12.21", element: "火象" },
  { id: "capricorn", zhName: "摩羯座", enName: "Capricorn", symbol: "♑", dateRange: "12.22 – 1.19", element: "土象" },
  { id: "aquarius", zhName: "水瓶座", enName: "Aquarius", symbol: "♒", dateRange: "1.20 – 2.18", element: "风象" },
  { id: "pisces", zhName: "双鱼座", enName: "Pisces", symbol: "♓", dateRange: "2.19 – 3.20", element: "水象" },
] as const;

export const ZODIAC_MAP: Record<ZodiacSign, ZodiacDisplayMeta> = Object.fromEntries(
  ZODIAC_LIST.map((z) => [z.id, z])
) as Record<ZodiacSign, ZodiacDisplayMeta>;

export interface FortuneLevelMeta {
  level: FortuneLevel;
  label: string;
  badgeClass: string;
  sealBg: string;
  accentText: string;
  tagline: string;
}

export const FORTUNE_LEVEL_MAP: Record<FortuneLevel, FortuneLevelMeta> = {
  EXCELLENT: {
    level: "EXCELLENT",
    label: "上上签",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300/80",
    sealBg: "from-[#D97724] via-[#E59A3C] to-[#C8641C] text-white",
    accentText: "text-amber-700",
    tagline: "鸿运当头 · 万事皆宜",
  },
  GOOD: {
    level: "GOOD",
    label: "上签",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-300/80",
    sealBg: "from-[#C84B3E] via-[#D9604F] to-[#B53D32] text-white",
    accentText: "text-rose-700",
    tagline: "吉星照拂 · 顺势而行",
  },
  NEUTRAL: {
    level: "NEUTRAL",
    label: "平签",
    badgeClass: "bg-emerald-100/80 text-emerald-800 border-emerald-300/70",
    sealBg: "from-[#4E8C75] via-[#5EA188] to-[#3E7863] text-white",
    accentText: "text-emerald-700",
    tagline: "静水深流 · 守常安泰",
  },
  CAUTION: {
    level: "CAUTION",
    label: "下签",
    badgeClass: "bg-orange-100/90 text-orange-800 border-orange-300/80",
    sealBg: "from-[#9A6B4C] via-[#AD7C5B] to-[#84593D] text-white",
    accentText: "text-orange-800",
    tagline: "谨言慎行 · 缓步避锋",
  },
  CHALLENGE: {
    level: "CHALLENGE",
    label: "下下签",
    badgeClass: "bg-stone-200/80 text-stone-700 border-stone-300",
    sealBg: "from-[#7C6E65] via-[#8F8076] to-[#685B53] text-white",
    accentText: "text-stone-700",
    tagline: "静守待晴 · 蓄力转运",
  },
};

export const DISCLAIMER_TEXT = "仅供娱乐参考，请勿作为医疗、法律或财务决策依据";

export function getTodayDateUTC8(): string {
  const now = new Date();
  const utc8 = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const y = utc8.getUTCFullYear();
  const m = String(utc8.getUTCMonth() + 1).padStart(2, "0");
  const d = String(utc8.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
