import {DBSchema, IDBPDatabase, openDB} from "idb";

export interface Indicator {
  code: string;
  name: string;
  value: number;
  unit: string;
  referenceRange: string;
  isAbnormal?: boolean;
  needsCheck?: boolean; // OCR 标记为需要人工核对
}

export interface Report {
  id: string;
  imageUrl: string;
  hospitalName: string;
  patientName: string;
  gender: string;
  age: string;
  testDate: string;
  indicators: Indicator[];
  createdAt: number;
}

export interface User {
  id: string;
  username: string;
  password: string;
  avatar?: string;
  age?: string;
  gender?: string;
  scheme?: string; // 当前方案
  stage?: string; // 临床分期
  createdAt: number;
  updatedAt: number;
}

interface AppDB extends DBSchema {
  reports: {
    key: string;
    value: Report;
    indexes: {
      "by-date": string;
    };
  };
  users: {
    key: string;
    value: User;
    indexes: {
      "by-username": string;
    };
  };
}

const DB_NAME = "cbc-tracker";
const DB_VERSION = 2;

async function getDB(): Promise<IDBPDatabase<AppDB>> {
  return openDB<AppDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (!db.objectStoreNames.contains("reports")) {
        const store = db.createObjectStore("reports", { keyPath: "id" });
        store.createIndex("by-date", "testDate");
      }
      if (!db.objectStoreNames.contains("users")) {
        const store = db.createObjectStore("users", { keyPath: "id" });
        store.createIndex("by-username", "username");
        // 初始化默认用户 jyt
        if (oldVersion < 2) {
          store.put({
            id: "default-jyt",
            username: "jyt",
            password: "123456",
            avatar: "",
            age: "",
            gender: "",
            scheme: "",
            stage: "",
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        }
      }
    },
  });
}

// Reports
export async function addReport(report: Report): Promise<void> {
  const db = await getDB();
  await db.put("reports", report);
}

export async function getAllReports(): Promise<Report[]> {
  const db = await getDB();
  return db.getAllFromIndex("reports", "by-date");
}

export async function deleteReport(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("reports", id);
}

export async function getReport(id: string): Promise<Report | undefined> {
  const db = await getDB();
  return db.get("reports", id);
}

export async function getLatestReport(): Promise<Report | undefined> {
  const db = await getDB();
  const all = await db.getAllFromIndex("reports", "by-date");
  return all[all.length - 1];
}

export function exportToJSON(reports: Report[]): string {
  return JSON.stringify(reports, null, 2);
}

export async function importFromJSON(json: string): Promise<void> {
  const data = JSON.parse(json) as Report[];
  const db = await getDB();
  const tx = db.transaction("reports", "readwrite");
  for (const report of data) {
    await tx.store.put(report);
  }
  await tx.done;
}

// Users
export async function getUserByUsername(username: string): Promise<User | undefined> {
  const db = await getDB();
  const index = db.transaction("users").store.index("by-username");
  return index.get(username);
}

export async function getUser(id: string): Promise<User | undefined> {
  const db = await getDB();
  return db.get("users", id);
}

export async function updateUser(user: User): Promise<void> {
  const db = await getDB();
  await db.put("users", { ...user, updatedAt: Date.now() });
}

export async function verifyPassword(username: string, password: string): Promise<User | null> {
  const user = await getUserByUsername(username);
  if (user && user.password === password) {
    return user;
  }
  return null;
}

export async function changePassword(userId: string, newPassword: string): Promise<void> {
  const db = await getDB();
  const user = await db.get("users", userId);
  if (user) {
    user.password = newPassword;
    user.updatedAt = Date.now();
    await db.put("users", user);
  }
}

// Auth session (using localStorage for simplicity)
const AUTH_KEY = "cbc-auth-user";

export function saveAuthSession(user: User): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ id: user.id, username: user.username }));
  }
}

export function clearAuthSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_KEY);
  }
}

export function getAuthSession(): { id: string; username: string } | null {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  }
  return null;
}
