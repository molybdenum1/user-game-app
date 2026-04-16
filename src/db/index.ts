import mysql, { Pool } from "mysql2/promise";
import { config } from "../config";

let pool: Pool;

export function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool(config.db);
  }
  return pool;
}
