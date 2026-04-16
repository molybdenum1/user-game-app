// Seed: 100k users, 500k scores. Batch inserts, ~60s on local MariaDB.

import mysql from "mysql2/promise";
import { config } from "../src/config";

const TOTAL_USERS = 100_000;
const TOTAL_SCORES = 500_000;
const BATCH_SIZE = 5_000;

async function seed(): Promise<void> {
  const conn = await mysql.createConnection(config.db);

  console.log("Clearing existing data…");
  await conn.query("SET FOREIGN_KEY_CHECKS = 0");
  await conn.query("TRUNCATE TABLE scores");
  await conn.query("TRUNCATE TABLE users");
  await conn.query("SET FOREIGN_KEY_CHECKS = 1");

  console.log(`Inserting ${TOTAL_USERS.toLocaleString()} users…`);
  for (let offset = 0; offset < TOTAL_USERS; offset += BATCH_SIZE) {
    const values: string[] = [];
    const end = Math.min(offset + BATCH_SIZE, TOTAL_USERS);
    for (let i = offset + 1; i <= end; i++) {
      values.push(`('user_${String(i).padStart(6, "0")}')`);
    }
    await conn.query(`INSERT INTO users (username) VALUES ${values.join(",")}`);
    if ((offset / BATCH_SIZE) % 4 === 0) {
      console.log(`  ${end.toLocaleString()} / ${TOTAL_USERS.toLocaleString()}`);
    }
  }

  console.log(`Inserting ${TOTAL_SCORES.toLocaleString()} scores…`);
  for (let offset = 0; offset < TOTAL_SCORES; offset += BATCH_SIZE) {
    const values: string[] = [];
    const end = Math.min(offset + BATCH_SIZE, TOTAL_SCORES);
    for (let i = offset; i < end; i++) {
      const userId = (i % TOTAL_USERS) + 1;
      const value = Math.floor(Math.random() * 991) + 10;
      values.push(`(${userId}, ${value})`);
    }
    await conn.query(
      `INSERT INTO scores (user_id, value) VALUES ${values.join(",")}`
    );
    if ((offset / BATCH_SIZE) % 10 === 0) {
      console.log(`  ${end.toLocaleString()} / ${TOTAL_SCORES.toLocaleString()}`);
    }
  }

  console.log("Done.");
  await conn.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
