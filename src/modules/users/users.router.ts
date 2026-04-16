import { Router } from "express";
import { param } from "express-validator";
import { asyncHandler } from "../../utils/asyncHandler";
import { validateRequest } from "../scores/scores.validation";
import * as usersService from "./users.service";

export const usersRouter = Router();

usersRouter.get(
  "/:id/rank",
  [
    param("id")
      .isInt({ min: 1 })
      .withMessage("id must be a positive integer"),
    validateRequest,
  ],
  asyncHandler(async (req, res) => {
    const userId = Number(req.params.id);
    const result = await usersService.getUserRank(userId);
    res.json(result);
  })
);
