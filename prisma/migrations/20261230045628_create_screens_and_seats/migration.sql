-- CreateEnum
CREATE TYPE "SeatCategory" AS ENUM ('STANDARD', 'PREMIUM', 'RECLINER');

-- CreateTable
CREATE TABLE "screens" (
    "id" UUID NOT NULL,
    "theatre_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "rows" INTEGER NOT NULL,
    "seats_per_row" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "screens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "seats" (
    "id" UUID NOT NULL,
    "screen_id" UUID NOT NULL,
    "row_label" VARCHAR(3) NOT NULL,
    "seat_number" INTEGER NOT NULL,
    "category" "SeatCategory" NOT NULL DEFAULT 'STANDARD',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "seats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "screens_theatre_id_deleted_at_idx" ON "screens"("theatre_id", "deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "seats_screen_id_row_label_seat_number_key" ON "seats"("screen_id", "row_label", "seat_number");

-- AddForeignKey
ALTER TABLE "screens" ADD CONSTRAINT "screens_theatre_id_fkey" FOREIGN KEY ("theatre_id") REFERENCES "theatres"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seats" ADD CONSTRAINT "seats_screen_id_fkey" FOREIGN KEY ("screen_id") REFERENCES "screens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Validate screen row count
ALTER TABLE "screens"
ADD CONSTRAINT "screens_valid_rows"
CHECK ("rows" BETWEEN 1 AND 26);

-- Validate seats per row
ALTER TABLE "screens"
ADD CONSTRAINT "screens_valid_seats_per_row"
CHECK ("seats_per_row" BETWEEN 1 AND 50);

-- Prevent empty screen names
ALTER TABLE "screens"
ADD CONSTRAINT "screens_valid_name"
CHECK (LENGTH(TRIM("name")) > 0);

-- Validate seat numbers
ALTER TABLE "seats"
ADD CONSTRAINT "seats_valid_seat_number"
CHECK ("seat_number" BETWEEN 1 AND 50);

-- Validate uppercase row labels
ALTER TABLE "seats"
ADD CONSTRAINT "seats_valid_row_label"
CHECK ("row_label" ~ '^[A-Z]$');

-- Prevent duplicate non-deleted screen names
CREATE UNIQUE INDEX "screens_unique_active_name"
ON "screens" ("theatre_id", LOWER(TRIM("name")))
WHERE "deleted_at" IS NULL;