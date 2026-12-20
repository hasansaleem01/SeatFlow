import express from "express";
import cors from "cors";
import helmet from "helmet";

const app = express();

app.use(helmet());

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is healthy"
    });
});

// app.get("/slow", async (req, res) => {
//     await new Promise((resolve) => {
//         setTimeout(resolve, 5000);
//     });
//
//     res.status(200).json({
//         success: true,
//         message: "Slow request completed"
//     });
// });

export default app;