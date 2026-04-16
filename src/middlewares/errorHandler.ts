import { Request, Response, NextFunction } from "express";
import { ApiError, AppError } from "../utils/types";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response<ApiError>,
  _next: NextFunction
): void {
  console.error("[ERROR]", err.message, err.stack);

  const status = err instanceof AppError ? err.statusCode : 500;
  const message = status < 500 ? err.message : "Internal server error";
  res.status(status).json({ error: message });
}
