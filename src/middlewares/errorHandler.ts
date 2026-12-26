import { levelEnum } from "../DB/nodePG/logger.js";
import { Request, Response, NextFunction } from "express";
import z from "zod";

export class AppError extends Error {
  public status: number;
  public data?: any;
  public level: levelEnum;
  public functionName: string;

  constructor(
    functionName: string,
    data?: any,
    status: number = 500,
    message: string = "The server is busy, try again later",
    level: levelEnum = levelEnum.warning
  ) {
    super(message);

    this.name = "AppError";
    this.functionName = functionName;
    this.data = data;
    this.status = status;
    this.level = level;

    // Maintain correct prototype chain
    Object.setPrototypeOf(this, new.target.prototype);

    Error.captureStackTrace?.(this, this.constructor);
  }
}

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {

  if (err instanceof AppError) {
    console.log(err);

    res.status(err.status).json({
      message: err.message
    });
    return 
  }

  if (err instanceof z.ZodError) {
    console.warn(err);

    res.status(400).json({
      message: "Validation failed",
      errors: err.issues
    });
    return 
  }

  console.error(err);

  res.status(500).json({
    message: "The server is busy"
  });
  return 
};