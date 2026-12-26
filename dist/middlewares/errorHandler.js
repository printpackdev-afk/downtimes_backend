import { levelEnum } from "../DB/nodePG/logger.js";
import z from "zod";
export class AppError extends Error {
    constructor(functionName, data, status = 500, message = "The server is busy, try again later", level = levelEnum.warning) {
        var _a;
        super(message);
        this.name = "AppError";
        this.functionName = functionName;
        this.data = data;
        this.status = status;
        this.level = level;
        // Maintain correct prototype chain
        Object.setPrototypeOf(this, new.target.prototype);
        (_a = Error.captureStackTrace) === null || _a === void 0 ? void 0 : _a.call(Error, this, this.constructor);
    }
}
export const errorHandler = (err, req, res, next) => {
    if (err instanceof AppError) {
        console.log(err);
        res.status(err.status).json({
            message: err.message
        });
        return;
    }
    if (err instanceof z.ZodError) {
        console.warn(err);
        res.status(400).json({
            message: "Validation failed",
            errors: err.issues
        });
        return;
    }
    console.error(err);
    res.status(500).json({
        message: "The server is busy"
    });
    return;
};
