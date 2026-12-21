var _a;
// main.ts
import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginLandingPageDisabled } from '@apollo/server/plugin/disabled';
import { auth } from "./router/auth.js";
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import express from "express";
import { expressMiddleware as apolloMiddleware } from '@as-integrations/express4';
import { readFile } from 'node:fs/promises';
import { pages } from "./router/pages.js";
import { activities } from "./router/activities.js";
import { limiter, strictLimiter } from "./middlewares/rateLimit.js";
import { resolvers } from "./graphql/resolvers.js";
import { testConnection } from "./DB/nodePG/dbConnection.js";
import path from "node:path";
import { downtimesRouter } from "./router/downtimes.js";
const __dirname = process.cwd();
const app = express();
// Run testConnection at cold start
testConnection().catch(err => {
    console.error("DB connection failed:", err);
});
const schemaPath = path.join(__dirname, 'src', './graphql/schema.graphql');
const typeDefs = await readFile(schemaPath, 'utf8');
const apolloServer = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: process.env.NODE_ENV !== 'production',
    plugins: process.env.NODE_ENV === 'production'
        ? [ApolloServerPluginLandingPageDisabled()]
        : [], // Sandbox auto-enabled in dev
    csrfPrevention: true,
});
await apolloServer.start();
//middlewares
app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// app.use(corsMiddleware);
app.use("/api/activities", limiter, activities);
app.use("/api/login", strictLimiter, auth);
app.use('/api/downtimes', downtimesRouter);
app.use('/api/graphql', [limiter], apolloMiddleware(apolloServer, {
    context: async ({ req, res }) => ({
        req, res,
    }),
}));
app.use("/", limiter, pages);
export default app;
if (process.env.NODE_ENV !== "production") {
    const PORT = (_a = process.env.PORT) !== null && _a !== void 0 ? _a : 4000;
    app.listen(PORT, () => {
        console.log(`🚀 Server listening on http://localhost:${PORT}`);
        console.log(`Apollo server running on http://localhost:${PORT}/api/graphql`);
    });
}
