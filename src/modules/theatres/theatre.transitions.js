import { TheatreStatus } from "@prisma/client";

const allowedAdminTransitions = {
    [TheatreStatus.PENDING]: [
        TheatreStatus.APPROVED,
        TheatreStatus.REJECTED,
    ],

    [TheatreStatus.APPROVED]: [
        TheatreStatus.SUSPENDED,
    ],

    [TheatreStatus.REJECTED]: [],

    [TheatreStatus.SUSPENDED]: [
        TheatreStatus.APPROVED,
    ],
};

const canTransition = (
    currentStatus,
    newStatus
) => {
    return allowedAdminTransitions[
        currentStatus
    ]?.includes(newStatus) ?? false;
};

export {
    canTransition,
};