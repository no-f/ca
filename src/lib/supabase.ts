import {createClient} from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface DbUser {
  id: string;
  username: string;
  avatar?: string;
  age?: string;
  gender?: string;
  scheme?: string;
  stage?: string;
  created_at: string;
  updated_at: string;
}

export interface DbIndicator {
  code: string;
  name: string;
  value: number;
  unit: string;
  reference_range: string;
  is_abnormal?: boolean;
  needs_check?: boolean;
}

export interface DbReport {
  id: string;
  user_id: string;
  image_url: string;
  hospital_name: string;
  patient_name: string;
  gender: string;
  age: string;
  test_date: string;
  indicators: DbIndicator[];
  created_at: string;
}
