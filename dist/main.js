var _a;
// main.ts
import { auth } from "./router/auth.js";
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import express from "express";
import { pages } from "./router/pages.js";
import { strictLimiter } from "./middlewares/rateLimit.js";
import { testConnection } from "./DB/nodePG/dbConnection.js";
import { downtimesRouter } from "./router/downtimes.js";
import { validateSession } from "./middlewares/cookies.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { dashboard } from "./router/dashboard.js";
const app = express();
// Run testConnection at cold start
testConnection().catch(err => {
    console.error("DB connection failed:", err);
});
//middlewares
app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(errorHandler);
app.use("/api/login", strictLimiter, auth);
app.use('/api/downtimes', validateSession, downtimesRouter);
//TO DO  add middleware
app.use('/api/dashboard', dashboard);
app.use("/", pages);
export default app;
if (process.env.NODE_ENV !== "production") {
    const PORT = (_a = process.env.PORT) !== null && _a !== void 0 ? _a : 4000;
    app.listen(PORT, () => {
        console.log(`🚀 Server listening on http://localhost:${PORT}`);
    });
}
