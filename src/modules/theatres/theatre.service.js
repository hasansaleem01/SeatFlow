import {
    ApiError,
} from "../../utils/ApiError.utils.js";

import {
    findAllActiveCities,
    findActiveCityById,
    createTheatreRecord,
    findTheatresByOwner,
    findOwnedTheatre,
    updateOwnedTheatre,
    softDeleteOwnedTheatre,
    findPendingTheatres,
    findTheatreForReview,
    updateTheatreStatusRecord,
    findPublicTheatres,
countPublicTheatres,
findPublicTheatreById,
} from "./theatre.repository.js";

import {
    canTransition,
} from "./theatre.transitions.js";

const getAllCities = async () => {
    return findAllActiveCities();
};

const validateCity = async (cityId) => {
    const city = await findActiveCityById(cityId);

    if (!city) {
        throw new ApiError(
            400,
            "City does not exist or is inactive",
            "INVALID_CITY"
        );
    }
};

const createTheatre = async (ownerId, data) => {
    await validateCity(data.cityId);

    return createTheatreRecord(ownerId, data);
};

const getMyTheatres = async (ownerId) => {
    return findTheatresByOwner(ownerId);
};

const verifyTheatreOwnership = async (
    theatreId,
    ownerId
) => {
    const theatre = await findOwnedTheatre(
        theatreId,
        ownerId
    );

    if (!theatre) {
        throw new ApiError(
            404,
            "Theatre not found",
            "THEATRE_NOT_FOUND"
        );
    }

    if (theatre.status === "SUSPENDED") {
        throw new ApiError(
            403,
            "Suspended theatres cannot be modified",
            "THEATRE_SUSPENDED"
        );
    }

    return theatre;
};

const updateTheatre = async (
    theatreId,
    ownerId,
    data
) => {
    await verifyTheatreOwnership(
        theatreId,
        ownerId
    );

    if (data.cityId !== undefined) {
        await validateCity(data.cityId);
    }

    const result = await updateOwnedTheatre(
        theatreId,
        ownerId,
        data
    );

    if (result.count !== 1) {
        throw new ApiError(
            409,
            "Theatre state changed. Please retry",
            "THEATRE_UPDATE_CONFLICT"
        );
    }

    return findOwnedTheatre(theatreId, ownerId);
};

const deleteTheatre = async (
    theatreId,
    ownerId
) => {
    await verifyTheatreOwnership(
        theatreId,
        ownerId
    );

    const result = await softDeleteOwnedTheatre(
        theatreId,
        ownerId
    );

    if (result.count !== 1) {
        throw new ApiError(
            409,
            "Theatre state changed. Please retry",
            "THEATRE_DELETE_CONFLICT"
        );
    }
};

const getPendingTheatres = async () => {
    return findPendingTheatres();
};

const changeTheatreStatus = async (
    theatreId,
    data
) => {
    const theatre = await findTheatreForReview(
        theatreId
    );

    if (!theatre) {
        throw new ApiError(
            404,
            "Theatre not found",
            "THEATRE_NOT_FOUND"
        );
    }

    const expectedUpdatedAt = new Date(
        data.updatedAt
    );

    if (
        theatre.updatedAt.getTime() !==
        expectedUpdatedAt.getTime()
    ) {
        throw new ApiError(
            409,
            "Theatre details changed. Please review again",
            "STALE_THEATRE_REVIEW"
        );
    }

    const isAllowed = canTransition(
        theatre.status,
        data.status
    );

    if (!isAllowed) {
        throw new ApiError(
            409,
            `Cannot change theatre status from ${theatre.status} to ${data.status}`,
            "INVALID_STATUS_TRANSITION"
        );
    }

    const result = await updateTheatreStatusRecord({
        theatreId,

        currentStatus: theatre.status,

        newStatus: data.status,

        rejectionReason: data.rejectionReason,

        expectedUpdatedAt,
    });

    if (result.count !== 1) {
        throw new ApiError(
            409,
            "Theatre changed during review. Please retry",
            "THEATRE_STATUS_CONFLICT"
        );
    }

    return {
        theatreId,
        previousStatus: theatre.status,
        currentStatus: data.status,
    };
};

const getPublicTheatres = async (query) => {
    const {
        page,
        limit,
        search,
        city,
    } = query;

    const where = {
        status: "APPROVED",

        deletedAt: null,

        city: {
            isActive: true,

            ...(city && {
                slug: city,
            }),
        },
    };

    if (search) {
        const escapedSearch = search.replace(
            /[\\%_]/g,
            "\\$&"
        );

        where.name = {
            contains: escapedSearch,
            mode: "insensitive",
        };
    }

    const skip = (page - 1) * limit;

    const [theatres, totalTheatres] =
        await Promise.all([
            findPublicTheatres({
                where,
                skip,
                take: limit,
            }),

            countPublicTheatres(where),
        ]);

    const totalPages = Math.ceil(
        totalTheatres / limit
    );

    return {
        theatres,

        pagination: {
            currentPage: page,
            pageSize: limit,
            totalTheatres,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage:
                page > 1 && totalPages > 0,
        },
    };
};

const getPublicTheatreById = async (theatreId) => {
    const theatre = await findPublicTheatreById(
        theatreId
    );

    if (!theatre) {
        throw new ApiError(
            404,
            "Theatre not found",
            "THEATRE_NOT_FOUND"
        );
    }

    return theatre;
};

export {
    getAllCities,
    createTheatre,
    getMyTheatres,
    updateTheatre,
    deleteTheatre,
    getPendingTheatres,
    changeTheatreStatus,
    getPublicTheatres,
    getPublicTheatreById,
};