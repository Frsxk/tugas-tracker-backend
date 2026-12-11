-- AlterTable
ALTER TABLE "MataKuliah" ADD COLUMN     "minKehadiran" INTEGER NOT NULL DEFAULT 80,
ADD COLUMN     "totalPertemuan" INTEGER NOT NULL DEFAULT 14;

-- CreateTable
CREATE TABLE "KomponenNilai" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "bobot" DOUBLE PRECISION NOT NULL,
    "nilai" DOUBLE PRECISION,
    "mataKuliahId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KomponenNilai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kehadiran" (
    "id" TEXT NOT NULL,
    "pertemuanKe" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "mataKuliahId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kehadiran_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "KomponenNilai_userId_mataKuliahId_idx" ON "KomponenNilai"("userId", "mataKuliahId");

-- CreateIndex
CREATE UNIQUE INDEX "Kehadiran_mataKuliahId_pertemuanKe_key" ON "Kehadiran"("mataKuliahId", "pertemuanKe");

-- AddForeignKey
ALTER TABLE "KomponenNilai" ADD CONSTRAINT "KomponenNilai_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "MataKuliah"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KomponenNilai" ADD CONSTRAINT "KomponenNilai_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kehadiran" ADD CONSTRAINT "Kehadiran_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "MataKuliah"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kehadiran" ADD CONSTRAINT "Kehadiran_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

