/*
  Warnings:

  - You are about to drop the column `created_at` on the `region` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `region` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `region` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "region" DROP COLUMN "created_at",
DROP COLUMN "updated_at",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateTable
CREATE TABLE "marker" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "geometry" geometry(Point,4326) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marker_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "marker_idx" ON "marker" USING GIST ("geometry");
