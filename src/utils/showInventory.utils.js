const generateShowInventory = ({
    showId,
    screenId,
    seats,
    prices,
}) => {
    if (!showId || !screenId) {
        throw new Error("Show ID and screen ID are required");
    }

    if (!Array.isArray(seats) || seats.length === 0) {
        throw new Error("Seats are required");
    }

    const inventory = [];
    const seatIds = new Set();

    for (const seat of seats) {
        if (!seat.id || seat.screenId !== screenId) {
            throw new Error("Invalid seat or screen mismatch");
        }

        if (seatIds.has(seat.id)) {
            throw new Error("Duplicate seat detected");
        }

        seatIds.add(seat.id);

        if (seat.isActive !== true) {
            continue;
        }

        const price = prices?.[seat.category];

        if (
            typeof price !== "string" ||
            !/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(price) ||
            /^0(?:\.0{1,2})?$/.test(price)
        ) {
            throw new Error(
                `Invalid price for category ${seat.category}`
            );
        }

        inventory.push({
            showId,
            screenId,
            seatId: seat.id,
            category: seat.category,
            price,
            status: "AVAILABLE",
        });
    }

    if (inventory.length === 0) {
        throw new Error("No active seats available");
    }

    return inventory;
};

export { generateShowInventory };