import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "../common/database/database.service";
import { CreateDesignationDto } from "./dto/create-designation.dto";
import { CreateDevisionDto } from "./dto/create-devision.dto";
import { CreateProfileDto } from "./dto/create-profile.dto";

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async createProfile(authUserId: string, dto: CreateProfileDto) {
    const existing = await this.databaseService.db("users").where({ id: authUserId }).first();
    if (existing) {
      throw new ConflictException("Profile already exists");
    }

    const role = await this.databaseService.db("roles").where({ role: "user" }).first("id");
    if (!role) {
      throw new NotFoundException("Default user role was not seeded");
    }

    const [profile] = await this.databaseService.db("users")
      .insert({
        id: authUserId,
        name: dto.name,
        designation_id: dto.designationId ?? null,
        devision_id: dto.devisionId ?? null,
        role_id: role.id
      })
      .returning("*");

    return profile;
  }

  async getProfile(authUserId: string) {
    const profile = await this.databaseService.db("users")
      .leftJoin("roles", "roles.id", "users.role_id")
      .leftJoin("designations", "designations.id", "users.designation_id")
      .leftJoin("devisions", "devisions.id", "users.devision_id")
      .select(
        "users.id",
        "users.name",
        "users.created_at",
        "users.updated_at",
        "roles.role",
        "designations.title as designation",
        "devisions.name as devision"
      )
      .where("users.id", authUserId)
      .first();

    if (!profile) {
      throw new NotFoundException("Profile not found");
    }

    return profile;
  }

  async listUsers() {
    return this.databaseService.db("users")
      .leftJoin("roles", "roles.id", "users.role_id")
      .leftJoin("designations", "designations.id", "users.designation_id")
      .leftJoin("devisions", "devisions.id", "users.devision_id")
      .select(
        "users.id",
        "users.name",
        "users.created_at",
        "users.updated_at",
        "roles.role",
        "designations.title as designation",
        "devisions.name as devision"
      )
      .orderBy("users.created_at", "desc");
  }

  async createDesignation(dto: CreateDesignationDto) {
    const [designation] = await this.databaseService.db("designations")
      .insert({ title: dto.title })
      .returning("*");
    return designation;
  }

  async listDesignations() {
    return this.databaseService.db("designations").select("*").orderBy("title", "asc");
  }

  async createDevision(dto: CreateDevisionDto) {
    const [devision] = await this.databaseService.db("devisions")
      .insert({ name: dto.name, regions: dto.regions })
      .returning("*");
    return devision;
  }

  async listDevisions() {
    return this.databaseService.db("devisions").select("*").orderBy("name", "asc");
  }
}
