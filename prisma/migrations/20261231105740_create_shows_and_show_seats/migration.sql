-- Enable GiST support for UUID equality
CREATE EXTENSION IF NOT EXISTS btree_gist;
-- CreateEnum
CREATE TYPE "ShowStatus" AS ENUM ('SCHEDULED', 'CANCELLED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "ShowSeatStatus" AS ENUM ('AVAILABLE', 'LOCKED', 'BOOKED', 'BLOCKED');

-- CreateTable
CREATE TABLE "shows" (
    "id" UUID NOT NULL,
    "movie_id" UUID NOT NULL,
    "screen_id" UUID NOT NULL,
    "language_id" UUID NOT NULL,
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "ends_at" TIMESTAMPTZ(3) NOT NULL,
    "occupied_until" TIMESTAMPTZ(3) NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    "buffer_minutes" INTEGER NOT NULL DEFAULT 15,
    "status" "ShowStatus" NOT NULL DEFAULT 'SCHEDULED',
    "cancellation_reason" VARCHAR(500),
    "cancelled_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "shows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "show_seats" (
    "id" UUID NOT NULL,
    "show_id" UUID NOT NULL,
    "seat_id" UUID NOT NULL,
    "screen_id" UUID NOT NULL,
    "category" "SeatCategory" NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "status" "ShowSeatStatus" NOT NULL DEFAULT 'AVAILABLE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "show_seats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "shows_movie_id_status_starts_at_idx" ON "shows"("movie_id", "status", "starts_at");

-- CreateIndex
CREATE INDEX "shows_screen_id_starts_at_idx" ON "shows"("screen_id", "starts_at");

-- CreateIndex
CREATE INDEX "shows_status_starts_at_idx" ON "shows"("status", "starts_at");

-- CreateIndex
CREATE INDEX "show_seats_show_id_status_idx" ON "show_seats"("show_id", "status");

-- CreateIndex
CREATE INDEX "show_seats_seat_id_idx" ON "show_seats"("seat_id");

-- CreateIndex
CREATE UNIQUE INDEX "show_seats_show_id_seat_id_key" ON "show_seats"("show_id", "seat_id");

-- CreateIndex
CREATE UNIQUE INDEX "shows_id_screen_id_key"
ON "shows"("id", "screen_id");

-- CreateIndex
CREATE UNIQUE INDEX "seats_id_screen_id_key"
ON "seats"("id", "screen_id");

-- AddForeignKey
ALTER TABLE "shows" ADD CONSTRAINT "shows_movie_id_fkey" FOREIGN KEY ("movie_id") REFERENCES "movies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shows" ADD CONSTRAINT "shows_screen_id_fkey" FOREIGN KEY ("screen_id") REFERENCES "screens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shows" ADD CONSTRAINT "shows_language_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "show_seats"
ADD CONSTRAINT "show_seats_show_id_screen_id_fkey"
FOREIGN KEY ("show_id", "screen_id")
REFERENCES "shows"("id", "screen_id")
ON DELETE RESTRICT
ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "show_seats"
ADD CONSTRAINT "show_seats_seat_id_screen_id_fkey"
FOREIGN KEY ("seat_id", "screen_id")
REFERENCES "seats"("id", "screen_id")
ON DELETE RESTRICT
ON UPDATE RESTRICT;

ALTER TABLE "shows"
ADD CONSTRAINT "shows_valid_duration"
CHECK (
    "duration_minutes" BETWEEN 1 AND 1440
);

ALTER TABLE "shows"
ADD CONSTRAINT "shows_valid_buffer"
CHECK (
    "buffer_minutes" BETWEEN 0 AND 120
);

ALTER TABLE "shows"
ADD CONSTRAINT "shows_valid_timing"
CHECK (
    "starts_at" < "ends_at"
    AND "ends_at" <= "occupied_until"
    AND "ends_at" =
        "starts_at"
        + "duration_minutes" * INTERVAL '1 minute'
    AND "occupied_until" =
        "ends_at"
        + "buffer_minutes" * INTERVAL '1 minute'
);

ALTER TABLE "show_seats"
ADD CONSTRAINT "show_seats_valid_price"
CHECK (
    "price" > 0
    AND "price" <> 'NaN'::numeric
);

ALTER TABLE "shows"
ADD CONSTRAINT "shows_valid_cancellation"
CHECK (
    (
        "status" = 'CANCELLED'
        AND "cancelled_at" IS NOT NULL
        AND "cancellation_reason" IS NOT NULL
        AND LENGTH(TRIM("cancellation_reason")) > 0
    )
    OR
    (
        "status" <> 'CANCELLED'
        AND "cancelled_at" IS NULL
        AND "cancellation_reason" IS NULL
    )
);

ALTER TABLE "shows"
ADD CONSTRAINT "shows_no_screen_overlap"
EXCLUDE USING gist (
    "screen_id" WITH =,

    tstzrange(
        "starts_at",
        "occupied_until",
        '[)'
    ) WITH &&
)
WHERE ("status" <> 'CANCELLED');