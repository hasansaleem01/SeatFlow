import test from "node:test";

import assert from "node:assert/strict";

import {
    calculateShowTiming,
    intervalsOverlap,
} from "../../src/utils/showTime.utils.js";

const hour = (value) => {
    return new Date(
        Date.UTC(2027, 0, 15, value)
    );
};

test("Calculates correct movie end time", () => {
    const result = calculateShowTiming({
        startsAt: "2027-01-15T10:00:00Z",
        durationMinutes: 169,
    });

    assert.equal(
        result.endsAt.toISOString(),
        "2027-01-15T12:49:00.000Z"
    );
});

test("Adds default 15-minute buffer", () => {
    const result = calculateShowTiming({
        startsAt: "2027-01-15T10:00:00Z",
        durationMinutes: 169,
    });

    assert.equal(
        result.occupiedUntil.toISOString(),
        "2027-01-15T13:04:00.000Z"
    );
});

test("Supports custom buffer", () => {
    const result = calculateShowTiming({
        startsAt: "2027-01-15T10:00:00Z",
        durationMinutes: 120,
        bufferMinutes: 30,
    });

    assert.equal(
        result.occupiedUntil.toISOString(),
        "2027-01-15T12:30:00.000Z"
    );
});

test("Supports zero buffer", () => {
    const result = calculateShowTiming({
        startsAt: "2027-01-15T10:00:00Z",
        durationMinutes: 120,
        bufferMinutes: 0,
    });

    assert.equal(
        result.endsAt.getTime(),
        result.occupiedUntil.getTime()
    );
});

test("Handles midnight crossing", () => {
    const result = calculateShowTiming({
        startsAt: "2027-01-15T23:00:00Z",
        durationMinutes: 120,
    });

    assert.equal(
        result.endsAt.toISOString(),
        "2027-01-16T01:00:00.000Z"
    );
});

test("Converts IST timestamp correctly", () => {
    const result = calculateShowTiming({
        startsAt: "2027-01-15T10:00:00+05:30",
        durationMinutes: 120,
    });

    assert.equal(
        result.startsAt.toISOString(),
        "2027-01-15T04:30:00.000Z"
    );
});

test("Rejects invalid date", () => {
    assert.throws(() => {
        calculateShowTiming({
            startsAt: "invalid-date",
            durationMinutes: 120,
        });
    }, RangeError);
});

test("Rejects missing timezone", () => {
    assert.throws(() => {
        calculateShowTiming({
            startsAt: "2027-01-15T10:00:00",
            durationMinutes: 120,
        });
    }, RangeError);
});

test("Rejects negative duration", () => {
    assert.throws(() => {
        calculateShowTiming({
            startsAt: "2027-01-15T10:00:00Z",
            durationMinutes: -10,
        });
    }, RangeError);
});

test("Rejects negative buffer", () => {
    assert.throws(() => {
        calculateShowTiming({
            startsAt: "2027-01-15T10:00:00Z",
            durationMinutes: 120,
            bufferMinutes: -5,
        });
    }, RangeError);
});

test("Detects partially overlapping shows", () => {
    assert.equal(
        intervalsOverlap(
            hour(10), hour(13),
            hour(12), hour(15)
        ),
        true
    );
});

test("Detects contained intervals", () => {
    assert.equal(
        intervalsOverlap(
            hour(10), hour(15),
            hour(11), hour(13)
        ),
        true
    );
});

test("Detects identical intervals", () => {
    assert.equal(
        intervalsOverlap(
            hour(10), hour(13),
            hour(10), hour(13)
        ),
        true
    );
});

test("Allows adjacent intervals", () => {
    assert.equal(
        intervalsOverlap(
            hour(10), hour(13),
            hour(13), hour(16)
        ),
        false
    );
});

test("Allows separated intervals", () => {
    assert.equal(
        intervalsOverlap(
            hour(10), hour(13),
            hour(15), hour(18)
        ),
        false
    );
});

test("Rejects reversed intervals", () => {
    assert.throws(() => {
        intervalsOverlap(
            hour(13), hour(10),
            hour(15), hour(18)
        );
    }, RangeError);
});

test("Detects conflict during cleaning buffer", () => {
    const existing = calculateShowTiming({
        startsAt: "2027-01-15T10:00:00Z",
        durationMinutes: 120,
        bufferMinutes: 15,
    });

    const proposed = calculateShowTiming({
        startsAt: "2027-01-15T12:10:00Z",
        durationMinutes: 120,
    });

    assert.equal(
        intervalsOverlap(
            existing.startsAt,
            existing.occupiedUntil,
            proposed.startsAt,
            proposed.occupiedUntil
        ),
        true
    );
});