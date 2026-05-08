import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { Request } from "express";

export type RoleName = "admin" | "user";

export interface RequestUser {
  id: string;
  email?: string;
  supabaseUser: SupabaseUser;
}

export interface AuthenticatedRequest extends Request {
  user: RequestUser;
}
