import { useState, type FormEvent } from "react";
import { LogOut, Save, Sparkles } from "lucide-react";
import { DISCLAIMER_TEXT, ZODIAC_MAP } from "../constants/zodiac";
import type { UserProfile } from "../types/fortune";
import type { RegisterProfilePayload } from "../services/userService";

interface ProfileViewProps {
  profile: UserProfile;
  isPreviewMode: boolean;
  onUpdateProfile: (payload: RegisterProfilePayload) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function ProfileView({
  profile,
  isPreviewMode,
  onUpdateProfile,
  onSignOut,
}: ProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [birthday, setBirthday] = useState(profile.birthday);
  const [birthTime, setBirthTime] = useState(profile.birth_time ?? "");
  const [birthPlace, setBirthPlace] = useState(profile.birth_place ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const zodiac = ZODIAC_MAP[profile.zodiac_sign];

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      await onUpdateProfile({
        name: name.trim(),
        birthday,
        birth_time: birthTime.trim() || null,
        birth_place: birthPlace.trim() || null,
      });
      setMessage("档案已更新，星座由后端重新校验完成。");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "保存失败，请稍后重试。");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7CEB5]/70 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-200/85 to-orange-200/85 border border-amber-400/40 flex items-center justify-center text-3xl text-[#A84E21]">
              {zodiac.symbol}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif-sc text-xl font-bold text-[#3A2318]">
                  {profile.name}
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-[#924E23] border border-amber-300/70">
                  {zodiac.zhName}
                </span>
              </div>
              <p className="text-xs text-[#8A6D5D] mt-1">{profile.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="px-4 py-2 rounded-xl bg-white/70 border border-[#E4C9AE] text-xs text-[#7A5B49] hover:text-rose-700 hover:border-rose-300 transition flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {isPreviewMode ? "退出预览" : "退出登录"}
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#7E604F] mb-1.5">姓名 / 昵称</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={40}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-[#E4C9AE] text-sm text-[#3A2318] focus:outline-none focus:border-[#CC6A36]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#7E604F] mb-1.5">出生日期（后端推断星座）</label>
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-[#E4C9AE] text-sm text-[#3A2318] focus:outline-none focus:border-[#CC6A36]"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFF4E4]/85 border border-[#ECCBA8] p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#A85324]">
              <Sparkles className="w-3.5 h-3.5" />
              进阶命理预留字段（后续接入紫微斗数 / 八字排盘）
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs text-[#7E604F] mb-1">出生时间 (birth_time)</label>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/85 border border-[#E4C9AE] text-sm text-[#3A2318] focus:outline-none focus:border-[#CC6A36]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#7E604F] mb-1">出生地点 (birth_place)</label>
                <input
                  type="text"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  placeholder="例如：北京市 / 台北市"
                  maxLength={80}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/85 border border-[#E4C9AE] text-sm text-[#3A2318] placeholder:text-[#B59886] focus:outline-none focus:border-[#CC6A36]"
                />
              </div>
            </div>
          </div>

          {message && (
            <div className="rounded-xl bg-amber-100/90 border border-amber-300 px-4 py-2.5 text-xs text-amber-900">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D6783A] via-[#CC6038] to-[#BE4B37] text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-orange-900/15 hover:brightness-105 transition disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "保存中..." : "保存档案"}
          </button>
        </form>
      </div>

      <footer className="text-center text-xs text-[#9A7D6B] pt-2">
        {DISCLAIMER_TEXT}
      </footer>
    </div>
  );
}
