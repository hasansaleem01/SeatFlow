import test from "node:test";
import assert from "node:assert/strict";

import {
    createShowSchema,
} from "../../src/modules/shows/show.validator.js";

const validData = () => ({
    movieId: "550e8400-e29b-41d4-a716-446655440000",

    screenId: "550e8400-e29b-41d4-a716-446655440001",

    languageId: "550e8400-e29b-41d4-a716-446655440002",

    startsAt: new Date(
        Date.now() + 86400000
    ).toISOString(),

    bufferMinutes: 15,

    prices: {
        STANDARD: "150.00",
        PREMIUM: "250.00",
        RECLINER: "400.00",
    },
});

test("Accepts valid show data", () => {
    const result = createShowSchema.safeParse(
        validData()
    );

    assert.equal(result.success, true);
});

test("Rejects invalid movie ID", () => {
    const data = validData();

    data.movieId = "invalid";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects invalid screen ID", () => {
    const data = validData();

    data.screenId = "invalid";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects invalid language ID", () => {
    const data = validData();

    data.languageId = "invalid";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects past shows", () => {
    const data = validData();

    data.startsAt = "2020-01-01T10:00:00Z";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects timestamps without timezone", () => {
    const data = validData();

    data.startsAt = "2099-01-01T10:00:00";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Accepts Indian timezone offset", () => {
    const data = validData();

    data.startsAt = "2099-01-01T10:00:00+05:30";

    assert.equal(
        createShowSchema.safeParse(data).success,
        true
    );
});

test("Defaults buffer to 15 minutes", () => {
    const data = validData();

    delete data.bufferMinutes;

    const result = createShowSchema.parse(data);

    assert.equal(result.bufferMinutes, 15);
});

test("Rejects negative buffer", () => {
    const data = validData();

    data.bufferMinutes = -1;

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects buffer exceeding 120 minutes", () => {
    const data = validData();

    data.bufferMinutes = 121;

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects missing pricing category", () => {
    const data = validData();

    delete data.prices.PREMIUM;

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects additional pricing category", () => {
    const data = validData();

    data.prices.VIP = "500.00";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects zero price", () => {
    const data = validData();

    data.prices.STANDARD = "0.00";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects excessive decimal precision", () => {
    const data = validData();

    data.prices.STANDARD = "100.999";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects client supplied show status", () => {
    const data = validData();

    data.status = "COMPLETED";

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});

test("Rejects client supplied duration", () => {
    const data = validData();

    data.durationMinutes = 5;

    assert.equal(
        createShowSchema.safeParse(data).success,
        false
    );
});