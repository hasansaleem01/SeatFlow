import "dotenv/config";
import assert from "node:assert/strict";
import { test } from "node:test";

test("Prisma preserves instants when PostgreSQL defaults to Asia/Kolkata", {
    skip: !process.env.DATABASE_URL && "Requires DATABASE_URL",
}, async (t) => {
    const original = process.env.DATABASE_URL;
    const url = new URL(original);
    const options = url.searchParams.get("options") || "";
    url.searchParams.set("options", `${options} -c timezone=Asia/Kolkata`.trim());
    process.env.DATABASE_URL = url.toString();
    t.after(() => { process.env.DATABASE_URL = original; });

    const { default: prisma } = await import("../../src/config/database.js");
    t.after(() => prisma.$disconnect());

    // Compare each direction independently. Opposite offsets can cancel on a round trip.
    const instant = new Date("2026-01-01T00:15:00.123Z");
    const [row] = await prisma.$queryRaw`
        SELECT
            TIMESTAMPTZ '2026-01-01 05:45:00.123+05:30' AS "readTime",
            (EXTRACT(EPOCH FROM ${instant}::timestamptz) * 1000)::bigint AS "writeMs"
    `;

    assert.equal(row.readTime.toISOString(), instant.toISOString());
    assert.equal(row.writeMs, BigInt(instant.getTime()));
});
