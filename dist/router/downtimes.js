import { Router } from "express";
import { addDowntimes, getDowntimeCauses, getMachines, getDowntimes, getDowntimesFromTheLast24Hours } from "../DB/nodePG/downtimes.js";
export const downtimesRouter = Router();
downtimesRouter.put('/', async (req, res) => {
    const newDowntimes = req.body.newDowntimes;
    if (!newDowntimes) {
        res.status(400).json({
            message: "New downtimes are invalid"
        });
        return;
    }
    try {
        await addDowntimes(newDowntimes);
        const downtimes = await getDowntimesFromTheLast24Hours();
        res.json({
            message: "The downtimes have been updated",
            downtimes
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
