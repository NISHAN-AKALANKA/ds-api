import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { SupabaseService } from "../supabase/supabase.service";
import { AuthenticatedRequest } from "./auth.types";

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly supabaseService: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers["authorization"];
    const token = typeof authorization === "string" ? authorization.replace(/^Bearer\s+/i, "") : "";

    if (!token) {
      throw new UnauthorizedException("Missing bearer token");
    }

    try {
      const user = await this.supabaseService.getUser(token);
      request.user = {
        id: user.id,
        email: user.email,
        supabaseUser: user
      };
      return true;
    } catch {
      throw new UnauthorizedException("Invalid bearer token");
    }
  }
}
