import { getPool } from "../../db";
import { LeaderboardEntry, LeaderboardRow } from "../../utils/types";

// DENSE_RANK so tied users share the same rank (no gaps).
// Tie-breaking: total_score DESC → last_activity DESC → user_id ASC
const LEADERBOARD_SQL = `
SELECT
  DENSE_RANK() OVER (
    ORDER BY SUM(s.value) DESC,
             MAX(s.created_at) DESC,
             u.id ASC
  ) AS \`rank\`,
  u.username,
  SUM(s.value)                        AS total_score,
  ROUND(AVG(s.value), 2)              AS average_score,
  MAX(s.created_at)                   AS last_activity
FROM scores s
JOIN users u ON u.id = s.user_id
GROUP BY u.id, u.username
ORDER BY total_score DESC, last_activity DESC, u.id ASC
LIMIT ?
`;

export async function getTopPlayers(limit: number): Promise<LeaderboardEntry[]> {
  const pool = getPool();
  const [rows] = await pool.query<LeaderboardRow[]>(LEADERBOARD_SQL, [limit]);

  return rows.map((r) => ({
    rank: Number(r.rank),
    username: r.username,
    total_score: Number(r.total_score),
    average_score: Number(r.average_score),
    last_activity: String(r.last_activity),
  }));
}
