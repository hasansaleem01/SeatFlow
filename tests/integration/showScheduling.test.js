import "dotenv/config";

import test, {
    before,
    after,
} from "node:test";

import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 4,
});

let movie;
let screenA;
let screenB;

before(async () => {
    const database = await pool.query(
        "SELECT current_database() AS name"
    );

    assert.equal(
        database.rows[0].name,
        "seatflow_dev",
        "Tests must use the development database"
    );

    const movieResult = await pool.query(`
        SELECT
            m.id AS movie_id,
            ml.language_id
        FROM movies m
        JOIN movie_languages ml
            ON m.id = ml.movie_id
        WHERE m.deleted_at IS NULL
        LIMIT 1
    `);

    assert.ok(
        movieResult.rows.length > 0,
        "At least one movie is required"
    );

    movie = movieResult.rows[0];

    const screensResult = await pool.query(`
        SELECT sc.id
        FROM screens sc
        JOIN theatres t
            ON t.id = sc.theatre_id
        WHERE sc.deleted_at IS NULL
        AND sc.is_active = true
        AND t.deleted_at IS NULL
        AND t.status = 'APPROVED'
        AND EXISTS (
            SELECT 1
            FROM seats s
            WHERE s.screen_id = sc.id
            AND s.is_active = true
        )
        ORDER BY sc.id
        LIMIT 2
    `);

    assert.equal(
        screensResult.rows.length,
        2,
        "Two approved screens with seats are required"
    );

    screenA = screensResult.rows[0].id;
    screenB = screensResult.rows[1].id;
});

after(async () => {
    await pool.end();
});

const withRollback = async (callback) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        await callback(client);

    } finally {
        try {
            await client.query("ROLLBACK");
        } finally {
            client.release();
        }
    }
};

const insertShow = async (
    client,
    {
        screenId,
        startsAt,
        durationMinutes = 120,
        bufferMinutes = 15,
    }
) => {
    const showId = randomUUID();

    const result = await client.query(
        `
        INSERT INTO shows (
            id,
            movie_id,
            screen_id,
            language_id,
            starts_at,
            ends_at,
            occupied_until,
            duration_minutes,
            buffer_minutes,
            updated_at
        )
        VALUES (
            $1,
            $2,
            $3,
            $4,
            $5::timestamptz,
            $5::timestamptz
                + $6::integer * INTERVAL '1 minute',
            $5::timestamptz
                + ($6::integer + $7::integer)
                * INTERVAL '1 minute',
            $6,
            $7,
            NOW()
        )
        RETURNING *
        `,
        [
            showId,
            movie.movie_id,
            screenId,
            movie.language_id,
            startsAt,
            durationMinutes,
            bufferMinutes,
        ]
    );

    return result.rows[0];
};

test("Creates a valid show", async () => {
    await withRollback(async (client) => {
        const show = await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        assert.ok(show.id);

        assert.equal(
            show.status,
            "SCHEDULED"
        );

        assert.equal(
            show.ends_at.toISOString(),
            "2099-01-15T12:00:00.000Z"
        );

        assert.equal(
            show.occupied_until.toISOString(),
            "2099-01-15T12:15:00.000Z"
        );
    });
});
test("Rejects overlapping shows", async () => {
    await withRollback(async (client) => {
        await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        await assert.rejects(
            insertShow(client, {
                screenId: screenA,
                startsAt: "2099-01-15T11:00:00Z",
            }),

            {
                code: "23P01",
                constraint: "shows_no_screen_overlap",
            }
        );
    });
});
test("Allows adjacent shows", async () => {
    await withRollback(async (client) => {
        await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        const secondShow = await insertShow(
            client,
            {
                screenId: screenA,
                startsAt: "2099-01-15T12:15:00Z",
            }
        );

        assert.ok(secondShow.id);
    });
});
test("Allows simultaneous shows on different screens", async () => {
    await withRollback(async (client) => {
        const firstShow = await insertShow(
            client,
            {
                screenId: screenA,
                startsAt: "2099-01-15T10:00:00Z",
            }
        );

        const secondShow = await insertShow(
            client,
            {
                screenId: screenB,
                startsAt: "2099-01-15T10:00:00Z",
            }
        );

        assert.notEqual(
            firstShow.screen_id,
            secondShow.screen_id
        );
    });
});
test("Rejects shows during cleaning buffer", async () => {
    await withRollback(async (client) => {
        await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        await assert.rejects(
            insertShow(client, {
                screenId: screenA,
                startsAt: "2099-01-15T12:10:00Z",
            }),

            {
                code: "23P01",
                constraint: "shows_no_screen_overlap",
            }
        );
    });
});
test("Allows scheduling after cancellation", async () => {
    await withRollback(async (client) => {
        const firstShow = await insertShow(
            client,
            {
                screenId: screenA,
                startsAt: "2099-01-15T10:00:00Z",
            }
        );

        await client.query(
            `
            UPDATE shows
            SET status = 'CANCELLED',
                cancelled_at = NOW(),
                cancellation_reason = 'Testing cancellation',
                updated_at = NOW()
            WHERE id = $1
            `,
            [firstShow.id]
        );

        const replacementShow = await insertShow(
            client,
            {
                screenId: screenA,
                startsAt: "2099-01-15T10:00:00Z",
            }
        );

        assert.ok(replacementShow.id);
    });
});

test("Rejects cancellation with a blank reason", async () => {
    await withRollback(async (client) => {
        const show = await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        await assert.rejects(
            client.query(
                `
                UPDATE shows
                SET status = 'CANCELLED',
                    cancelled_at = NOW(),
                    cancellation_reason = '   ',
                    updated_at = NOW()
                WHERE id = $1
                `,
                [show.id]
            ),
            {
                code: "23514",
                constraint: "shows_valid_cancellation",
            }
        );
    });
});

test("Rejects zero movie duration", async () => {
    await withRollback(async (client) => {
        await assert.rejects(
            insertShow(client, {
                screenId: screenA,
                startsAt: "2099-01-15T10:00:00Z",
                durationMinutes: 0,
            }),

            {
                code: "23514",
            }
        );
    });
});

test("Rejects a cleaning buffer longer than 120 minutes", async () => {
    await withRollback(async (client) => {
        await assert.rejects(
            insertShow(client, {
                screenId: screenA,
                startsAt: "2099-01-15T10:00:00Z",
                bufferMinutes: 121,
            }),

            {
                code: "23514",
                constraint: "shows_valid_buffer",
            }
        );
    });
});

test("Rejects inconsistent show timing", async () => {
    await withRollback(async (client) => {
        const show = await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        await assert.rejects(
            client.query(
                `
                UPDATE shows
                SET ends_at =
                    ends_at + INTERVAL '5 minutes'
                WHERE id = $1
                `,
                [show.id]
            ),

            {
                code: "23514",
                constraint: "shows_valid_timing",
            }
        );
    });
});
const getPhysicalSeat = async (
    client,
    screenId
) => {
    const result = await client.query(
        `
        SELECT id, category
        FROM seats
        WHERE screen_id = $1
        AND is_active = true
        ORDER BY row_label, seat_number
        LIMIT 1
        `,
        [screenId]
    );

    assert.ok(
        result.rows.length,
        "Physical seat required"
    );

    return result.rows[0];
};
const insertShowSeat = async (
    client,
    {
        showId,
        screenId,
        seat,
        price = "200.00",
    }
) => {
    const result = await client.query(
        `
        INSERT INTO show_seats (
            id,
            show_id,
            screen_id,
            seat_id,
            category,
            price,
            updated_at
        )
        VALUES (
            $1, $2, $3, $4, $5, $6, NOW()
        )
        RETURNING *
        `,
        [
            randomUUID(),
            showId,
            screenId,
            seat.id,
            seat.category,
            price,
        ]
    );

    return result.rows[0];
};
test("Rejects negative ticket prices", async () => {
    await withRollback(async (client) => {
        const show = await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        const seat = await getPhysicalSeat(
            client,
            screenA
        );

        await assert.rejects(
            insertShowSeat(client, {
                showId: show.id,
                screenId: screenA,
                seat,
                price: "-100.00",
            }),

            {
                code: "23514",
                constraint: "show_seats_valid_price",
            }
        );
    });
});

test("Rejects seats from another screen", async () => {
    await withRollback(async (client) => {
        const show = await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        const wrongSeat = await getPhysicalSeat(
            client,
            screenB
        );

        await assert.rejects(
            insertShowSeat(client, {
                showId: show.id,
                screenId: screenA,
                seat: wrongSeat,
            }),

            {
                code: "23503",
                constraint:
                    "show_seats_seat_id_screen_id_fkey",
            }
        );
    });
});

test("Rejects duplicate show seats", async () => {
    await withRollback(async (client) => {
        const show = await insertShow(client, {
            screenId: screenA,
            startsAt: "2099-01-15T10:00:00Z",
        });

        const seat = await getPhysicalSeat(
            client,
            screenA
        );

        await insertShowSeat(client, {
            showId: show.id,
            screenId: screenA,
            seat,
        });

        await assert.rejects(
            insertShowSeat(client, {
                showId: show.id,
                screenId: screenA,
                seat,
            }),

            {
                code: "23505",
                constraint:
                    "show_seats_show_id_seat_id_key",
            }
        );
    });
});

test(
    "Prevents concurrent overlapping shows",
    { timeout: 15000 },

    async () => {
        const clientA = await pool.connect();

        let clientB;
        let firstShow;
        let secondAttempt;

        try {
            clientB = await pool.connect();

            await clientA.query("BEGIN");
            await clientB.query("BEGIN");

            await clientB.query(
                "SET LOCAL statement_timeout = '8s'"
            );

            firstShow = await insertShow(clientA, {
                screenId: screenA,
                startsAt: "2099-01-16T10:00:00Z",
            });

            const pidResult = await clientB.query(
                "SELECT pg_backend_pid() AS pid"
            );

            const pidB = pidResult.rows[0].pid;

            secondAttempt = insertShow(clientB, {
                screenId: screenA,
                startsAt: "2099-01-16T11:00:00Z",
            }).then(
                (show) => ({ show }),
                (error) => ({ error })
            );

            let isBlocked = false;

            const deadline = Date.now() + 4000;

            while (Date.now() < deadline) {
                const result = await clientA.query(
                    `
                    SELECT pg_backend_pid() =
                        ANY(pg_blocking_pids($1))
                        AS blocked
                    `,
                    [pidB]
                );

                if (result.rows[0].blocked) {
                    isBlocked = true;
                    break;
                }

                await new Promise(
                    (resolve) => setTimeout(resolve, 25)
                );
            }

            assert.equal(
                isBlocked,
                true,
                "Transaction B should wait for A"
            );

            await clientA.query("COMMIT");

            const result = await secondAttempt;

            assert.equal(
                result.error?.code,
                "23P01"
            );

            assert.equal(
                result.error?.constraint,
                "shows_no_screen_overlap"
            );

            await clientB.query("ROLLBACK");

            const verification = await clientA.query(
                `
                SELECT COUNT(*)::integer AS total
                FROM shows
                WHERE id = $1
                `,
                [firstShow.id]
            );

            assert.equal(
                verification.rows[0].total,
                1
            );

        } finally {
            try {
                await clientA.query("ROLLBACK");

                if (secondAttempt) {
                    await secondAttempt;
                }

                if (clientB) {
                    await clientB.query("ROLLBACK");
                }

                if (firstShow) {
                    await clientA.query(
                        "DELETE FROM shows WHERE id = $1",
                        [firstShow.id]
                    );
                }
            } finally {
                clientA.release();
                clientB?.release();
            }
        }
    }
);

