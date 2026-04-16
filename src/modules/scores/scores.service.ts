import { ResultSetHeader } from "mysql2/promise";
import { getPool } from "../../db";
import { AppError, UserRow } from "../../utils/types";

export async function addScore(
  userId: number,
  value: number
): Promise<{ id: number; user_id: number; value: number }> {
  const pool = getPool();

  const [users] = await pool.query<UserRow[]>(
    "SELECT id FROM users WHERE id = ?",
    [userId]
  );

  if (users.length === 0) {
    throw new AppError(`User with id ${userId} does not exist`, 404);
  }

  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO scores (user_id, value) VALUES (?, ?)",
    [userId, value]
  );

  return { id: result.insertId, user_id: userId, value };
}
