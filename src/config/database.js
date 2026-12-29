import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is missing");
}

const adapter = new PrismaPg({
    connectionString,
    // Prisma's pg adapter assumes UTC when reading and writing timestamptz.
    onConnect: (client) => client.query("SET TIME ZONE 'UTC'"),
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

const prisma = new PrismaClient({
    adapter,

    log:
        process.env.NODE_ENV === "development"
            ? ["warn", "error"]
            : ["error"],
});

export default prisma;
