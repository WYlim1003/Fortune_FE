import { useState } from "react";
import { Sparkles, RotateCcw } from "lucide-react";
import { FORTUNE_LEVEL_MAP, getTodayDateUTC8 } from "../constants/zodiac";
import type { DrawDailyFortuneResponse, FortuneDrawRecord } from "../types/fortune";

interface FortuneDrawViewProps {
  todayDraw: FortuneDrawRecord | null;
  onDraw: () => Promise<DrawDailyFortuneResponse>;
}

export function FortuneDrawView({ todayDraw, onDraw }: FortuneDrawViewProps) {
  const [shaking, setShaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pityBanner, setPityBanner] = useState(false);

  const handleDraw = async () => {
    if (shaking || todayDraw) return;
    setError(null);
    setShaking(true);

    try {
      const [result] = await Promise.all([
        onDraw(),
        new Promise((resolve) => setTimeout(resolve, 1150)),
      ]);
      if (result.pity_triggered) {
        setPityBanner(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "求签失败，请稍后重试。");
    } finally {
      setShaking(false);
    }
  };

  const lot = todayDraw?.lot;
  const levelMeta = todayDraw ? FORTUNE_LEVEL_MAP[todayDraw.level] : null;

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-10 text-center relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-40 bg-amber-300/20 blur-3xl pointer-events-none" />

      <div className="max-w-lg mx-auto space-y-6 relative">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-[0.26em] text-[#B86A35]">
            DAILY ORACLE · {getTodayDateUTC8()}
          </p>
          <h2 className="font-serif-sc text-2xl sm:text-3xl font-bold text-[#3A2318]">
            每日一签 · 心诚则灵
          </h2>
          <p className="text-xs text-[#8A6D5D]">
            每人每日限抽一签，由后端完成加权随机、近期去重与暖心保底
          </p>
        </div>

        {!todayDraw ? (
          <div className="py-6 flex flex-col items-center space-y-7">
            {/* Interactive Fortune Cylinder */}
            <button
              type="button"
              onClick={handleDraw}
              disabled={shaking}
              aria-label="摇动签筒抽取今日灵签"
              className={`group relative w-40 h-56 flex flex-col items-center justify-end cursor-pointer focus:outline-none ${
                shaking ? "animate-shake-cylinder" : "hover:-translate-y-1 transition-transform"
              }`}
            >
              {/* Bamboo sticks peeking out */}
              <div className="flex items-end gap-1.5 mb-[-10px] z-0">
                <div className="w-2.5 h-16 rounded-t-sm bg-gradient-to-t from-amber-700 to-amber-300 -rotate-12 border-t-4 border-[#B83B32]" />
                <div className="w-2.5 h-20 rounded-t-sm bg-gradient-to-t from-amber-700 to-amber-200 -rotate-3 border-t-4 border-[#B83B32]" />
                <div className="w-2.5 h-22 rounded-t-sm bg-gradient-to-t from-amber-700 to-amber-300 rotate-2 border-t-4 border-[#B83B32]" />
                <div className="w-2.5 h-18 rounded-t-sm bg-gradient-to-t from-amber-700 to-amber-200 rotate-10 border-t-4 border-[#B83B32]" />
              </div>

              {/* Cylinder body */}
              <div className="relative z-10 w-32 h-40 rounded-b-3xl rounded-t-xl bg-gradient-to-b from-[#B93A32] via-[#962B24] to-[#6B1A16] border-2 border-[#E6BE7A] shadow-xl shadow-orange-950/25 flex flex-col items-center justify-center">
                <div className="w-full h-2.5 bg-amber-200/35 absolute top-3" />
                <div className="w-12 h-20 rounded-lg border border-amber-200/70 bg-amber-100/15 flex items-center justify-center">
                  <span className="font-serif-sc text-2xl font-bold text-amber-100">
                    灵签
                  </span>
                </div>
                <div className="w-full h-2.5 bg-amber-200/35 absolute bottom-3" />
              </div>
            </button>

            {error && (
              <div className="rounded-xl bg-rose-100/90 border border-rose-300 px-4 py-2.5 text-xs text-rose-800">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleDraw}
              disabled={shaking}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#D6783A] via-[#CC6038] to-[#BE4B37] text-white font-semibold text-sm shadow-lg shadow-orange-900/20 hover:brightness-105 active:scale-[0.98] transition disabled:opacity-70 flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {shaking ? "正在摇签祈愿..." : "点击摇签 · 抽取今日灵签"}
            </button>
          </div>
        ) : (
          <div className="animate-reveal-slip space-y-5 pt-2">
            {pityBanner && (
              <div className="rounded-2xl bg-amber-100/90 border border-amber-300 px-4 py-2 text-xs text-amber-900">
                ✨ 否极泰来 · 已为你触发暖心转运保底机制
              </div>
            )}

            {/* Revealed Warm Rice-Paper Fortune Slip */}
            <div className="rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FCF0DF] border-2 border-[#E4BF8A] p-6 sm:p-8 shadow-xl shadow-amber-900/10 space-y-5 text-left">
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold bg-gradient-to-r shadow-sm ${
                    levelMeta?.sealBg ?? ""
                  }`}
                >
                  {levelMeta?.label ?? todayDraw.level}
                </span>
                <span className="text-xs text-[#916D58]">{levelMeta?.tagline}</span>
              </div>

              <div>
                <h3 className="font-serif-sc text-2xl font-bold text-[#3A2318]">
                  {lot?.title ?? "今日灵签"}
                </h3>
              </div>

              {lot?.poem && (
                <div className="rounded-2xl bg-[#FFF6E8] border border-[#ECCEA6] p-5">
                  <div className="text-[11px] uppercase tracking-widest text-[#B86A35] mb-2">
                    签诗
                  </div>
                  <p className="font-serif-sc text-base sm:text-lg text-[#4B2C1B] leading-loose tracking-wide">
                    {lot.poem}
                  </p>
                </div>
              )}

              {lot?.interpretation && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#6E4934]">解签指引</div>
                  <p className="text-sm text-[#5C4133] leading-relaxed">
                    {lot.interpretation}
                  </p>
                </div>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-[#8A6D5D]">
              <RotateCcw className="w-3.5 h-3.5" />
              今日已求签（{todayDraw.draw_date}），明日 00:00 后可再次抽取
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
