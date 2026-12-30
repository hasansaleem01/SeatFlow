import { SeatCategory } from "@prisma/client";

const generateSeats = ({
    rows,
    seatsPerRow,
    rowCategories = {},
}) => {
    if (
        !Number.isInteger(rows) ||
        rows < 1 ||
        rows > 26
    ) {
        throw new RangeError(
            "Rows must be between 1 and 26"
        );
    }

    if (
        !Number.isInteger(seatsPerRow) ||
        seatsPerRow < 1 ||
        seatsPerRow > 50
    ) {
        throw new RangeError(
            "Seats per row must be between 1 and 50"
        );
    }

    if (
        !rowCategories ||
        typeof rowCategories !== "object" ||
        Array.isArray(rowCategories)
    ) {
        throw new TypeError(
            "Row categories must be an object"
        );
    }

    const validCategories = new Set(
        Object.values(SeatCategory)
    );

    for (const [row, category] of Object.entries(
        rowCategories
    )) {
        if (
            !/^[A-Z]$/.test(row) ||
            row.charCodeAt(0) - 65 >= rows
        ) {
            throw new RangeError(
                `Invalid row label: ${row}`
            );
        }

        if (!validCategories.has(category)) {
            throw new RangeError(
                `Invalid seat category: ${category}`
            );
        }
    }

    const seats = [];

    for (let i = 0; i < rows; i++) {
        const rowLabel = String.fromCharCode(65 + i);

        const category =
            rowCategories[rowLabel] ??
            SeatCategory.STANDARD;

        for (
            let seatNumber = 1;
            seatNumber <= seatsPerRow;
            seatNumber++
        ) {
            seats.push({
                rowLabel,
                seatNumber,
                category,
            });
        }
    }

    return seats;
};

export { generateSeats };