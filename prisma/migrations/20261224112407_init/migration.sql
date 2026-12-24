-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'PARTNER', 'COORDINATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "AffiliationType" AS ENUM ('HOUSEHOLD', 'SCHOOL', 'BARANGAY', 'PARTNER');

-- CreateEnum
CREATE TYPE "ConsentStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'GRANTED');

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ScanSource" AS ENUM ('CAMERA', 'UPLOAD', 'GALLERY_FALLBACK');

-- CreateEnum
CREATE TYPE "PagIlaReportStatus" AS ENUM ('PENDING', 'CORRECTED', 'DISMISSED');

-- CreateEnum
CREATE TYPE "CollectionStatus" AS ENUM ('NORMAL', 'COLLECTING', 'FULL', 'OFFLINE');

-- CreateEnum
CREATE TYPE "RecoveryPointMode" AS ENUM ('DEMO', 'PILOT', 'FUTURE');

-- CreateEnum
CREATE TYPE "MaterialBatchStatus" AS ENUM ('LISTED', 'MATCHED', 'CONFIRMED', 'CLOSED');

-- CreateEnum
CREATE TYPE "MaterialRequestStatus" AS ENUM ('OPEN', 'FULFILLED', 'CLOSED');

-- CreateEnum
CREATE TYPE "BungaSourceType" AS ENUM ('DAY', 'MATCH', 'VOUCHER', 'ADMIN');

-- CreateEnum
CREATE TYPE "VoucherRedemptionStatus" AS ENUM ('PENDING', 'FULFILLED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PulseKind" AS ENUM ('STREAK', 'CLEANUP', 'RECOVERY', 'NOTICE');

-- CreateEnum
CREATE TYPE "DuyogInterestStatus" AS ENUM ('PENDING', 'ACKNOWLEDGED', 'CLOSED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'MEMBER',
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "affiliationType" "AffiliationType" NOT NULL,
    "orgLabel" TEXT,
    "avatarUrl" TEXT,
    "birthYear" INTEGER,
    "consentStatus" "ConsentStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "streakDays" INTEGER NOT NULL DEFAULT 0,
    "freezeCount" INTEGER NOT NULL DEFAULT 2,
    "lastQualifyingOn" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journeys" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startsOn" TIMESTAMP(3) NOT NULL,
    "endsOn" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "journeys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_days" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "instruction" TEXT NOT NULL,
    "bungaReward" INTEGER NOT NULL DEFAULT 10,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "journey_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_progress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "currentDay" INTEGER NOT NULL DEFAULT 1,
    "qualifyingDays" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "journey_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "day_submissions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "journeyDayId" TEXT NOT NULL,
    "photoUrl" TEXT NOT NULL,
    "note" TEXT,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedById" TEXT,
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "day_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "waste_catalog_items" (
    "id" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "resinCode" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "pathway" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "sampleImageUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "waste_catalog_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "waste_scans" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "catalogItemId" TEXT,
    "recoveryPointId" TEXT,
    "modelName" TEXT,
    "modelLabel" TEXT,
    "confidence" DOUBLE PRECISION,
    "source" "ScanSource" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "waste_scans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pag_ila_reports" (
    "id" TEXT NOT NULL,
    "scanId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "suggestedItem" TEXT NOT NULL,
    "note" TEXT,
    "status" "PagIlaReportStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pag_ila_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recovery_points" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "acceptedMaterials" TEXT[],
    "fillPercent" INTEGER NOT NULL DEFAULT 0,
    "collectionStatus" "CollectionStatus" NOT NULL DEFAULT 'NORMAL',
    "mode" "RecoveryPointMode" NOT NULL,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recovery_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_batches" (
    "id" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "resinOrType" TEXT NOT NULL,
    "weightKg" DECIMAL(10,2) NOT NULL,
    "condition" TEXT NOT NULL,
    "locationLabel" TEXT NOT NULL,
    "photoUrl" TEXT NOT NULL,
    "status" "MaterialBatchStatus" NOT NULL DEFAULT 'LISTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "material_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_requests" (
    "id" TEXT NOT NULL,
    "partnerId" TEXT NOT NULL,
    "wantedMaterial" TEXT NOT NULL,
    "remainingKg" DECIMAL(10,2) NOT NULL,
    "condition" TEXT NOT NULL,
    "status" "MaterialRequestStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "material_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_matches" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "confirmedKg" DECIMAL(10,2) NOT NULL,
    "confirmedById" TEXT NOT NULL,
    "bungaAwarded" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "material_matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bunga_transactions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "sourceType" "BungaSourceType" NOT NULL,
    "sourceId" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bunga_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bunga_milestones" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "dayThreshold" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bunga_milestones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vouchers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cost" INTEGER NOT NULL,
    "stock" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vouchers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "voucher_redemptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "voucherId" TEXT NOT NULL,
    "status" "VoucherRedemptionStatus" NOT NULL DEFAULT 'PENDING',
    "fulfilledById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voucher_redemptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pulse_posts" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "kind" "PulseKind" NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL,
    "authorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pulse_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "duyog_paths" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "consentNote" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "duyog_paths_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "duyog_interests" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "pathId" TEXT NOT NULL,
    "note" TEXT,
    "status" "DuyogInterestStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "duyog_interests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pilot_settings" (
    "id" TEXT NOT NULL,
    "scanPoints" INTEGER NOT NULL,
    "dailyScanCap" INTEGER NOT NULL,
    "defaultDayBunga" INTEGER NOT NULL,
    "maxMatchBunga" INTEGER NOT NULL,
    "freezeGrantLimit" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pilot_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_status_idx" ON "users"("status");

-- CreateIndex
CREATE INDEX "journey_days_journeyId_idx" ON "journey_days"("journeyId");

-- CreateIndex
CREATE UNIQUE INDEX "journey_days_journeyId_dayNumber_key" ON "journey_days"("journeyId", "dayNumber");

-- CreateIndex
CREATE INDEX "journey_progress_userId_idx" ON "journey_progress"("userId");

-- CreateIndex
CREATE INDEX "journey_progress_journeyId_idx" ON "journey_progress"("journeyId");

-- CreateIndex
CREATE UNIQUE INDEX "journey_progress_userId_journeyId_key" ON "journey_progress"("userId", "journeyId");

-- CreateIndex
CREATE INDEX "day_submissions_userId_idx" ON "day_submissions"("userId");

-- CreateIndex
CREATE INDEX "day_submissions_journeyDayId_idx" ON "day_submissions"("journeyDayId");

-- CreateIndex
CREATE INDEX "day_submissions_reviewedById_idx" ON "day_submissions"("reviewedById");

-- CreateIndex
CREATE INDEX "day_submissions_status_idx" ON "day_submissions"("status");

-- CreateIndex
CREATE UNIQUE INDEX "day_submissions_userId_journeyDayId_key" ON "day_submissions"("userId", "journeyDayId");

-- CreateIndex
CREATE INDEX "waste_catalog_items_active_idx" ON "waste_catalog_items"("active");

-- CreateIndex
CREATE INDEX "waste_catalog_items_resinCode_idx" ON "waste_catalog_items"("resinCode");

-- CreateIndex
CREATE INDEX "waste_scans_userId_idx" ON "waste_scans"("userId");

-- CreateIndex
CREATE INDEX "waste_scans_catalogItemId_idx" ON "waste_scans"("catalogItemId");

-- CreateIndex
CREATE INDEX "waste_scans_recoveryPointId_idx" ON "waste_scans"("recoveryPointId");

-- CreateIndex
CREATE INDEX "pag_ila_reports_scanId_idx" ON "pag_ila_reports"("scanId");

-- CreateIndex
CREATE INDEX "pag_ila_reports_userId_idx" ON "pag_ila_reports"("userId");

-- CreateIndex
CREATE INDEX "pag_ila_reports_status_idx" ON "pag_ila_reports"("status");

-- CreateIndex
CREATE INDEX "recovery_points_updatedById_idx" ON "recovery_points"("updatedById");

-- CreateIndex
CREATE INDEX "recovery_points_mode_idx" ON "recovery_points"("mode");

-- CreateIndex
CREATE INDEX "material_batches_sellerId_idx" ON "material_batches"("sellerId");

-- CreateIndex
CREATE INDEX "material_batches_status_idx" ON "material_batches"("status");

-- CreateIndex
CREATE INDEX "material_requests_partnerId_idx" ON "material_requests"("partnerId");

-- CreateIndex
CREATE INDEX "material_requests_status_idx" ON "material_requests"("status");

-- CreateIndex
CREATE INDEX "material_matches_batchId_idx" ON "material_matches"("batchId");

-- CreateIndex
CREATE INDEX "material_matches_requestId_idx" ON "material_matches"("requestId");

-- CreateIndex
CREATE INDEX "material_matches_confirmedById_idx" ON "material_matches"("confirmedById");

-- CreateIndex
CREATE UNIQUE INDEX "material_matches_batchId_requestId_key" ON "material_matches"("batchId", "requestId");

-- CreateIndex
CREATE INDEX "bunga_transactions_userId_idx" ON "bunga_transactions"("userId");

-- CreateIndex
CREATE INDEX "bunga_transactions_createdById_idx" ON "bunga_transactions"("createdById");

-- CreateIndex
CREATE INDEX "bunga_transactions_sourceType_sourceId_idx" ON "bunga_transactions"("sourceType", "sourceId");

-- CreateIndex
CREATE UNIQUE INDEX "bunga_milestones_code_key" ON "bunga_milestones"("code");

-- CreateIndex
CREATE UNIQUE INDEX "bunga_milestones_dayThreshold_key" ON "bunga_milestones"("dayThreshold");

-- CreateIndex
CREATE INDEX "vouchers_active_idx" ON "vouchers"("active");

-- CreateIndex
CREATE INDEX "voucher_redemptions_userId_idx" ON "voucher_redemptions"("userId");

-- CreateIndex
CREATE INDEX "voucher_redemptions_voucherId_idx" ON "voucher_redemptions"("voucherId");

-- CreateIndex
CREATE INDEX "voucher_redemptions_fulfilledById_idx" ON "voucher_redemptions"("fulfilledById");

-- CreateIndex
CREATE INDEX "voucher_redemptions_status_idx" ON "voucher_redemptions"("status");

-- CreateIndex
CREATE INDEX "pulse_posts_authorId_idx" ON "pulse_posts"("authorId");

-- CreateIndex
CREATE INDEX "pulse_posts_publishedAt_idx" ON "pulse_posts"("publishedAt");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "notifications"("userId");

-- CreateIndex
CREATE INDEX "notifications_readAt_idx" ON "notifications"("readAt");

-- CreateIndex
CREATE UNIQUE INDEX "duyog_paths_slug_key" ON "duyog_paths"("slug");

-- CreateIndex
CREATE INDEX "duyog_interests_userId_idx" ON "duyog_interests"("userId");

-- CreateIndex
CREATE INDEX "duyog_interests_pathId_idx" ON "duyog_interests"("pathId");

-- CreateIndex
CREATE INDEX "duyog_interests_status_idx" ON "duyog_interests"("status");

-- CreateIndex
CREATE UNIQUE INDEX "duyog_interests_userId_pathId_key" ON "duyog_interests"("userId", "pathId");

-- AddForeignKey
ALTER TABLE "journey_days" ADD CONSTRAINT "journey_days_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "journeys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_progress" ADD CONSTRAINT "journey_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_progress" ADD CONSTRAINT "journey_progress_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "journeys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_submissions" ADD CONSTRAINT "day_submissions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_submissions" ADD CONSTRAINT "day_submissions_journeyDayId_fkey" FOREIGN KEY ("journeyDayId") REFERENCES "journey_days"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_submissions" ADD CONSTRAINT "day_submissions_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "waste_scans" ADD CONSTRAINT "waste_scans_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "waste_scans" ADD CONSTRAINT "waste_scans_catalogItemId_fkey" FOREIGN KEY ("catalogItemId") REFERENCES "waste_catalog_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "waste_scans" ADD CONSTRAINT "waste_scans_recoveryPointId_fkey" FOREIGN KEY ("recoveryPointId") REFERENCES "recovery_points"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pag_ila_reports" ADD CONSTRAINT "pag_ila_reports_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "waste_scans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pag_ila_reports" ADD CONSTRAINT "pag_ila_reports_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recovery_points" ADD CONSTRAINT "recovery_points_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_batches" ADD CONSTRAINT "material_batches_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_requests" ADD CONSTRAINT "material_requests_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_matches" ADD CONSTRAINT "material_matches_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "material_batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_matches" ADD CONSTRAINT "material_matches_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "material_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_matches" ADD CONSTRAINT "material_matches_confirmedById_fkey" FOREIGN KEY ("confirmedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bunga_transactions" ADD CONSTRAINT "bunga_transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bunga_transactions" ADD CONSTRAINT "bunga_transactions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voucher_redemptions" ADD CONSTRAINT "voucher_redemptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voucher_redemptions" ADD CONSTRAINT "voucher_redemptions_voucherId_fkey" FOREIGN KEY ("voucherId") REFERENCES "vouchers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "voucher_redemptions" ADD CONSTRAINT "voucher_redemptions_fulfilledById_fkey" FOREIGN KEY ("fulfilledById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pulse_posts" ADD CONSTRAINT "pulse_posts_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "duyog_interests" ADD CONSTRAINT "duyog_interests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "duyog_interests" ADD CONSTRAINT "duyog_interests_pathId_fkey" FOREIGN KEY ("pathId") REFERENCES "duyog_paths"("id") ON DELETE CASCADE ON UPDATE CASCADE;
