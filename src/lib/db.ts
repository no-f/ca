import {DBSchema, IDBPDatabase, openDB} from "idb";

export interface Indicator {
  code: string;
  name: string;
  value: number;
  unit: string;
  referenceRange: string;
  isAbnormal?: boolean;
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

interface AppDB extends DBSchema {
  reports: {
    key: string;
    value: Report;
    indexes: {
      "by-date": string;
    };
  };
}

const DB_NAME = "cbc-tracker";
const DB_VERSION = 1;

async function getDB(): Promise<IDBPDatabase<AppDB>> {
  return openDB<AppDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("reports")) {
        const store = db.createObjectStore("reports", { keyPath: "id" });
        store.createIndex("by-date", "testDate");
      }
    },
  });
}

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
