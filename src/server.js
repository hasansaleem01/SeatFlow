import "dotenv/config";
import app from "./app.js";
import prisma from "./config/database.js";

const PORT = process.env.PORT || 8000;

let server;
let isShuttingDown = false;

const startServer = async () => {
    try {
        await prisma.$connect();

        await prisma.$queryRaw`SELECT 1`;

        console.log("PostgreSQL connected successfully");

        server = app.listen(PORT, (error) => {
            if (error) {
                console.error("HTTP server failed:", error);
                void shutdown("STARTUP_ERROR", 1);
                return;
            }

            console.log(`Server running on port ${PORT}`);

            process.on("SIGINT", () => shutdown("SIGINT"));
            process.on("SIGTERM", () => shutdown("SIGTERM"));
        });

    } catch (error) {
        console.error("Server startup failed:", error);

        await shutdown("STARTUP_ERROR", 1);
    }
};

const shutdown = async (signal, exitCode = 0) => {
    if (isShuttingDown) return;

    isShuttingDown = true;

    console.log(`${signal} received. Shutting down...`);

    const forceShutdown = setTimeout(() => {
        console.error("Graceful shutdown timed out");
        process.exit(1);
    }, 10000);

    forceShutdown.unref();

    try {
        if (server?.listening) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve();
                });
            });

            console.log("HTTP server closed");
        }
    } catch (error) {
        console.error("HTTP shutdown failed:", error);
        exitCode = 1;
    }

    try {
        await prisma.$disconnect();

        console.log("PostgreSQL disconnected");
    } catch (error) {
        console.error("Database shutdown failed:", error);
        exitCode = 1;
    }

    process.exitCode = exitCode;

    console.log("Shutdown cleanup finished");
};

startServer();