const findOwnedSeat = async (
    tx,
    seatId,
    ownerId
) => {
    return tx.seat.findFirst({
        where: {
            id: seatId,

            screen: {
                deletedAt: null,

                theatre: {
                    ownerId,
                    deletedAt: null,
                },
            },
        },

        select: {
            id: true,
            screenId: true,
        },
    });
};

const updateSeatRecord = async (
    tx,
    seatId,
    screenId,
    data
) => {
    return tx.seat.update({
        where: {
            id: seatId,
            screenId,
        },

        data: {
            category: data.category,
            isActive: data.isActive,
        },
    });
};

export {
    findOwnedSeat,
    updateSeatRecord,
};