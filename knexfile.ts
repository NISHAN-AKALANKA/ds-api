import type { Knex } from "knex";
import * as dotenv from "dotenv";

dotenv.config();

const config: Record<string, Knex.Config> = {
  development: {
    client: "pg",
    connection: process.env.DATABASE_URL,
    migrations: {
      directory: "./src/migrations",
      extension: "ts"
    },
    pool: {
      min: 0,
      max: 10
    }
  }
};

export default config;
