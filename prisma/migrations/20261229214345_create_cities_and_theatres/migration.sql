-- CreateEnum
CREATE TYPE "TheatreStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');

-- CreateTable
CREATE TABLE "cities" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "state" VARCHAR(100) NOT NULL,
    "country" VARCHAR(100) NOT NULL DEFAULT 'India',
    "slug" VARCHAR(150) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "theatres" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "address" VARCHAR(500) NOT NULL,
    "postal_code" VARCHAR(10) NOT NULL,
    "owner_id" UUID NOT NULL,
    "city_id" UUID NOT NULL,
    "status" "TheatreStatus" NOT NULL DEFAULT 'PENDING',
    "rejection_reason" VARCHAR(500),
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "theatres_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cities_slug_key" ON "cities"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "cities_name_state_country_key" ON "cities"("name", "state", "country");

-- CreateIndex
CREATE INDEX "theatres_owner_id_deleted_at_idx" ON "theatres"("owner_id", "deleted_at");

-- CreateIndex
CREATE INDEX "theatres_city_id_status_deleted_at_idx" ON "theatres"("city_id", "status", "deleted_at");

-- CreateIndex
CREATE INDEX "theatres_status_deleted_at_idx" ON "theatres"("status", "deleted_at");

-- AddForeignKey
ALTER TABLE "theatres" ADD CONSTRAINT "theatres_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "theatres" ADD CONSTRAINT "theatres_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Validate Indian postal codes
ALTER TABLE "theatres"
ADD CONSTRAINT "theatres_valid_postal_code"
CHECK ("postal_code" ~ '^[1-9][0-9]{5}$');

-- Enforce rejection reason consistency
ALTER TABLE "theatres"
ADD CONSTRAINT "theatres_rejection_reason_check"
CHECK (
    (
        "status" = 'REJECTED'
        AND "rejection_reason" IS NOT NULL
        AND LENGTH(TRIM("rejection_reason")) > 0
    )
    OR
    (
        "status" <> 'REJECTED'
        AND "rejection_reason" IS NULL
    )
);
