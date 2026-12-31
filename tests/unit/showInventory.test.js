import test from "node:test";
import assert from "node:assert/strict";

import {
    generateShowInventory,
} from "../../src/utils/showInventory.utils.js";

const prices = {
    STANDARD: "150.00",
    PREMIUM: "250.00",
    RECLINER: "400.00",
};

const createSeat = (
    id,
    category = "STANDARD",
    isActive = true
) => ({
    id,
    screenId: "screen-1",
    category,
    isActive,
});

const generate = (seats, customPrices = prices) => {
    return generateShowInventory({
        showId: "show-1",
        screenId: "screen-1",
        seats,
        prices: customPrices,
    });
};

// Test 1
test("Generates correct inventory count", () => {
    const seats = [
        createSeat("seat-1"),
        createSeat("seat-2"),
        createSeat("seat-3"),
    ];

    const inventory = generate(seats);

    assert.equal(inventory.length, 3);
});

// Test 2
test("Assigns correct category prices", () => {
    const inventory = generate([
        createSeat("seat-1", "STANDARD"),
        createSeat("seat-2", "PREMIUM"),
        createSeat("seat-3", "RECLINER"),
    ]);

    assert.equal(inventory[0].price, "150.00");
    assert.equal(inventory[1].price, "250.00");
    assert.equal(inventory[2].price, "400.00");
});

// Test 3
test("Excludes inactive seats", () => {
    const inventory = generate([
        createSeat("seat-1"),
        createSeat("seat-2", "PREMIUM", false),
    ]);

    assert.equal(inventory.length, 1);
    assert.equal(inventory[0].seatId, "seat-1");
});

// Test 4
test("All generated seats are AVAILABLE", () => {
    const inventory = generate([
        createSeat("seat-1"),
        createSeat("seat-2"),
    ]);

    assert.ok(
        inventory.every(
            (seat) => seat.status === "AVAILABLE"
        )
    );
});

// Test 5
test("Rejects duplicate seats", () => {
    assert.throws(
        () => generate([
            createSeat("seat-1"),
            createSeat("seat-1"),
        ]),
        /Duplicate seat detected/
    );
});

// Test 6
test("Rejects seats from another screen", () => {
    const seat = createSeat("seat-1");

    seat.screenId = "screen-2";

    assert.throws(
        () => generate([seat]),
        /screen mismatch/
    );
});

// Test 7
test("Rejects empty seat array", () => {
    assert.throws(
        () => generate([]),
        /Seats are required/
    );
});

// Test 8
test("Rejects missing category price", () => {
    assert.throws(
        () => generate(
            [createSeat("seat-1", "PREMIUM")],
            { STANDARD: "150.00" }
        ),
        /Invalid price/
    );
});

// Test 9
test("Rejects negative prices", () => {
    assert.throws(
        () => generate(
            [createSeat("seat-1")],
            { STANDARD: "-150.00" }
        ),
        /Invalid price/
    );
});

// Test 10
test("Rejects zero prices", () => {
    assert.throws(
        () => generate(
            [createSeat("seat-1")],
            { STANDARD: "0.00" }
        ),
        /Invalid price/
    );
});

// Test 11
test("Rejects excessive decimal precision", () => {
    assert.throws(
        () => generate(
            [createSeat("seat-1")],
            { STANDARD: "150.999" }
        ),
        /Invalid price/
    );
});

// Test 12
test("Rejects numeric prices", () => {
    assert.throws(
        () => generate(
            [createSeat("seat-1")],
            { STANDARD: 150 }
        ),
        /Invalid price/
    );
});

// Test 13
test("Rejects completely inactive screens", () => {
    assert.throws(
        () => generate([
            createSeat("seat-1", "STANDARD", false),
            createSeat("seat-2", "PREMIUM", false),
        ]),
        /No active seats available/
    );
});

// Test 14
test("Generates maximum screen inventory", () => {
    const seats = Array.from(
        { length: 1300 },
        (_, index) => createSeat(`seat-${index}`)
    );

    const inventory = generate(seats);

    assert.equal(inventory.length, 1300);

    const uniqueIds = new Set(
        inventory.map((seat) => seat.seatId)
    );

    assert.equal(uniqueIds.size, 1300);
});

// Test 15
test("Preserves inventory snapshot", () => {
    const seat = createSeat("seat-1");

    const customPrices = { ...prices };

    const inventory = generate([seat], customPrices);

    seat.category = "PREMIUM";
    customPrices.STANDARD = "999.00";

    assert.equal(inventory[0].category, "STANDARD");
    assert.equal(inventory[0].price, "150.00");
});

// Test 16
test("Assigns correct show and screen IDs", () => {
    const inventory = generate([
        createSeat("seat-1"),
    ]);

    assert.deepEqual(inventory[0], {
        showId: "show-1",
        screenId: "screen-1",
        seatId: "seat-1",
        category: "STANDARD",
        price: "150.00",
        status: "AVAILABLE",
    });
});