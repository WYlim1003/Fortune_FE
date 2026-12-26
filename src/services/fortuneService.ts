import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "./firebase";
import { getTodayDateUTC8 } from "../constants/zodiac";
import type {
  DrawDailyFortuneResponse,
  FortuneDrawRecord,
  FortuneLevel,
  FortuneLot,
} from "../types/fortune";

/**
 * Calls Backend Cloud Function `drawDailyFortune`.
 * All randomness, 7-day deduplication, 2-draw pity rule, and Firestore writes happen strictly on the backend.
 */
export async function drawDailyFortune(): Promise<DrawDailyFortuneResponse> {
  if (!functions) {
    throw new Error("Firebase Functions 未配置。");
  }
  const callable = httpsCallable<Record<string, never>, DrawDailyFortuneResponse>(
    functions,
    "drawDailyFortune"
  );
  const response = await callable({});
  return response.data;
}

/**
 * Reads a fortune lot's full text from the read-only `fortune_lots` collection.
 */
async function fetchLotById(lotId: string): Promise<FortuneLot | undefined> {
  if (!db) return undefined;
  const snap = await getDoc(doc(db, "fortune_lots", lotId));
  if (!snap.exists()) return undefined;
  const d = snap.data();
  return {
    lot_id: snap.id,
    level: d.level as FortuneLevel,
    title: String(d.title ?? ""),
    poem: String(d.poem ?? ""),
    interpretation: String(d.interpretation ?? ""),
  };
}

/**
 * Direct Firestore read of today's draw record (`fortune_draws/{uid}_{date}`) if already drawn.
 */
export async function fetchTodayDraw(
  uid: string,
  date: string = getTodayDateUTC8()
): Promise<FortuneDrawRecord | null> {
  if (!db) return null;
  const docId = `${uid}_${date}`;
  const snap = await getDoc(doc(db, "fortune_draws", docId));
  if (!snap.exists()) return null;

  const d = snap.data();
  const lot = await fetchLotById(String(d.lot_id));
  return {
    id: snap.id,
    user_id: String(d.user_id),
    lot_id: String(d.lot_id),
    level: d.level as FortuneLevel,
    draw_date: String(d.draw_date),
    created_at: d.created_at?.toDate?.()?.toISOString?.(),
    lot,
  };
}

/**
 * Direct Firestore read of the signed-in user's own draw history (allowed by Security Rules).
 */
export async function fetchDrawHistory(uid: string): Promise<FortuneDrawRecord[]> {
  if (!db) return [];

  const q = query(
    collection(db, "fortune_draws"),
    where("user_id", "==", uid),
    orderBy("created_at", "desc"),
    limit(30)
  );
  const snap = await getDocs(q);

  const records = await Promise.all(
    snap.docs.map(async (drawDoc) => {
      const d = drawDoc.data();
      const lot = await fetchLotById(String(d.lot_id));
      return {
        id: drawDoc.id,
        user_id: String(d.user_id),
        lot_id: String(d.lot_id),
        level: d.level as FortuneLevel,
        draw_date: String(d.draw_date),
        created_at: d.created_at?.toDate?.()?.toISOString?.(),
        lot,
      } satisfies FortuneDrawRecord;
    })
  );

  return records;
}
