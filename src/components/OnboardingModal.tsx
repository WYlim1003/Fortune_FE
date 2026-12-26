import { useState, type FormEvent } from "react";
import { Calendar, ChevronDown, ChevronUp, Sparkles, User } from "lucide-react";
import type { RegisterProfilePayload } from "../services/userService";

interface OnboardingModalProps {
  email: string;
  initialValues?: {
    name?: string;
    birthday?: string;
    birth_time?: string | null;
    birth_place?: string | null;
  };
  onSubmit: (payload: RegisterProfilePayload) => Promise<void>;
  title?: string;
  submitLabel?: string;
}

export function OnboardingModal({
  email,
  initialValues,
  onSubmit,
  title = "开启你的星象档案",
  submitLabel = "保存并推断星座",
}: OnboardingModalProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [birthday, setBirthday] = useState(initialValues?.birthday ?? "1998-06-15");
  const [birthTime, setBirthTime] = useState(initialValues?.birth_time ?? "");
  const [birthPlace, setBirthPlace] = useState(initialValues?.birth_place ?? "");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("请填写你的姓名或昵称。");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
      setError("请选择正确的出生日期（YYYY-MM-DD）。");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        birthday,
        birth_time: birthTime.trim() || null,
        birth_place: birthPlace.trim() || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败，请稍后重试。");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="glass-panel w-full max-w-md rounded-3xl p-7 sm:p-9 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-200/80 to-orange-200/80 border border-amber-400/40 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-[#B85627]" />
          </div>
          <h2 className="font-serif-sc text-2xl font-bold text-[#3A2318]">{title}</h2>
          <p className="text-xs text-[#7E604F]">
            登录邮箱：<span className="text-[#4B2F20] font-medium">{email}</span>
            <br />
            后端将根据你的生日自动推断专属星座
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5C3F30] mb-1.5">
              姓名 / 昵称 <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#A4836F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：林星河"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/75 border border-[#E4C9AE] text-sm text-[#3A2318] placeholder:text-[#B59886] focus:outline-none focus:border-[#CC6A36]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C3F30] mb-1.5">
              出生日期（阳历）<span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#A4836F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/75 border border-[#E4C9AE] text-sm text-[#3A2318] focus:outline-none focus:border-[#CC6A36]"
              />
            </div>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="w-full flex items-center justify-between text-xs text-[#8A6A58] hover:text-[#B85627] transition py-1 cursor-pointer"
            >
              <span>选填：出生时间与地点（预留紫微斗数 / 八字排盘）</span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAdvanced && (
              <div className="mt-3 space-y-3 rounded-2xl bg-white/55 border border-[#E7CEB5]/80 p-4">
                <div>
                  <label className="block text-xs text-[#7E604F] mb-1">出生时间（选填）</label>
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-[#E4C9AE] text-sm text-[#3A2318] focus:outline-none focus:border-[#CC6A36]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#7E604F] mb-1">出生地点（选填）</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={birthPlace}
                    onChange={(e) => setBirthPlace(e.target.value)}
                    placeholder="例如：上海市"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-[#E4C9AE] text-sm text-[#3A2318] placeholder:text-[#B59886] focus:outline-none focus:border-[#CC6A36]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-100/90 border border-rose-300 px-4 py-2.5 text-xs text-rose-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#D6783A] via-[#CC6038] to-[#BE4B37] text-white font-semibold text-sm shadow-lg shadow-orange-900/15 hover:brightness-105 active:scale-[0.99] transition disabled:opacity-60 cursor-pointer"
        >
          {submitting ? "正在提交至后端推断..." : submitLabel}
        </button>
      </form>
    </div>
  );
}
