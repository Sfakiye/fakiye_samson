import express, { Application } from "express";
import {
    accessLogger,
    errorLogger,
    consoleLogger,
} from "./api/v1/middleware/logger";
import errorHandler from "./api/v1/middleware/errorHandler";
import healthRoutes from "./api/v1/routes/healthRoutes";

const app: Application = express();

app.use(accessLogger);
app.use(errorLogger);
if (process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test") {
    app.use(consoleLogger);
}

app.use(express.json());

app.use("/api/v1/health", healthRoutes);

app.use(errorHandler);

export default app;
