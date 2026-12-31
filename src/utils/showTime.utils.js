const MINUTE_IN_MS = 60 * 1000;

const DEFAULT_BUFFER_MINUTES = 15;

const calculateShowTiming = ({
    startsAt,
    durationMinutes,
    bufferMinutes = DEFAULT_BUFFER_MINUTES,
}) => {
    const start = new Date(startsAt);

    if (
        typeof startsAt !== "string" ||
        !/(Z|[+-]\d{2}:\d{2})$/.test(startsAt) ||
        Number.isNaN(start.getTime())
    ) {
        throw new RangeError(
            "Invalid show start time or missing timezone"
        );
    }

    if (
        !Number.isInteger(durationMinutes) ||
        durationMinutes < 1 ||
        durationMinutes > 1440
    ) {
        throw new RangeError(
            "Invalid movie duration"
        );
    }

    if (
        !Number.isInteger(bufferMinutes) ||
        bufferMinutes < 0 ||
        bufferMinutes > 120
    ) {
        throw new RangeError(
            "Invalid buffer duration"
        );
    }

    const endsAt = new Date(
        start.getTime() +
        durationMinutes * MINUTE_IN_MS
    );

    const occupiedUntil = new Date(
        endsAt.getTime() +
        bufferMinutes * MINUTE_IN_MS
    );

    return {
        startsAt: start,
        endsAt,
        occupiedUntil,
    };
};

const intervalsOverlap = (
    startA,
    endA,
    startB,
    endB
) => {
    const dates = [
        startA,
        endA,
        startB,
        endB,
    ];

    for (const date of dates) {
        if (
            !(date instanceof Date) ||
            Number.isNaN(date.getTime())
        ) {
            throw new TypeError(
                "All interval values must be valid dates"
            );
        }
    }

    if (startA >= endA || startB >= endB) {
        throw new RangeError(
            "Interval end must be after start"
        );
    }

    return startA < endB && startB < endA;
};

export {
    calculateShowTiming,
    intervalsOverlap,
    DEFAULT_BUFFER_MINUTES,
};