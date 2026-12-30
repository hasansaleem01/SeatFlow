const buildSeatLayout = (seats) => {
    const rowMap = new Map();

    for (const seat of seats) {
        const {
            id,
            rowLabel,
            seatNumber,
            category,
            isActive,
        } = seat;

        if (!rowMap.has(rowLabel)) {
            rowMap.set(rowLabel, []);
        }

        rowMap.get(rowLabel).push({
            id,
            seatNumber,
            label: `${rowLabel}${seatNumber}`,
            category,
            isActive,
        });
    }

    return Array.from(
        rowMap,
        ([rowLabel, rowSeats]) => ({
            rowLabel,
            seats: rowSeats,
        })
    );
};

export { buildSeatLayout };