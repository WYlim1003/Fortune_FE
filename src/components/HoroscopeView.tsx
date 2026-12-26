import { useEffect, useState } from "react";
import { CheckCircle2, Heart, Briefcase, Coins, Sparkles, XCircle } from "lucide-react";
import { getTodayDateUTC8, ZODIAC_LIST, ZODIAC_MAP } from "../constants/zodiac";
import type { DailyHoroscope, ZodiacSign } from "../types/fortune";

interface HoroscopeViewProps {
  userZodiac: ZodiacSign;
  loadHoroscope: (sign: ZodiacSign) => Promise<DailyHoroscope | null>;
}

function ScoreBar({
  label,
  score,
  colorClass,
  icon,
}: {
  label: string;
  score: number;
  colorClass: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white/65 border border-[#E7CEB5]/70 p-4 space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-[#6A4D3E]">
          {icon}
          {label}
        </span>
        <span className="font-semibold text-[#3A2318]">{score} 分</span>
      </div>
      <div className="h-2 rounded-full bg-[#EFE0CE] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${colorClass}`}
          style={{ width: `${Math.max(5, Math.min(100, score))}%` }}
        />
      </div>
    </div>
  );
}

export function HoroscopeView({ userZodiac, loadHoroscope }: HoroscopeViewProps) {
  const [selectedSign, setSelectedSign] = useState<ZodiacSign>(userZodiac);
  const [horoscope, setHoroscope] = useState<DailyHoroscope | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSign(userZodiac);
  }, [userZodiac]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    loadHoroscope(selectedSign)
      .then((data) => {
        if (active) setHoroscope(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "运势读取失败");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSign, loadHoroscope]);

  const meta = ZODIAC_MAP[selectedSign];
  const today = getTodayDateUTC8();

  return (
    <div className="space-y-6">
      {/* Zodiac Selector Ribbon */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {ZODIAC_LIST.map((z) => {
          const isSelected = z.id === selectedSign;
          const isMine = z.id === userZodiac;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => setSelectedSign(z.id)}
              className={`shrink-0 px-3.5 py-2 rounded-2xl text-xs font-medium border transition flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? "bg-gradient-to-r from-[#D97736] to-[#C85A38] border-transparent text-white shadow-sm shadow-orange-900/15"
                  : "bg-white/65 border-[#E6CEB6]/80 text-[#7A5B49] hover:text-[#3A2318] hover:bg-white/90"
              }`}
            >
              <span>{z.symbol}</span>
              <span>{z.zhName}</span>
              {isMine && (
                <span
                  className={`ml-0.5 text-[10px] px-1.5 py-0.5 rounded-full ${
                    isSelected
                      ? "bg-white/25 text-white"
                      : "bg-amber-200/70 text-[#8F471C]"
                  }`}
                >
                  我的
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Horoscope Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7CEB5]/70 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-200/85 to-orange-200/85 border border-amber-400/40 flex items-center justify-center text-3xl text-[#A84E21]">
              {meta.symbol}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif-sc text-2xl font-bold text-[#3A2318]">
                  {meta.zhName}
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100/90 text-[#924E23] border border-amber-300/60">
                  {meta.element}
                </span>
              </div>
              <p className="text-xs text-[#8A6D5D] mt-1">
                {meta.dateRange} · 今日日期 {horoscope?.date ?? today}
              </p>
            </div>
          </div>

          {horoscope && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-[11px] text-[#8A6D5D]">综合运势指数</div>
                <div className="font-serif-sc text-3xl font-bold text-[#C85E2B] leading-none mt-1">
                  {horoscope.overall_score}
                  <span className="text-xs font-normal text-[#9A7D6B] ml-1">/ 100</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#8A6D5D] animate-pulse">
            正在读取今日星象缓存...
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-rose-100/80 border border-rose-300 p-5 text-sm text-rose-800">
            {error}
          </div>
        ) : !horoscope ? (
          <div className="rounded-2xl bg-white/60 border border-[#E7CEB5] p-8 text-center space-y-2">
            <Sparkles className="w-7 h-7 text-[#C86E32] mx-auto" />
            <div className="text-sm text-[#3A2318] font-medium">今日运势尚未生成</div>
            <p className="text-xs text-[#8A6D5D]">
              后端定时任务 <code className="text-[#B44C26]">generateDailyHoroscopes</code> 将在每日 00:05 (UTC+8) 自动写入 Firestore。
            </p>
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="rounded-2xl bg-gradient-to-br from-[#FFF4E2] to-[#FCE9D8] border border-[#ECCBA8] p-5">
              <div className="text-xs font-semibold text-[#B45926] mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                今日星语
              </div>
              <p className="text-sm sm:text-base text-[#4A3022] leading-relaxed">
                {horoscope.summary}
              </p>
            </div>

            {/* Sub-scores */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <ScoreBar
                label="爱情运势"
                score={horoscope.love_score}
                colorClass="bg-gradient-to-r from-[#E47872] to-[#F2A08D]"
                icon={<Heart className="w-3.5 h-3.5 text-[#D15B5B]" />}
              />
              <ScoreBar
                label="事业学业"
                score={horoscope.career_score}
                colorClass="bg-gradient-to-r from-[#D98842] to-[#EBB267]"
                icon={<Briefcase className="w-3.5 h-3.5 text-[#C6712C]" />}
              />
              <ScoreBar
                label="财富运势"
                score={horoscope.wealth_score}
                colorClass="bg-gradient-to-r from-[#C99B3B] to-[#E6C068]"
                icon={<Coins className="w-3.5 h-3.5 text-[#B48526]" />}
              />
            </div>

            {/* Lucky badges */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl bg-white/65 border border-[#E7CEB5]/70 px-4 py-3.5 flex items-center justify-between">
                <span className="text-xs text-[#8A6D5D]">幸运颜色</span>
                <span className="text-sm font-semibold text-[#B85627]">{horoscope.lucky_color}</span>
              </div>
              <div className="rounded-2xl bg-white/65 border border-[#E7CEB5]/70 px-4 py-3.5 flex items-center justify-between">
                <span className="text-xs text-[#8A6D5D]">幸运数字</span>
                <span className="text-sm font-semibold text-[#B85627]">{horoscope.lucky_number}</span>
              </div>
            </div>

            {/* Dos & Donts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/90 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  今日宜
                </div>
                <div className="flex flex-wrap gap-2">
                  {horoscope.dos.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-3 py-1.5 rounded-xl bg-white/85 text-emerald-900 border border-emerald-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-rose-50/80 border border-rose-200/90 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-rose-800 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-rose-500" />
                  今日忌
                </div>
                <div className="flex flex-wrap gap-2">
                  {horoscope.donts.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-3 py-1.5 rounded-xl bg-white/85 text-rose-900 border border-rose-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
