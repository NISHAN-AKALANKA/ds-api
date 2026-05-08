import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { AdminGuard } from "../common/auth/admin.guard";
import { CurrentUser } from "../common/auth/current-user.decorator";
import { RequestUser } from "../common/auth/auth.types";
import { SupabaseAuthGuard } from "../common/auth/supabase-auth.guard";
import { CreateDesignationDto } from "./dto/create-designation.dto";
import { CreateDevisionDto } from "./dto/create-devision.dto";
import { CreateProfileDto } from "./dto/create-profile.dto";
import { UsersService } from "./users.service";

@ApiTags("users")
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post("me/profile")
  createProfile(@CurrentUser() user: RequestUser, @Body() dto: CreateProfileDto) {
    return this.usersService.createProfile(user.id, dto);
  }

  @Get("me")
  getProfile(@CurrentUser() user: RequestUser) {
    return this.usersService.getProfile(user.id);
  }

  @Get()
  @UseGuards(AdminGuard)
  listUsers() {
    return this.usersService.listUsers();
  }

  @Post("designations")
  @UseGuards(AdminGuard)
  createDesignation(@Body() dto: CreateDesignationDto) {
    return this.usersService.createDesignation(dto);
  }

  @Get("designations")
  listDesignations() {
    return this.usersService.listDesignations();
  }

  @Post("devisions")
  @UseGuards(AdminGuard)
  createDevision(@Body() dto: CreateDevisionDto) {
    return this.usersService.createDevision(dto);
  }

  @Get("devisions")
  listDevisions() {
    return this.usersService.listDevisions();
  }
}
