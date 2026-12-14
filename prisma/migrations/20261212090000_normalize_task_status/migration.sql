-- The API and frontend use PENDING, IN_PROGRESS and COMPLETED.
-- Rows that took the old default, or were written with display labels, move to those values.
UPDATE "Tugas"
SET "status" = CASE upper(replace(trim("status"), ' ', '_'))
  WHEN 'IN_PROGRESS' THEN 'IN_PROGRESS'
  WHEN 'COMPLETED' THEN 'COMPLETED'
  WHEN 'DONE' THEN 'COMPLETED'
  ELSE 'PENDING'
END
WHERE "status" NOT IN ('PENDING', 'IN_PROGRESS', 'COMPLETED');

-- AlterTable
ALTER TABLE "Tugas" ALTER COLUMN "status" SET DEFAULT 'PENDING';
