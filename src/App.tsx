import { useCallback, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { AuthScreen } from "./components/AuthScreen";
import { OnboardingModal } from "./components/OnboardingModal";
import { Navbar, type AppTab } from "./components/Navbar";
import { HoroscopeView } from "./components/HoroscopeView";
import { FortuneDrawView } from "./components/FortuneDrawView";
import { HistoryView } from "./components/HistoryView";
import { ProfileView } from "./components/ProfileView";
import { logout, signInWithGoogle, subscribeAuthState } from "./services/authService";
import { fetchUserProfile, registerUserProfile, type RegisterProfilePayload } from "./services/userService";
import { fetchDailyHoroscope } from "./services/horoscopeService";
import { drawDailyFortune, fetchDrawHistory, fetchTodayDraw } from "./services/fortuneService";
import {
  drawPreviewFortune,
  getPreviewHistory,
  getPreviewHoroscope,
  getPreviewProfile,
  savePreviewProfile,
} from "./services/previewService";
import { DISCLAIMER_TEXT } from "./constants/zodiac";
import type {
  DailyHoroscope,
  DrawDailyFortuneResponse,
  FortuneDrawRecord,
  UserProfile,
  ZodiacSign,
} from "./types/fortune";

export function App() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>("horoscope");
  const [todayDraw, setTodayDraw] = useState<FortuneDrawRecord | null>(null);
  const [history, setHistory] = useState<FortuneDrawRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeAuthState((user) => {
      setAuthUser(user);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Load profile + draws when Firebase user logs in
  useEffect(() => {
    if (isPreviewMode) {
      const p = getPreviewProfile();
      setProfile(p);
      const hist = getPreviewHistory();
      setHistory(hist);
      setTodayDraw(hist.find((d) => d.draw_date === new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10)) ?? null);
      return;
    }

    if (!authUser) {
      setProfile(null);
      setTodayDraw(null);
      setHistory([]);
      return;
    }

    let active = true;
    setProfileLoading(true);
    fetchUserProfile(authUser.uid)
      .then((p) => {
        if (active) setProfile(p);
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    setHistoryLoading(true);
    Promise.all([fetchTodayDraw(authUser.uid), fetchDrawHistory(authUser.uid)])
      .then(([today, hist]) => {
        if (!active) return;
        setTodayDraw(today);
        setHistory(hist);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authUser, isPreviewMode]);

  const handleRegisterOrUpdateProfile = async (payload: RegisterProfilePayload) => {
    if (isPreviewMode) {
      const saved = savePreviewProfile(payload);
      setProfile(saved);
      return;
    }
    const saved = await registerUserProfile(payload);
    setProfile(saved);
  };

  const handleLoadHoroscope = useCallback(
    async (sign: ZodiacSign): Promise<DailyHoroscope | null> => {
      if (isPreviewMode) {
        return getPreviewHoroscope(sign);
      }
      return fetchDailyHoroscope(sign);
    },
    [isPreviewMode]
  );

  const handleDrawFortune = async (): Promise<DrawDailyFortuneResponse> => {
    if (isPreviewMode) {
      const res = drawPreviewFortune();
      const record: FortuneDrawRecord = { ...res.draw, lot: res.lot };
      setTodayDraw(record);
      setHistory(getPreviewHistory());
      return res;
    }

    const res = await drawDailyFortune();
    const record: FortuneDrawRecord = { ...res.draw, lot: res.lot };
    setTodayDraw(record);
    setHistory((prev) => {
      const exists = prev.some((item) => item.id === record.id);
      return exists ? prev : [record, ...prev];
    });
    return res;
  };

  const handleSignOut = async () => {
    if (isPreviewMode) {
      setIsPreviewMode(false);
      setProfile(null);
      return;
    }
    await logout();
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-[#8A6D5D]">
        正在连接星象空间...
      </div>
    );
  }

  if (!authUser && !isPreviewMode) {
    return (
      <AuthScreen
        onGoogleSignIn={async () => {
          await signInWithGoogle();
        }}
        onEnterPreview={() => setIsPreviewMode(true)}
      />
    );
  }

  if (!profile) {
    return (
      <OnboardingModal
        email={authUser?.email ?? "preview.demo@gmail.com"}
        onSubmit={handleRegisterOrUpdateProfile}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 sm:pb-10">
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        userName={profile.name}
        isPreviewMode={isPreviewMode}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-6 sm:pt-8">
        {activeTab === "horoscope" && (
          <HoroscopeView
            userZodiac={profile.zodiac_sign}
            loadHoroscope={handleLoadHoroscope}
          />
        )}

        {activeTab === "draw" && (
          <FortuneDrawView todayDraw={todayDraw} onDraw={handleDrawFortune} />
        )}

        {activeTab === "history" && (
          <HistoryView records={history} loading={historyLoading} />
        )}

        {activeTab === "profile" && (
          <ProfileView
            profile={profile}
            isPreviewMode={isPreviewMode}
            onUpdateProfile={handleRegisterOrUpdateProfile}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {activeTab !== "profile" && (
        <footer className="mt-10 text-center text-[11px] text-[#9A7D6B] px-4">
          {DISCLAIMER_TEXT}
        </footer>
      )}
    </div>
  );
}

export default App;
