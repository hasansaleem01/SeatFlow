
import express from "express";
import type { Request, Response } from "express";
import cors from "cors";

const app = express();

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.get("/api/v1/health", (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "SeatFlow API is running",
        timestamp: new Date().toISOString()
    });
});

export default app;
