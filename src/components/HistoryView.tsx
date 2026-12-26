import { useState } from "react";
import { ScrollText } from "lucide-react";
import { FORTUNE_LEVEL_MAP } from "../constants/zodiac";
import type { FortuneDrawRecord, FortuneLevel } from "../types/fortune";

interface HistoryViewProps {
  records: FortuneDrawRecord[];
  loading: boolean;
}

const FILTERS: Array<{ key: "ALL" | FortuneLevel; label: string }> = [
  { key: "ALL", label: "全部" },
  { key: "EXCELLENT", label: "上上签" },
  { key: "GOOD", label: "上签" },
  { key: "NEUTRAL", label: "平签" },
  { key: "CAUTION", label: "下签" },
  { key: "CHALLENGE", label: "下下签" },
];

export function HistoryView({ records, loading }: HistoryViewProps) {
  const [filter, setFilter] = useState<"ALL" | FortuneLevel>("ALL");

  const filtered =
    filter === "ALL" ? records : records.filter((item) => item.level === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-sc text-xl font-bold text-[#3A2318]">抽签记录</h2>
          <p className="text-xs text-[#8A6D5D] mt-0.5">
            仅展示你本人的历史灵签（直连 Firestore 只读权限）
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-xl text-xs border transition cursor-pointer ${
                filter === f.key
                  ? "bg-gradient-to-r from-[#D97736] to-[#C85A38] border-transparent text-white"
                  : "bg-white/65 border-[#E6CEB6] text-[#7A5B49] hover:text-[#3A2318]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-[#8A6D5D] animate-pulse">
          正在加载历史记录...
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-2">
          <ScrollText className="w-8 h-8 text-[#B59886] mx-auto" />
          <div className="text-sm text-[#5C3F30]">暂无符合条件的抽签记录</div>
          <p className="text-xs text-[#9A7D6B]">前往「每日抽签」抽取你的第一支灵签吧</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const meta = FORTUNE_LEVEL_MAP[item.level];
            return (
              <div
                key={item.id}
                className="glass-panel rounded-2xl p-5 space-y-2.5 transition hover:border-[#D99B62]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="font-serif-sc text-base font-semibold text-[#3A2318]">
                      {item.lot?.title ?? item.lot_id}
                    </span>
                  </div>
                  <span className="text-xs text-[#9A7D6B]">{item.draw_date}</span>
                </div>

                {item.lot?.poem && (
                  <p className="font-serif-sc text-sm text-[#6E452A] leading-relaxed">
                    “{item.lot.poem}”
                  </p>
                )}

                {item.lot?.interpretation && (
                  <p className="text-xs text-[#7E604F] leading-relaxed">
                    {item.lot.interpretation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
