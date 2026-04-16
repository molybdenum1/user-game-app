import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import * as leaderboardService from "./leaderboard.service";

export const leaderboardRouter = Router();

leaderboardRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const entries = await leaderboardService.getTopPlayers(100);
    res.json(entries);
  })
);
