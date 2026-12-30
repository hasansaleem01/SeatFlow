import test from "node:test";

import assert from "node:assert/strict";

import {
    buildSeatLayout,
} from "../../src/utils/seatLayout.utils.js";

const seats = [
    {
        id: "1",
        rowLabel: "A",
        seatNumber: 1,
        category: "STANDARD",
        isActive: true,
    },
    {
        id: "2",
        rowLabel: "A",
        seatNumber: 2,
        category: "STANDARD",
        isActive: false,
    },
    {
        id: "3",
        rowLabel: "B",
        seatNumber: 1,
        category: "PREMIUM",
        isActive: true,
    },
    {
        id: "4",
        rowLabel: "B",
        seatNumber: 2,
        category: "PREMIUM",
        isActive: true,
    },
];

test("Groups seats into correct rows", () => {
    const layout = buildSeatLayout(seats);

    assert.equal(layout.length, 2);
});

test("Each row contains correct seat count", () => {
    const layout = buildSeatLayout(seats);

    assert.equal(layout[0].seats.length, 2);
    assert.equal(layout[1].seats.length, 2);
});

test("Generates correct seat labels", () => {
    const layout = buildSeatLayout(seats);

    assert.equal(layout[0].seats[0].label, "A1");
    assert.equal(layout[1].seats[1].label, "B2");
});

test("Preserves disabled seats", () => {
    const layout = buildSeatLayout(seats);

    assert.equal(
        layout[0].seats[1].isActive,
        false
    );
});

test("Preserves seat categories", () => {
    const layout = buildSeatLayout(seats);

    assert.equal(
        layout[1].seats[0].category,
        "PREMIUM"
    );
});

test("Handles empty seat array", () => {
    const layout = buildSeatLayout([]);

    assert.deepEqual(layout, []);
});