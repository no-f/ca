import {supabase, DbUser, DbReport} from "./supabase";

export interface Indicator {
  code: string;
  name: string;
  value: number;
  unit: string;
  referenceRange: string;
  isAbnormal?: boolean;
  needsCheck?: boolean;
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
  scheme?: string;
  stage?: string;
  createdAt: number;
  updatedAt: number;
}

// Helper: convert DB user to local User
function dbUserToUser(db: DbUser): User {
  return {
    id: db.id,
    username: db.username,
    password: "", // Supabase handles passwords
    avatar: db.avatar,
    age: db.age,
    gender: db.gender,
    scheme: db.scheme,
    stage: db.stage,
    createdAt: new Date(db.created_at).getTime(),
    updatedAt: new Date(db.updated_at).getTime(),
  };
}

// Helper: convert DB report to local Report
function dbReportToReport(db: DbReport): Report {
  return {
    id: db.id,
    imageUrl: db.image_url,
    hospitalName: db.hospital_name,
    patientName: db.patient_name,
    gender: db.gender,
    age: db.age,
    testDate: db.test_date,
    indicators: (db.indicators as any[]).map((i: any) => ({
      code: i.code,
      name: i.name,
      value: i.value,
      unit: i.unit,
      referenceRange: i.reference_range,
      isAbnormal: i.is_abnormal,
      needsCheck: i.needs_check,
    })),
    createdAt: new Date(db.created_at).getTime(),
  };
}

// ============ Reports ============

export async function addReport(report: Report): Promise<void> {
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) throw new Error("未登录");

  const {error} = await supabase.from("reports").insert({
    id: report.id,
    user_id: user.id,
    image_url: report.imageUrl,
    hospital_name: report.hospitalName,
    patient_name: report.patientName,
    gender: report.gender,
    age: report.age,
    test_date: report.testDate,
    indicators: report.indicators.map((i) => ({
      code: i.code,
      name: i.name,
      value: i.value,
      unit: i.unit,
      reference_range: i.referenceRange,
      is_abnormal: i.isAbnormal,
      needs_check: i.needsCheck,
    })),
  });
  if (error) throw error;
}

export async function getAllReports(): Promise<Report[]> {
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return [];

  const {data, error} = await supabase
    .from("reports")
    .select("*")
    .eq("user_id", user.id)
    .order("test_date", {ascending: true});
  if (error) throw error;
  return (data || []).map(dbReportToReport);
}

export async function deleteReport(id: string): Promise<void> {
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) throw new Error("未登录");
  
  const {error} = await supabase.from("reports").delete().eq("id", id).eq("user_id", user.id);
  if (error) throw error;
}

export async function getReport(id: string): Promise<Report | undefined> {
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return undefined;
  
  const {data, error} = await supabase.from("reports").select("*").eq("id", id).eq("user_id", user.id).single();
  if (error) return undefined;
  return dbReportToReport(data);
}

export async function getLatestReport(): Promise<Report | undefined> {
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) return undefined;
  
  const {data, error} = await supabase
    .from("reports")
    .select("*")
    .eq("user_id", user.id)
    .order("test_date", {ascending: false})
    .limit(1)
    .single();
  if (error) return undefined;
  return dbReportToReport(data);
}

export function exportToJSON(reports: Report[]): string {
  return JSON.stringify(reports, null, 2);
}

export async function importFromJSON(json: string): Promise<void> {
  const data = JSON.parse(json) as Report[];
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) throw new Error("未登录");

  const rows = data.map((r) => ({
    id: r.id,
    user_id: user.id,
    image_url: r.imageUrl,
    hospital_name: r.hospitalName,
    patient_name: r.patientName,
    gender: r.gender,
    age: r.age,
    test_date: r.testDate,
    indicators: r.indicators.map((i) => ({
      code: i.code,
      name: i.name,
      value: i.value,
      unit: i.unit,
      reference_range: i.referenceRange,
      is_abnormal: i.isAbnormal,
      needs_check: i.needsCheck,
    })),
  }));

  const {error} = await supabase.from("reports").upsert(rows);
  if (error) throw error;
}

// ============ Users ============

export async function getUserByUsername(username: string): Promise<User | undefined> {
  const {data, error} = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();
  if (error) return undefined;
  return dbUserToUser(data);
}

export async function getUser(id: string): Promise<User | undefined> {
  const {data, error} = await supabase.from("profiles").select("*").eq("id", id).single();
  if (error) return undefined;
  return dbUserToUser(data);
}

export async function updateUser(user: User): Promise<void> {
  const {error} = await supabase
    .from("profiles")
    .update({
      avatar: user.avatar,
      age: user.age,
      gender: user.gender,
      scheme: user.scheme,
      stage: user.stage,
    })
    .eq("id", user.id);
  if (error) throw error;
}

export async function verifyPassword(username: string, password: string): Promise<User | null> {
  // Supabase Auth handles this
  const {data, error} = await supabase.auth.signInWithPassword({
    email: `${username}@local.app`,
    password,
  });
  if (error || !data.user) return null;

  // Get profile
  const profile = await getUser(data.user.id);
  if (!profile) return null;
  return profile;
}

export async function changePassword(userId: string, newPassword: string): Promise<void> {
  const {error} = await supabase.auth.updateUser({password: newPassword});
  if (error) throw error;
}

// ============ Auth Session ============

const AUTH_KEY = "cbc-auth-user";

export function saveAuthSession(user: User): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(AUTH_KEY, JSON.stringify({id: user.id, username: user.username}));
  }
}

export function clearAuthSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_KEY);
    supabase.auth.signOut();
  }
}

export function getAuthSession(): {id: string; username: string} | null {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  }
  return null;
}

// ============ Supabase Auth Helpers ============

export type SignUpResult = {success: boolean; error?: string; needsEmailConfirmation?: boolean; message?: string};

export async function signUp(username: string, password: string): Promise<SignUpResult> {
  // Must be a valid email format
  if (!username.includes("@") || !username.includes(".")) {
    return {success: false, error: "请输入有效的邮箱地址"};
  }
  
  const {data, error} = await supabase.auth.signUp({
    email: username,
    password,
    options: {
      data: {username: username.split("@")[0]},
    },
  });
  
  console.log("SignUp response:", data, error);
  
  if (error) return {success: false, error: error.message};
  
  // Check if email confirmation is required
  if (data.user && !data.session) {
    return {
      success: true,
      needsEmailConfirmation: true,
      message: "注册成功！请前往邮箱确认验证邮件，然后登录"
    };
  }
  
  return {success: true};
}

export async function signIn(username: string, password: string): Promise<SignUpResult> {
  const {error} = await supabase.auth.signInWithPassword({
    email: username,
    password,
  });
  if (error) return {success: false, error: error.message};
  return {success: true};
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
  clearAuthSession();
}

export async function getCurrentUser(): Promise<User | null> {
  const {data} = await supabase.auth.getUser();
  if (!data.user) return null;
  const user = await getUser(data.user.id);
  return user || null;
}
