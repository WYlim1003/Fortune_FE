import { Compass, Sparkles, ScrollText, User } from "lucide-react";

export type AppTab = "horoscope" | "draw" | "history" | "profile";

interface NavbarProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  userName: string;
  isPreviewMode: boolean;
}

const TABS: Array<{ id: AppTab; label: string; icon: typeof Compass }> = [
  { id: "horoscope", label: "今日运势", icon: Compass },
  { id: "draw", label: "每日抽签", icon: Sparkles },
  { id: "history", label: "签文记录", icon: ScrollText },
  { id: "profile", label: "我的档案", icon: User },
];

export function Navbar({ activeTab, onChangeTab, userName, isPreviewMode }: NavbarProps) {
  return (
    <>
      {/* Top Desktop Header */}
      <header className="sticky top-0 z-30 border-b border-[#E5CBB1]/70 bg-[#FFF9F0]/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-200 to-orange-200 border border-amber-400/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#B85627]" />
            </div>
            <div>
              <div className="font-serif-sc text-base font-bold tracking-wide text-[#3A2318]">
                星签
              </div>
              {isPreviewMode && (
                <div className="text-[10px] text-[#B86A35] leading-none">
                  本地 UI 预览模式
                </div>
              )}
            </div>
          </div>

          <nav className="hidden sm:flex items-center gap-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? "bg-[#D97736]/15 text-[#9F471C] border border-[#D97736]/35"
                      : "text-[#7E604F] hover:text-[#3A2318] hover:bg-amber-900/[0.04] border border-transparent"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="text-xs text-[#8A6D5D] hidden md:block">
            你好，<span className="text-[#3A2318] font-medium">{userName}</span>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E5CBB1]/80 bg-[#FFF9F0]/95 backdrop-blur-xl">
        <div className="grid grid-cols-4 h-16">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] transition cursor-pointer ${
                  active ? "text-[#C4592C] font-medium" : "text-[#9A7D6B]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
