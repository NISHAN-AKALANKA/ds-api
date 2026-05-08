import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiTags
} from "@nestjs/swagger";
import { AdminGuard } from "../common/auth/admin.guard";
import { RequestUser } from "../common/auth/auth.types";
import { CurrentUser } from "../common/auth/current-user.decorator";
import { SupabaseAuthGuard } from "../common/auth/supabase-auth.guard";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateUserTaskStatDto } from "./dto/update-user-task-stat.dto";
import { TasksService } from "./tasks.service";

@ApiTags("tasks")
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller("tasks")
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post("documents")
  @UseGuards(AdminGuard)
  @UseInterceptors(FilesInterceptor("files"))
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: { type: "string", format: "binary" }
        }
      }
    }
  })
  uploadDocuments(@UploadedFiles() files: Express.Multer.File[]) {
    return this.tasksService.uploadDocuments(files ?? []);
  }

  @Post()
  @UseGuards(AdminGuard)
  createTask(@CurrentUser() user: RequestUser, @Body() dto: CreateTaskDto) {
    return this.tasksService.createTask(user.id, dto);
  }

  @Get()
  @UseGuards(AdminGuard)
  listTasks() {
    return this.tasksService.listTasks();
  }

  @Get("my")
  listMyTasks(@CurrentUser() user: RequestUser) {
    return this.tasksService.listMyTasks(user.id);
  }

  @Get(":taskId/assignees")
  @UseGuards(AdminGuard)
  listTaskAssignees(@Param("taskId") taskId: string) {
    return this.tasksService.listTaskAssignees(taskId);
  }

  @Patch(":taskId/me")
  updateMyTaskStat(
    @CurrentUser() user: RequestUser,
    @Param("taskId") taskId: string,
    @Body() dto: UpdateUserTaskStatDto
  ) {
    return this.tasksService.updateMyTaskStat(user.id, taskId, dto);
  }

  @Patch(":taskId/assignees/:userId")
  @UseGuards(AdminGuard)
  updateTaskStat(
    @Param("taskId") taskId: string,
    @Param("userId") userId: string,
    @Body() dto: UpdateUserTaskStatDto
  ) {
    return this.tasksService.updateTaskStat(userId, taskId, dto);
  }
}
