import { Router } from "express";
import { body } from "express-validator";
import { asyncHandler } from "../../utils/asyncHandler";
import { validateRequest } from "./scores.validation";
import * as scoresService from "./scores.service";

export const scoresRouter = Router();

scoresRouter.post(
  "/",
  [
    body("user_id")
      .isInt({ min: 1 })
      .withMessage("user_id must be a positive integer"),
    body("value")
      .isInt({ min: 0 })
      .withMessage("value must be a non-negative integer"),
    validateRequest,
  ],
  asyncHandler(async (req, res) => {
    const { user_id, value } = req.body as { user_id: number; value: number };

    const result = await scoresService.addScore(user_id, value);
    res.status(201).json(result);
  })
);
