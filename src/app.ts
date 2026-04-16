import express from "express";
import { scoresRouter } from "./modules/scores/scores.router";
import { leaderboardRouter } from "./modules/leaderboard/leaderboard.router";
import { usersRouter } from "./modules/users/users.router";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

app.use(express.json());

app.use("/scores", scoresRouter);
app.use("/leaderboard", leaderboardRouter);
app.use("/users", usersRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(errorHandler);

export default app;
