import { RowDataPacket } from "mysql2/promise";

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "AppError";
  }
}

// API response types

export interface LeaderboardEntry {
  rank: number;
  username: string;
  total_score: number;
  average_score: number;
  last_activity: string;
}

export interface UserRank {
  user_id: number;
  username: string;
  rank: number;
  total_score: number;
}

export interface ApiError {
  error: string;
  details?: unknown;
}

// DB row types (mapped from mysql2 results)

export interface UserRow extends RowDataPacket {
  id: number;
  username: string;
  created_at: Date;
}

export interface LeaderboardRow extends RowDataPacket {
  rank: number;
  username: string;
  total_score: number;
  average_score: number;
  last_activity: Date;
}

export interface UserRankRow extends RowDataPacket {
  user_id: number;
  username: string;
  rank: number;
  total_score: number;
}
