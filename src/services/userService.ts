import { doc, getDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "./firebase";
import type { UserProfile, ZodiacSign } from "../types/fortune";

export interface RegisterProfilePayload {
  name: string;
  birthday: string;
  birth_time?: string | null;
  birth_place?: string | null;
}

/**
 * Direct Firestore read for the signed-in user's own profile (allowed by Security Rules).
 */
export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;

  const data = snap.data();
  return {
    uid,
    email: String(data.email ?? ""),
    name: String(data.name ?? ""),
    birthday: String(data.birthday ?? ""),
    zodiac_sign: data.zodiac_sign as ZodiacSign,
    birth_time: data.birth_time ? String(data.birth_time) : null,
    birth_place: data.birth_place ? String(data.birth_place) : null,
    created_at: data.created_at?.toDate?.()?.toISOString?.(),
  };
}

/**
 * Writes go strictly through Backend Cloud Function `registerUserProfile`
 * which infers `zodiac_sign` on the server and writes `users/{uid}` via Admin SDK.
 */
export async function registerUserProfile(
  payload: RegisterProfilePayload
): Promise<UserProfile> {
  if (!functions) {
    throw new Error("Firebase Functions 未配置。");
  }
  const callable = httpsCallable<RegisterProfilePayload, UserProfile>(
    functions,
    "registerUserProfile"
  );
  const response = await callable(payload);
  return response.data;
}
