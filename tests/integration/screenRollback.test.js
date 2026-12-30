import test from "node:test";

import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import prisma from "../../src/config/database.js";

import {
    createScreenRecord,
    createSeatRecords,
} from "../../src/modules/screens/screen.repository.js";

test("Screen creation rolls back if seat insertion fails", async () => {
    try {
        const [database] = await prisma.$queryRaw`
            SELECT current_database() AS name
        `;

        assert.equal(database.name, "seatflow_dev");

        const theatre = await prisma.theatre.findFirst({
            where: {
                status: "APPROVED",
                deletedAt: null,
            },
        });

        assert.ok(theatre, "Approved theatre required");

        const screenName = `Rollback Test ${randomUUID()}`;

        let screenId;

        await assert.rejects(
            prisma.$transaction(async (tx) => {
                const screen = await createScreenRecord(
                    tx,
                    theatre.id,
                    {
                        name: screenName,
                        rows: 2,
                        seatsPerRow: 2,
                    }
                );

                screenId = screen.id;

                const duplicateSeats = [
                    {
                        rowLabel: "A",
                        seatNumber: 1,
                        category: "STANDARD",
                    },
                    {
                        rowLabel: "A",
                        seatNumber: 1,
                        category: "STANDARD",
                    },
                ];

                await createSeatRecords(
                    tx,
                    screen.id,
                    duplicateSeats
                );

                throw new Error(
                    "Duplicate seats were unexpectedly accepted"
                );
            }),

            (error) => error.code === "P2002"
        );

        assert.ok(screenId);

        const screenAfterRollback =
            await prisma.screen.findUnique({
                where: {
                    id: screenId,
                },
            });

        assert.equal(screenAfterRollback, null);

        const seatCount = await prisma.seat.count({
            where: {
                screenId,
            },
        });

        assert.equal(seatCount, 0);

    } finally {
        await prisma.$disconnect();
    }
});