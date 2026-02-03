import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "./firebase";
import type { UserProfile, Complaint, ComplaintAction, DailyEvent, CorpseStorage } from "./types";

const USERS = "users";
const COMPLAINTS = "complaints";
const COMPLAINT_ACTIONS = "complaint_actions";
const DAILY_EVENTS = "daily_events";
const CORPSE_STORAGE = "corpse_storage";

/** تخزين مؤقت لإحصائيات لوحة التحكم (60 ثانية) لتسريع التصفح */
const CACHE_TTL_MS = 60_000;
let statsCache: { key: string; data: Awaited<ReturnType<typeof getDashboardStats>>; ts: number } | null = null;

// التحقق من اتصال Firestore
function checkDb() {
  // db دائماً موجود الآن
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  checkDb();
  const ref = doc(db, USERS, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { uid: snap.id, ...snap.data() } as UserProfile;
}

export async function getUserByUsername(username: string): Promise<(UserProfile & { passwordHash: string }) | null> {
  checkDb();
  const q = query(collection(db, USERS), where("username", "==", username));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  return { uid: docSnap.id, ...docSnap.data() } as UserProfile & { passwordHash: string };
}

export async function createUserProfile(profile: Omit<UserProfile, "createdAt"> & { passwordHash: string }): Promise<void> {
  checkDb();
  const ref = doc(db, USERS, profile.uid);
  await setDoc(ref, {
    ...profile,
    createdAt: Timestamp.now().toDate().toISOString(),
  }, { merge: true });
}

export async function setUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  checkDb();
  const ref = doc(db, USERS, uid);
  await updateDoc(ref, data as Record<string, unknown>);
}

export async function getAllUsers(): Promise<UserProfile[]> {
  checkDb();
  const q = query(collection(db, USERS), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() } as UserProfile));
}

export async function deleteUser(uid: string): Promise<void> {
  checkDb();
  const ref = doc(db, USERS, uid);
  await deleteDoc(ref);
}

export async function updateUserPassword(uid: string, newPasswordHash: string): Promise<void> {
  checkDb();
  const ref = doc(db, USERS, uid);
  await updateDoc(ref, { passwordHash: newPasswordHash });
}

export async function updateUserLastLogin(uid: string): Promise<void> {
  checkDb();
  const ref = doc(db, USERS, uid);
  await updateDoc(ref, { lastLoginAt: Timestamp.now().toDate().toISOString() });
}

// Simple hash function for passwords (in production, use bcrypt on server-side)
export function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}

export async function getComplaints(filters: {
  createdBy?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<Complaint[]> {
  checkDb();
  const constraints: QueryConstraint[] = [orderBy("createdAt", "desc")];
  if (filters.createdBy) constraints.push(where("createdBy", "==", filters.createdBy));

  const q = query(collection(db, COMPLAINTS), ...constraints);
  const snap = await getDocs(q);
  let list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Complaint));
  if (filters.status) list = list.filter((c) => c.status === filters.status);
  if (filters.dateFrom) list = list.filter((c) => c.date >= filters.dateFrom!);
  if (filters.dateTo) list = list.filter((c) => c.date <= filters.dateTo!);
  return list;
}

export async function getComplaintById(id: string): Promise<Complaint | null> {
  checkDb();
  const ref = doc(db, COMPLAINTS, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Complaint;
}

export async function createComplaint(data: Omit<Complaint, "id" | "createdAt">): Promise<string> {
  checkDb();
  const col = collection(db, COMPLAINTS);
  const docRef = await addDoc(col, {
    ...data,
    createdAt: Timestamp.now().toDate().toISOString(),
  });
  return docRef.id;
}

export async function updateComplaint(id: string, data: Partial<Complaint>): Promise<void> {
  checkDb();
  const ref = doc(db, COMPLAINTS, id);
  await updateDoc(ref, data as Record<string, unknown>);
  statsCache = null;
}

export async function deleteComplaint(id: string): Promise<void> {
  checkDb();
  const ref = doc(db, COMPLAINTS, id);
  await deleteDoc(ref);
  statsCache = null;
}

export async function getComplaintActions(complaintId: string): Promise<ComplaintAction[]> {
  checkDb();
  const q = query(
    collection(db, COMPLAINT_ACTIONS),
    where("complaintId", "==", complaintId),
    orderBy("actionDate", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ComplaintAction));
}

export async function addComplaintAction(data: Omit<ComplaintAction, "id" | "createdAt">): Promise<string> {
  checkDb();
  const col = collection(db, COMPLAINT_ACTIONS);
  const docRef = await addDoc(col, {
    ...data,
    createdAt: Timestamp.now().toDate().toISOString(),
  });
  return docRef.id;
}

export async function getDailyEvents(filters: {
  createdBy?: string;
  dateFrom?: string;
  dateTo?: string;
  period?: string;
}): Promise<DailyEvent[]> {
  checkDb();
  const constraints: QueryConstraint[] = [orderBy("date", "desc")];
  if (filters.createdBy) constraints.push(where("createdBy", "==", filters.createdBy));

  const q = query(collection(db, DAILY_EVENTS), ...constraints);
  const snap = await getDocs(q);
  let list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as DailyEvent));
  if (filters.dateFrom) list = list.filter((e) => e.date >= filters.dateFrom!);
  if (filters.dateTo) list = list.filter((e) => e.date <= filters.dateTo!);
  if (filters.period) list = list.filter((e) => e.period === filters.period);
  return list;
}

export async function createDailyEvent(data: Omit<DailyEvent, "id" | "createdAt">): Promise<string> {
  checkDb();
  const col = collection(db, DAILY_EVENTS);
  const docRef = await addDoc(col, {
    ...data,
    createdAt: Timestamp.now().toDate().toISOString(),
  });
  return docRef.id;
}

export async function getDailyEventById(id: string): Promise<DailyEvent | null> {
  checkDb();
  const ref = doc(db, DAILY_EVENTS, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as DailyEvent;
}

export async function updateDailyEvent(id: string, data: Partial<Omit<DailyEvent, "id" | "createdAt" | "createdBy">>): Promise<void> {
  checkDb();
  const ref = doc(db, DAILY_EVENTS, id);
  await updateDoc(ref, data as Record<string, unknown>);
  statsCache = null;
}

export async function deleteDailyEvent(id: string): Promise<void> {
  checkDb();
  const ref = doc(db, DAILY_EVENTS, id);
  await deleteDoc(ref);
  statsCache = null;
}

export async function getCorpseStorages(filters: {
  createdBy?: string;
  storageDateFrom?: string;
  storageDateTo?: string;
}): Promise<CorpseStorage[]> {
  checkDb();
  const constraints: QueryConstraint[] = [orderBy("storageDate", "desc")];
  if (filters.createdBy) constraints.push(where("createdBy", "==", filters.createdBy));

  const q = query(collection(db, CORPSE_STORAGE), ...constraints);
  const snap = await getDocs(q);
  let list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as CorpseStorage));
  if (filters.storageDateFrom) list = list.filter((c) => c.storageDate >= filters.storageDateFrom!);
  if (filters.storageDateTo) list = list.filter((c) => c.storageDate <= filters.storageDateTo!);
  return list;
}

export async function getCorpseStorageById(id: string): Promise<CorpseStorage | null> {
  checkDb();
  const ref = doc(db, CORPSE_STORAGE, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as CorpseStorage;
}

export async function createCorpseStorage(data: Omit<CorpseStorage, "id" | "createdAt">): Promise<string> {
  checkDb();
  const col = collection(db, CORPSE_STORAGE);
  const docRef = await addDoc(col, {
    ...data,
    createdAt: Timestamp.now().toDate().toISOString(),
  });
  return docRef.id;
}

export async function updateCorpseStorage(id: string, data: Partial<CorpseStorage>): Promise<void> {
  checkDb();
  const ref = doc(db, CORPSE_STORAGE, id);
  await updateDoc(ref, data as Record<string, unknown>);
}

export async function deleteCorpseStorage(id: string): Promise<void> {
  checkDb();
  const ref = doc(db, CORPSE_STORAGE, id);
  await deleteDoc(ref);
}

export async function getDashboardStats(createdBy?: string): Promise<{
  totalComplaints: number;
  openComplaints: number;
  closedComplaints: number;
  inProgressComplaints: number;
  totalDailyEvents: number;
}> {
  const cacheKey = createdBy ?? "admin";
  const now = Date.now();
  if (statsCache && statsCache.key === cacheKey && now - statsCache.ts < CACHE_TTL_MS) {
    return statsCache.data;
  }

  checkDb();
  const complaintsConstraints: QueryConstraint[] = [];
  const eventsConstraints: QueryConstraint[] = [];
  if (createdBy) {
    complaintsConstraints.push(where("createdBy", "==", createdBy));
    eventsConstraints.push(where("createdBy", "==", createdBy));
  }

  const [complaintsSnap, openSnap, closedSnap, inProgressSnap, eventsSnap] = await Promise.all([
    getDocs(query(collection(db, COMPLAINTS), ...complaintsConstraints)),
    getDocs(query(collection(db, COMPLAINTS), where("status", "==", "open"), ...complaintsConstraints)),
    getDocs(query(collection(db, COMPLAINTS), where("status", "==", "closed"), ...complaintsConstraints)),
    getDocs(query(collection(db, COMPLAINTS), where("status", "==", "in_progress"), ...complaintsConstraints)),
    getDocs(query(collection(db, DAILY_EVENTS), ...eventsConstraints, limit(500))),
  ]);

  const data = {
    totalComplaints: complaintsSnap.size,
    openComplaints: openSnap.size,
    closedComplaints: closedSnap.size,
    inProgressComplaints: inProgressSnap.size,
    totalDailyEvents: eventsSnap.size,
  };
  statsCache = { key: cacheKey, data, ts: now };
  return data;
}
