import { useState } from "react";
import { Sparkles, ShieldCheck, Compass, Eye } from "lucide-react";
import { DISCLAIMER_TEXT } from "../constants/zodiac";
import { isFirebaseConfigured } from "../services/firebase";

interface AuthScreenProps {
  onGoogleSignIn: () => Promise<void>;
  onEnterPreview: () => void;
}

export function AuthScreen({ onGoogleSignIn, onEnterPreview }: AuthScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-between px-4 py-10">
      <div className="w-full max-w-md flex-1 flex flex-col justify-center">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-amber-300/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-rose-300/25 blur-3xl pointer-events-none" />

          <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-200/80 to-orange-200/80 border border-amber-400/40 flex items-center justify-center shadow-md shadow-amber-900/10">
            <Sparkles className="w-8 h-8 text-[#B85627]" />
          </div>

          <p className="text-xs uppercase tracking-[0.28em] text-[#B86A35] mb-2">
            CELESTIAL FORTUNE
          </p>
          <h1 className="font-serif-sc text-3xl font-bold tracking-wide text-[#3A2318] mb-3">
            星签 · 每日运势
          </h1>
          <p className="text-sm text-[#6E5040] leading-relaxed mb-8">
            每日凌晨自动推演十二星座流日运势，搭配仪式感互动灵签。
            一签一念，为平凡日常点亮温暖微光。
          </p>

          <div className="grid grid-cols-2 gap-3 text-left mb-8">
            <div className="rounded-2xl bg-white/65 border border-[#E7CEB5]/70 p-3.5">
              <Compass className="w-4 h-4 text-[#C66B2B] mb-2" />
              <div className="text-xs font-medium text-[#3A2318]">AI 每日星座</div>
              <div className="text-[11px] text-[#8B6D5C] mt-0.5">00:05 定时更新</div>
            </div>
            <div className="rounded-2xl bg-white/65 border border-[#E7CEB5]/70 p-3.5">
              <ShieldCheck className="w-4 h-4 text-[#C24A3E] mb-2" />
              <div className="text-xs font-medium text-[#3A2318]">每日限抽一签</div>
              <div className="text-[11px] text-[#8B6D5C] mt-0.5">后端去重与暖心保底</div>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-rose-100/90 border border-rose-300 px-4 py-2.5 text-xs text-rose-800 text-left">
              {error}
            </div>
          )}

          {isFirebaseConfigured ? (
            <button
              type="button"
              onClick={handleSignIn}
              disabled={loading}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#D6783A] via-[#CC6038] to-[#BE4B37] text-white font-semibold text-sm shadow-lg shadow-orange-900/15 hover:brightness-105 active:scale-[0.99] transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "正在连接 Google 账号..." : "使用 Gmail 账号登录"}
            </button>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl bg-amber-100/70 border border-amber-300/70 p-3.5 text-left text-xs text-[#6B4423] leading-relaxed">
                当前尚未配置 <code className="text-[#B44C26] font-medium">.env</code> 中的 Firebase 密钥。
                你可以先进入本地 UI 预览模式体验完整界面，或在配置 <code className="text-[#B44C26] font-medium">Fortune_BE</code> 后使用 Gmail 登录。
              </div>
              <button
                type="button"
                onClick={onEnterPreview}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#D6783A] via-[#CC6038] to-[#BE4B37] text-white font-semibold text-sm shadow-lg shadow-orange-900/15 hover:brightness-105 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                进入本地 UI 预览模式
              </button>
            </div>
          )}
        </div>
      </div>

      <footer className="mt-8 text-center text-[11px] text-[#9A7D6B] max-w-md">
        {DISCLAIMER_TEXT}
      </footer>
    </div>
  );
}
