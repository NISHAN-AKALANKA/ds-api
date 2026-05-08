import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "crypto";
import { extname } from "path";
import { DatabaseService } from "../common/database/database.service";
import { SupabaseService } from "../common/supabase/supabase.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateUserTaskStatDto } from "./dto/update-user-task-stat.dto";

@Injectable()
export class TasksService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly supabaseService: SupabaseService
  ) {}

  async uploadDocuments(files: Express.Multer.File[]) {
    if (!files.length) {
      throw new BadRequestException("At least one image is required");
    }

    const documents = [];

    for (const file of files) {
      const path = `tasks/${randomUUID()}${extname(file.originalname)}`;
      const { error } = await this.supabaseService.client.storage
        .from(this.supabaseService.bucket)
        .upload(path, file.buffer, {
          contentType: file.mimetype,
          upsert: false
        });

      if (error) {
        throw new BadRequestException(error.message);
      }

      const { data } = this.supabaseService.client.storage
        .from(this.supabaseService.bucket)
        .getPublicUrl(path);

      const [document] = await this.databaseService.db("documents")
        .insert({ url: data.publicUrl })
        .returning("*");

      documents.push(document);
    }

    return documents;
  }

  async createTask(createdBy: string, dto: CreateTaskDto) {
    return this.databaseService.db.transaction(async (trx) => {
      const [task] = await trx("tasks")
        .insert({
          created_by: createdBy,
          document_ids: dto.documentIds
        })
        .returning("*");

      await trx("user_task_stats").insert(
        dto.assigneeUserIds.map((userId) => ({
          user_id: userId,
          task_id: task.id,
          status: "delivered"
        }))
      );

      return task;
    });
  }

  async listTasks() {
    const tasks = await this.databaseService.db("tasks")
      .leftJoin("users", "users.id", "tasks.created_by")
      .select("tasks.*", "users.name as created_by_name")
      .orderBy("tasks.created_at", "desc");

    return Promise.all(tasks.map((task) => this.hydrateTask(task)));
  }

  async listMyTasks(userId: string) {
    const stats = await this.databaseService.db("user_task_stats")
      .join("tasks", "tasks.id", "user_task_stats.task_id")
      .select(
        "tasks.*",
        "user_task_stats.status",
        "user_task_stats.seen_at",
        "user_task_stats.updated_at as status_updated_at",
        "user_task_stats.comment"
      )
      .where("user_task_stats.user_id", userId)
      .orderBy("tasks.created_at", "desc");

    return Promise.all(stats.map((task) => this.hydrateTask(task)));
  }

  async listTaskAssignees(taskId: string) {
    return this.databaseService.db("user_task_stats")
      .join("users", "users.id", "user_task_stats.user_id")
      .select(
        "user_task_stats.user_id",
        "user_task_stats.task_id",
        "user_task_stats.status",
        "user_task_stats.seen_at",
        "user_task_stats.updated_at",
        "user_task_stats.comment",
        "users.name"
      )
      .where("user_task_stats.task_id", taskId)
      .orderBy("users.name", "asc");
  }

  async updateMyTaskStat(userId: string, taskId: string, dto: UpdateUserTaskStatDto) {
    return this.updateTaskStat(userId, taskId, dto);
  }

  async updateTaskStat(userId: string, taskId: string, dto: UpdateUserTaskStatDto) {
    const current = await this.databaseService.db("user_task_stats")
      .where({ user_id: userId, task_id: taskId })
      .first();

    if (!current) {
      throw new NotFoundException("Task assignment not found");
    }

    const patch: Record<string, unknown> = {
      updated_at: this.databaseService.db.fn.now()
    };

    if (dto.status) {
      patch.status = dto.status;
      if (dto.status === "viewed" && !current.seen_at) {
        patch.seen_at = this.databaseService.db.fn.now();
      }
    }

    if (dto.comment !== undefined) {
      patch.comment = dto.comment;
    }

    const [updated] = await this.databaseService.db("user_task_stats")
      .where({ user_id: userId, task_id: taskId })
      .update(patch)
      .returning("*");

    return updated;
  }

  private async hydrateTask<T extends { document_ids: string[] }>(task: T) {
    const documents = task.document_ids.length
      ? await this.databaseService.db("documents").select("*").whereIn("id", task.document_ids)
      : [];

    return {
      ...task,
      documents
    };
  }
}
