import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { AuthenticatedRequest } from "./auth.types";

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly databaseService: DatabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const profile = await this.databaseService.db("users")
      .join("roles", "roles.id", "users.role_id")
      .select("roles.role")
      .where("users.id", request.user.id)
      .first();

    if (profile?.role !== "admin") {
      throw new ForbiddenException("Admin role required");
    }

    return true;
  }
}
