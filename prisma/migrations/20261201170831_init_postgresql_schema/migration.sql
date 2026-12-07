-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('CITIZEN', 'CSC_OPERATOR', 'PANCHAYAT_ADMIN', 'DISTRICT_ADMIN', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "ScamRisk" AS ENUM ('LOW_CONCERN', 'NEEDS_VERIFICATION', 'HIGH_RISK');

-- CreateEnum
CREATE TYPE "AssistanceStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'MORE_INFO_REQUIRED', 'IN_PROGRESS', 'COMPLETED', 'CLOSED');

-- CreateEnum
CREATE TYPE "AssistanceCategory" AS ENUM ('GOVERNMENT_SCHEME', 'DOCUMENT_HELP', 'CYBER_FRAUD', 'GENERAL_DIGITAL_HELP', 'OTHER');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'CITIZEN',
    "panchayatId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Panchayat" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "block" TEXT,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'West Bengal',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Panchayat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Village" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "panchayatId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Village_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Scheme" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "department" TEXT,
    "level" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "eligibility" JSONB NOT NULL,
    "benefits" JSONB,
    "applicationSteps" JSONB NOT NULL,
    "officialUrl" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "lastVerifiedAt" TIMESTAMP(3),
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Scheme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchemeDocument" (
    "id" TEXT NOT NULL,
    "schemeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isMandatory" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SchemeDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScamReport" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "inputType" TEXT NOT NULL,
    "originalText" TEXT,
    "submittedUrl" TEXT,
    "risk" "ScamRisk" NOT NULL,
    "score" INTEGER NOT NULL,
    "indicators" JSONB NOT NULL,
    "explanation" TEXT NOT NULL,
    "recommendedNext" JSONB NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'bn',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScamReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssistanceRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "category" "AssistanceCategory" NOT NULL,
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "AssistanceStatus" NOT NULL DEFAULT 'SUBMITTED',
    "operatorNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssistanceRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_panchayatId_role_idx" ON "User"("panchayatId", "role");

-- CreateIndex
CREATE INDEX "Panchayat_district_block_idx" ON "Panchayat"("district", "block");

-- CreateIndex
CREATE UNIQUE INDEX "Village_name_panchayatId_key" ON "Village"("name", "panchayatId");

-- CreateIndex
CREATE UNIQUE INDEX "Scheme_slug_key" ON "Scheme"("slug");

-- CreateIndex
CREATE INDEX "Scheme_category_isPublished_idx" ON "Scheme"("category", "isPublished");

-- CreateIndex
CREATE INDEX "Scheme_level_isPublished_idx" ON "Scheme"("level", "isPublished");

-- CreateIndex
CREATE UNIQUE INDEX "SchemeDocument_schemeId_name_key" ON "SchemeDocument"("schemeId", "name");

-- CreateIndex
CREATE INDEX "ScamReport_risk_createdAt_idx" ON "ScamReport"("risk", "createdAt");

-- CreateIndex
CREATE INDEX "AssistanceRequest_userId_createdAt_idx" ON "AssistanceRequest"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "AssistanceRequest_status_category_idx" ON "AssistanceRequest"("status", "category");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_panchayatId_fkey" FOREIGN KEY ("panchayatId") REFERENCES "Panchayat"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Village" ADD CONSTRAINT "Village_panchayatId_fkey" FOREIGN KEY ("panchayatId") REFERENCES "Panchayat"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchemeDocument" ADD CONSTRAINT "SchemeDocument_schemeId_fkey" FOREIGN KEY ("schemeId") REFERENCES "Scheme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScamReport" ADD CONSTRAINT "ScamReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistanceRequest" ADD CONSTRAINT "AssistanceRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
