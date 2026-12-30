const findAndLockTheatre = async (
    tx,
    theatreId,
    ownerId
) => {
    const theatres = await tx.$queryRaw`
        SELECT id, status
        FROM theatres
        WHERE id = ${theatreId}::uuid
        AND owner_id = ${ownerId}::uuid
        AND deleted_at IS NULL
        FOR SHARE
    `;

    return theatres[0] ?? null;
};

const createScreenRecord = async (
    tx,
    theatreId,
    data
) => {
    return tx.screen.create({
        data: {
            theatreId,
            name: data.name,
            rows: data.rows,
            seatsPerRow: data.seatsPerRow,
        },
    });
};

const createSeatRecords = async (
    tx,
    screenId,
    seats
) => {
    return tx.seat.createMany({
        data: seats.map((seat) => ({
            screenId,
            rowLabel: seat.rowLabel,
            seatNumber: seat.seatNumber,
            category: seat.category,
        })),
    });
};

export {
    findAndLockTheatre,
    createScreenRecord,
    createSeatRecords,
};