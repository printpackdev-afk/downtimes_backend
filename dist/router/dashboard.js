import { Router } from "express";
import { getDowntimesPerMachine } from "../DB/nodePG/dashboard.js";
import { AppError } from "../middlewares/errorHandler.js";
export const dashboard = Router();
dashboard.get("/", async (req, res) => {
    const { initialDate, finalDate } = req.query;
    if (!initialDate || !finalDate) {
        throw new AppError("get /dashboard/downtimes_per_machines", { initialDate, finalDate }, 400, "Bad request");
    }
    const start = new Date(initialDate);
    const end = new Date(finalDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new AppError("get /dashboard/downtimes_per_machines", { start, end }, 400, "Bad request");
    }
    if (start > end) {
        throw new AppError("get /dashboard/downtimes_per_machines", { start, end }, 400, "Bad request");
    }
    const downtimesPerMachine = await getDowntimesPerMachine(start, end);
    res.json({
        message: "Data fetched successfully",
        downtimesPerMachine
    });
});
