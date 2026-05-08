import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.raw('create extension if not exists "pgcrypto"');

  await knex.schema.createTable("roles", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.enu("role", ["admin", "user"], {
      useNative: true,
      enumName: "role_name"
    }).notNullable().unique();
  });

  await knex.schema.createTable("designations", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("title").notNullable().unique();
  });

  await knex.schema.createTable("devisions", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.string("name").notNullable().unique();
    table.specificType("regions", "text[]").notNullable().defaultTo("{}");
  });

  await knex.schema.createTable("users", (table) => {
    table.uuid("id").primary();
    table.string("name").notNullable();
    table.uuid("designation_id").references("id").inTable("designations").onDelete("restrict");
    table.uuid("devision_id").references("id").inTable("devisions").onDelete("restrict");
    table.uuid("role_id").notNullable().references("id").inTable("roles").onDelete("restrict");
    table.timestamps(true, true);
  });

  await knex.schema.createTable("documents", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.text("url").notNullable();
    table.timestamps(true, true);
  });

  await knex.schema.createTable("tasks", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("created_by").notNullable().references("id").inTable("users").onDelete("restrict");
    table.specificType("document_ids", "uuid[]").notNullable().defaultTo("{}");
    table.timestamps(true, true);
  });

  await knex.schema.createTable("user_task_stats", (table) => {
    table.uuid("user_id").notNullable().references("id").inTable("users").onDelete("cascade");
    table.uuid("task_id").notNullable().references("id").inTable("tasks").onDelete("cascade");
    table.enu("status", ["delivered", "viewed", "approved"], {
      useNative: true,
      enumName: "user_task_status"
    }).notNullable().defaultTo("delivered");
    table.timestamp("seen_at", { useTz: true }).nullable();
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.text("comment").nullable();
    table.primary(["user_id", "task_id"]);
  });

  await knex("roles").insert([{ role: "admin" }, { role: "user" }]);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("user_task_stats");
  await knex.schema.dropTableIfExists("tasks");
  await knex.schema.dropTableIfExists("documents");
  await knex.schema.dropTableIfExists("users");
  await knex.schema.dropTableIfExists("devisions");
  await knex.schema.dropTableIfExists("designations");
  await knex.schema.dropTableIfExists("roles");
  await knex.raw("drop type if exists user_task_status");
  await knex.raw("drop type if exists role_name");
}
