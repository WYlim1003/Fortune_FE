export type ZodiacSign =
  | "capricorn"
  | "aquarius"
  | "pisces"
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius";

export type FortuneLevel =
  | "EXCELLENT"
  | "GOOD"
  | "NEUTRAL"
  | "CAUTION"
  | "CHALLENGE";

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  birthday: string; // YYYY-MM-DD
  zodiac_sign: ZodiacSign;
  birth_time: string | null; // Reserved for 紫微斗数 / 八字排盘
  birth_place: string | null; // Reserved for 紫微斗数 / 八字排盘
  created_at?: string;
}

export interface DailyHoroscope {
  date: string;
  zodiac_sign: ZodiacSign;
  overall_score: number;
  love_score: number;
  career_score: number;
  wealth_score: number;
  lucky_color: string;
  lucky_number: number;
  summary: string;
  dos: string[];
  donts: string[];
}

export interface FortuneLot {
  lot_id: string;
  level: FortuneLevel;
  title: string;
  poem: string;
  interpretation: string;
}

export interface FortuneDrawRecord {
  id: string;
  user_id: string;
  lot_id: string;
  level: FortuneLevel;
  draw_date: string;
  created_at?: string;
  lot?: FortuneLot;
}

export interface DrawDailyFortuneResponse {
  already_drawn: boolean;
  pity_triggered: boolean;
  draw: FortuneDrawRecord;
  lot: FortuneLot;
}
