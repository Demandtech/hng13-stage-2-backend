import express, { Application } from "express";
import countryRoutes from "./routes/country.route.js";
import loggerMiddleware from "./middlewares/logger.middleware.js";

const app: Application = express();

app.use(express.json());
app.use(loggerMiddleware)
app.use("/countries", countryRoutes);

export default app;
