import test from "node:test";
import assert from "node:assert/strict";

import {
    generateSeats,
} from "../../src/utils/seatGenerator.utils.js";

test("Generates correct number of seats", () => {
    const seats = generateSeats({
        rows: 10,
        seatsPerRow: 12,
    });

    assert.equal(seats.length, 120);
});

test("Generates correct first seat", () => {
    const seats = generateSeats({
        rows: 3,
        seatsPerRow: 4,
    });

    assert.deepEqual(seats[0], {
        rowLabel: "A",
        seatNumber: 1,
        category: "STANDARD",
    });
});

test("Generates correct last seat", () => {
    const seats = generateSeats({
        rows: 3,
        seatsPerRow: 4,
    });

    assert.deepEqual(seats.at(-1), {
        rowLabel: "C",
        seatNumber: 4,
        category: "STANDARD",
    });
});

test("Assigns custom row categories", () => {
    const seats = generateSeats({
        rows: 3,
        seatsPerRow: 2,

        rowCategories: {
            A: "STANDARD",
            B: "PREMIUM",
            C: "RECLINER",
        },
    });

    assert.equal(seats[0].category, "STANDARD");
    assert.equal(seats[2].category, "PREMIUM");
    assert.equal(seats[4].category, "RECLINER");
});

test("Defaults unspecified rows to STANDARD", () => {
    const seats = generateSeats({
        rows: 2,
        seatsPerRow: 2,

        rowCategories: {
            A: "PREMIUM",
        },
    });

    assert.equal(seats[2].category, "STANDARD");
});

test("Rejects zero rows", () => {
    assert.throws(() => {
        generateSeats({
            rows: 0,
            seatsPerRow: 10,
        });
    }, RangeError);
});

test("Rejects more than 26 rows", () => {
    assert.throws(() => {
        generateSeats({
            rows: 27,
            seatsPerRow: 10,
        });
    }, RangeError);
});

test("Rejects more than 50 seats per row", () => {
    assert.throws(() => {
        generateSeats({
            rows: 10,
            seatsPerRow: 51,
        });
    }, RangeError);
});

test("Rejects invalid seat categories", () => {
    assert.throws(() => {
        generateSeats({
            rows: 3,
            seatsPerRow: 10,

            rowCategories: {
                A: "VIP",
            },
        });
    }, RangeError);
});

test("Rejects nonexistent row labels", () => {
    assert.throws(() => {
        generateSeats({
            rows: 3,
            seatsPerRow: 10,

            rowCategories: {
                D: "PREMIUM",
            },
        });
    }, RangeError);
});

test("Generates maximum screen capacity", () => {
    const seats = generateSeats({
        rows: 26,
        seatsPerRow: 50,
    });

    assert.equal(seats.length, 1300);
    assert.equal(seats.at(-1).rowLabel, "Z");
    assert.equal(seats.at(-1).seatNumber, 50);
});

test("Does not generate duplicate seats", () => {
    const seats = generateSeats({
        rows: 10,
        seatsPerRow: 12,
    });

    const uniqueSeats = new Set(
        seats.map(
            (seat) =>
                `${seat.rowLabel}${seat.seatNumber}`
        )
    );

    assert.equal(uniqueSeats.size, seats.length);
});