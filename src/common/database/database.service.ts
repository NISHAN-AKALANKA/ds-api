import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import knex, { Knex } from "knex";

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  readonly db: Knex;

  constructor(configService: ConfigService) {
    this.db = knex({
      client: "pg",
      connection: configService.getOrThrow<string>("DATABASE_URL"),
      pool: {
        min: 0,
        max: 10
      }
    });
  }

  async onModuleDestroy() {
    await this.db.destroy();
  }
}
