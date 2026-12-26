import { getTodayDateUTC8, ZODIAC_MAP } from "../constants/zodiac";
import type {
  DailyHoroscope,
  DrawDailyFortuneResponse,
  FortuneDrawRecord,
  FortuneLot,
  UserProfile,
  ZodiacSign,
} from "../types/fortune";
import type { RegisterProfilePayload } from "./userService";

/**
 * UI-only preview adapter used ONLY when Firebase `.env` is not yet configured.
 * In real Firebase / Emulator mode, all writes & draw logic execute strictly in Fortune_BE Cloud Functions.
 */
const PREVIEW_PROFILE_KEY = "fortune_ui_preview_profile";
const PREVIEW_DRAWS_KEY = "fortune_ui_preview_draws";

const SAMPLE_LOTS: FortuneLot[] = [
  {
    lot_id: "lot_exc_01",
    level: "EXCELLENT",
    title: "旭日东升 · 万象更新",
    poem: "云开雾散见青天，万里长风送锦帆。莫道前程犹未卜，今朝喜气满人间。",
    interpretation: "今日运势极佳，积蓄已久的努力迎来开花结果的契机。适合推进重要计划、主动表达想法，贵人运旺盛。",
  },
  {
    lot_id: "lot_good_02",
    level: "GOOD",
    title: "柳暗花明 · 峰回路转",
    poem: "山重水复疑无路，转角忽逢满院春。换个视角看世事，自有新机待有心。",
    interpretation: "原本棘手的小事会出现转机，多听取身边朋友或同事的建议，会获得意外启发。",
  },
  {
    lot_id: "lot_neu_01",
    level: "NEUTRAL",
    title: "静水深流 · 守常待时",
    poem: "云淡风轻日色平，不须急躁觅功名。安心做好眼前事，静待花开自有声。",
    interpretation: "平淡安稳的一天，没有大起大落。适合专注日常任务、整理思绪，蓄力迎接下一阶段。",
  },
];

function previewZodiacFromBirthday(birthday: string): ZodiacSign {
  const [, mStr, dStr] = birthday.split("-");
  const m = Number(mStr);
  const d = Number(dStr);
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return "capricorn";
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return "aquarius";
  if ((m === 2 && d >= 19) || (m === 3 && d <= 20)) return "pisces";
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return "aries";
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return "taurus";
  if ((m === 5 && d >= 21) || (m === 6 && d <= 21)) return "gemini";
  if ((m === 6 && d >= 22) || (m === 7 && d <= 22)) return "cancer";
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return "leo";
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return "virgo";
  if ((m === 9 && d >= 23) || (m === 10 && d <= 23)) return "libra";
  if ((m === 10 && d >= 24) || (m === 11 && d <= 22)) return "scorpio";
  return "sagittarius";
}

export function getPreviewProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(PREVIEW_PROFILE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function savePreviewProfile(payload: RegisterProfilePayload): UserProfile {
  const profile: UserProfile = {
    uid: "preview_user_001",
    email: "preview.demo@gmail.com",
    name: payload.name.trim(),
    birthday: payload.birthday,
    zodiac_sign: previewZodiacFromBirthday(payload.birthday),
    birth_time: payload.birth_time?.trim() || null,
    birth_place: payload.birth_place?.trim() || null,
    created_at: new Date().toISOString(),
  };
  localStorage.setItem(PREVIEW_PROFILE_KEY, JSON.stringify(profile));
  return profile;
}

export function getPreviewHoroscope(zodiacSign: ZodiacSign): DailyHoroscope {
  const meta = ZODIAC_MAP[zodiacSign];
  const seed = zodiacSign.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const colors = ["琥珀金", "雾霾蓝", "翡翠绿", "暖陶红", "月光银", "薰衣草紫"];
  return {
    date: getTodayDateUTC8(),
    zodiac_sign: zodiacSign,
    overall_score: 76 + (seed % 20),
    love_score: 72 + ((seed * 3) % 24),
    career_score: 74 + ((seed * 5) % 22),
    wealth_score: 70 + ((seed * 7) % 25),
    lucky_color: colors[seed % colors.length],
    lucky_number: (seed % 28) + 1,
    summary: `${meta.zhName}今日星象柔和明亮，直觉与行动力形成良好共振。适合专注推进一件你期待已久的小目标，并在傍晚给自己留出片刻放空与沉淀的时间。`,
    dos: ["整理桌面与计划", "主动联系老友", "早睡半小时"],
    donts: ["情绪化消费", "过度纠结细节", "深夜刷手机"],
  };
}

export function getPreviewHistory(): FortuneDrawRecord[] {
  try {
    const raw = localStorage.getItem(PREVIEW_DRAWS_KEY);
    if (raw) return JSON.parse(raw) as FortuneDrawRecord[];
  } catch {
    // ignore
  }
  return [
    {
      id: "preview_user_001_yesterday",
      user_id: "preview_user_001",
      lot_id: SAMPLE_LOTS[1].lot_id,
      level: SAMPLE_LOTS[1].level,
      draw_date: "昨日示例",
      lot: SAMPLE_LOTS[1],
    },
    {
      id: "preview_user_001_prev2",
      user_id: "preview_user_001",
      lot_id: SAMPLE_LOTS[2].lot_id,
      level: SAMPLE_LOTS[2].level,
      draw_date: "前日示例",
      lot: SAMPLE_LOTS[2],
    },
  ];
}

export function drawPreviewFortune(): DrawDailyFortuneResponse {
  const today = getTodayDateUTC8();
  const history = getPreviewHistory();
  const existing = history.find((item) => item.draw_date === today);
  if (existing && existing.lot) {
    return {
      already_drawn: true,
      pity_triggered: false,
      draw: existing,
      lot: existing.lot,
    };
  }

  const lot = SAMPLE_LOTS[0];
  const record: FortuneDrawRecord = {
    id: `preview_user_001_${today}`,
    user_id: "preview_user_001",
    lot_id: lot.lot_id,
    level: lot.level,
    draw_date: today,
    created_at: new Date().toISOString(),
    lot,
  };
  localStorage.setItem(PREVIEW_DRAWS_KEY, JSON.stringify([record, ...history]));
  return {
    already_drawn: false,
    pity_triggered: false,
    draw: record,
    lot,
  };
}
