import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient, SupabaseClient, User } from "@supabase/supabase-js";

@Injectable()
export class SupabaseService {
  readonly client: SupabaseClient;
  readonly bucket: string;

  constructor(configService: ConfigService) {
    const supabaseSecretKey =
      configService.get<string>("SUPABASE_SECRET_KEY") ??
      configService.get<string>("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseSecretKey) {
      throw new Error("Missing SUPABASE_SECRET_KEY");
    }

    this.client = createClient(
      configService.getOrThrow<string>("SUPABASE_URL"),
      supabaseSecretKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );
    this.bucket = configService.get<string>("SUPABASE_STORAGE_BUCKET") ?? "task-documents";
  }

  async getUser(accessToken: string): Promise<User> {
    const { data, error } = await this.client.auth.getUser(accessToken);
    if (error || !data.user) {
      throw error ?? new Error("Invalid Supabase token");
    }
    return data.user;
  }
}
