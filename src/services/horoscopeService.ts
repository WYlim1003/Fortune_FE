import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import { getTodayDateUTC8 } from "../constants/zodiac";
import type { DailyHoroscope, ZodiacSign } from "../types/fortune";

const CACHE_PREFIX = "fortune_horoscope_v1_";

/**
 * Reads today's public cached horoscope directly from Firestore (`daily_horoscopes/{date}_{zodiac_sign}`),
 * avoiding unnecessary Cloud Function invocations (Architecture Vulnerability #3 mitigation).
 */
export async function fetchDailyHoroscope(
  zodiacSign: ZodiacSign,
  date: string = getTodayDateUTC8()
): Promise<DailyHoroscope | null> {
  const cacheKey = `${CACHE_PREFIX}${date}_${zodiacSign}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      return JSON.parse(cached) as DailyHoroscope;
    }
  } catch {
    // Ignore storage errors
  }

  if (!db) return null;

  const docId = `${date}_${zodiacSign}`;
  const snap = await getDoc(doc(db, "daily_horoscopes", docId));
  if (!snap.exists()) return null;

  const data = snap.data();
  const horoscope: DailyHoroscope = {
    date: String(data.date ?? date),
    zodiac_sign: (data.zodiac_sign ?? zodiacSign) as ZodiacSign,
    overall_score: Number(data.overall_score ?? 80),
    love_score: Number(data.love_score ?? 80),
    career_score: Number(data.career_score ?? 80),
    wealth_score: Number(data.wealth_score ?? 80),
    lucky_color: String(data.lucky_color ?? "星夜蓝"),
    lucky_number: Number(data.lucky_number ?? 7),
    summary: String(data.summary ?? ""),
    dos: Array.isArray(data.dos) ? data.dos.map(String) : [],
    donts: Array.isArray(data.donts) ? data.donts.map(String) : [],
  };

  try {
    localStorage.setItem(cacheKey, JSON.stringify(horoscope));
  } catch {
    // Ignore quota errors
  }

  return horoscope;
}
