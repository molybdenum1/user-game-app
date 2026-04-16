import { getPool } from "../../db";
import { AppError, UserRank, UserRow, UserRankRow } from "../../utils/types";

// Same ranking logic as the leaderboard — CTE ensures consistency between endpoints
const USER_RANK_SQL = `
WITH ranked AS (
  SELECT
    u.id                                AS user_id,
    u.username,
    SUM(s.value)                        AS total_score,
    DENSE_RANK() OVER (
      ORDER BY SUM(s.value) DESC,
               MAX(s.created_at) DESC,
               u.id ASC
    ) AS \`rank\`
  FROM scores s
  JOIN users u ON u.id = s.user_id
  GROUP BY u.id, u.username
)
SELECT user_id, username, \`rank\`, total_score
FROM ranked
WHERE user_id = ?
`;

export async function getUserRank(userId: number): Promise<UserRank> {
  const pool = getPool();

  const [users] = await pool.query<UserRow[]>(
    "SELECT id, username FROM users WHERE id = ?",
    [userId]
  );

  if (users.length === 0) {
    throw new AppError(`User with id ${userId} does not exist`, 404);
  }

  const [rows] = await pool.query<UserRankRow[]>(USER_RANK_SQL, [userId]);

  if (rows.length === 0) {
    // user exists but never submitted a score
    return {
      user_id: userId,
      username: users[0].username,
      rank: 0, // unranked
      total_score: 0,
    };
  }

  const r = rows[0];
  return {
    user_id: Number(r.user_id),
    username: r.username,
    rank: Number(r.rank),
    total_score: Number(r.total_score),
  };
}
