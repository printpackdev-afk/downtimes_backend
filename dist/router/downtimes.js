import { Router } from "express";
import { addDowntimes, getDowntimeCauses, getMachines, getDowntimes, getDowntimesFromTheLast24Hours } from "../DB/nodePG/downtimes.js";
export const downtimesRouter = Router();
downtimesRouter.post('/', async (req, res) => {
    const newDowntimes = req.body.newDowntimes;
    console.log({ newDowntimes });
    if (!newDowntimes) {
        res.status(400).json({
            message: "New downtimes are invalid"
        });
        return;
    }
    try {
        await addDowntimes(newDowntimes);
        res.json({
            message: "success"
        });
    }
    catch (e) {
        res.status(500).json({
            message: "Try again later"
        });
        console.log(e);
    }
});
downtimesRouter.get('/resourses', async (req, res) => {
    const downtimeCauses = await getDowntimeCauses();
    const machines = await getMachines();
    const downtimes = await getDowntimesFromTheLast24Hours();
    res.json({
        message: "success",
        downtimeCauses,
        machines,
        downtimes
    });
});
downtimesRouter.get('/', async (req, res) => {
    const downtimes = await getDowntimes();
    res.json({
        message: "success",
        downtimes
    });
});
