import { Router } from "express";
import { putDowntimes, getDowntimeCauses, getMachines, getDowntimes, getDowntimesFromTheLast24Hours, createDowntime } from "../DB/nodePG/downtimes.js";
import { AppError } from "../middlewares/errorHandler.js";
export const downtimesRouter = Router();
downtimesRouter.post('/', async (req, res) => {
    const newDowntime = req.body.newDowntime;
    if (!newDowntime) {
        throw new AppError("post /api/downtimes/", newDowntime, 400, "The new downtimes are invalid");
    }
    await createDowntime(newDowntime);
    const downtimes = await getDowntimesFromTheLast24Hours();
    res.json({
        message: "The downtimes have been updated",
        downtimes
    });
});
downtimesRouter.put('/', async (req, res) => {
    const newDowntimes = req.body.newDowntimes;
    if (!newDowntimes) {
        throw new AppError("put /api/downtimes/", newDowntimes, 400, "The new downtimes are invalid");
    }
    await putDowntimes(newDowntimes);
    const downtimes = await getDowntimesFromTheLast24Hours();
    res.json({
        message: "The downtimes have been updated",
        downtimes
    });
});
downtimesRouter.get('/resourses', async (req, res) => {
    const downtimeCauses = await getDowntimeCauses();
    const machines = await getMachines();
    const downtimes = await getDowntimesFromTheLast24Hours();
    res.json({
        message: "Data fetched succesfully",
        downtimeCauses,
        machines,
        downtimes
    });
});
downtimesRouter.get('/', async (req, res) => {
    const downtimes = await getDowntimes();
    res.json({
        message: "Data fetched succesfully",
        downtimes
    });
});
