import "dotenv/config";
import bcrypt from "bcryptjs";
import { AssistanceCategory, AssistanceStatus, ScamRisk, UserRole } from "../src/generated/prisma/client.js";
import { prisma } from "../src/config/db.js";
import { env } from "../src/config/env.js";
import { logger } from "../src/config/logger.js";

if (env.NODE_ENV === "production" && env.ALLOW_DEMO_SEED !== "true") {
  throw new Error("Demo seeding is disabled in production. Set ALLOW_DEMO_SEED=true only for an intentional seed run.");
}
const demoSeedPassword: string = env.DEMO_SEED_PASSWORD
  ?? (() => { throw new Error("Set DEMO_SEED_PASSWORD (at least 12 characters) before running the demo seed."); })();

const panchayatId = "cybersetu-demo-panchayat";
const schemeSlug = "demo-scheme-api-testing";
const demoUsers = [
  {
    name: "Demo Citizen",
    phone: "9000000001",
    email: "citizen@demo.example",
    role: UserRole.CITIZEN
  },
  {
    name: "Demo Operator",
    phone: "9000000002",
    email: "operator@demo.example",
    role: UserRole.CSC_OPERATOR
  },
  {
    name: "Demo Panchayat Admin",
    phone: "9000000003",
    email: "admin@demo.example",
    role: UserRole.PANCHAYAT_ADMIN
  }
] as const;

async function seedDemoData() {
  await prisma.$connect();
  await prisma.$transaction(async (tx) => {
    for (const demoUser of demoUsers) {
      const existing = await tx.user.findUnique({
        where: { phone: demoUser.phone }
      });
      if (existing && (existing.email !== demoUser.email || existing.role !== demoUser.role)) {
        throw new Error(`Refusing to seed over an existing non-demo account: ${demoUser.phone}`);
      }
    }

    await tx.panchayat.createMany({
      data: [{
        id: panchayatId,
        name: "Demo Panchayat (test data)",
        block: "Demo Block",
        district: "Demo District",
        state: "Demo State"
      }],
      skipDuplicates: true
    });

    const passwordHash: string = await bcrypt.hash(demoSeedPassword, 12);
    await tx.user.createMany({
      data: demoUsers.map((user) => ({
        ...user,
        panchayatId,
        passwordHash
      })),
      skipDuplicates: true
    });

    const citizen = await tx.user.findUniqueOrThrow({
      where: { phone: "9000000001" }
    });

    await tx.village.createMany({
      data: [{
        name: "Demo Village",
        panchayatId
      }],
      skipDuplicates: true
    });

    await tx.scheme.createMany({
      data: [{
        slug: schemeSlug,
        name: "Demo Scheme (test data only)",
        description: "Synthetic data used to test the CyberSetu API; this is not a real government scheme.",
        department: "Demo department",
        level: "STATE",
        category: "API_TESTING",
        eligibility: { note: "Synthetic test record; no eligibility rules." },
        benefits: { note: "Synthetic test record; no government benefit." },
        applicationSteps: ["Use this record only to test API responses."],
        officialUrl: "https://example.com/",
        sourceUrl: "https://example.com/",
        lastVerifiedAt: new Date(),
        isPublished: true
      }],
      skipDuplicates: true
    });

    const scheme = await tx.scheme.findUniqueOrThrow({
      where: { slug: schemeSlug }
    });

    await tx.schemeDocument.createMany({
      data: [{
        schemeId: scheme.id,
        name: "Demo identity document",
        description: "Synthetic checklist item for API testing.",
        isMandatory: true
      }],
      skipDuplicates: true
    });

    await tx.scamReport.createMany({
      data: [{
        id: "cybersetu-demo-scam-report",
        userId: citizen.id,
        inputType: "TEXT",
        originalText: "Synthetic report record for API testing.",
        risk: ScamRisk.NEEDS_VERIFICATION,
        score: 30,
        indicators: [{ label: "Synthetic test indicator", severity: "MEDIUM" }],
        explanation: "Synthetic report data; not a real user report.",
        recommendedNext: ["Ignore this record outside API testing."],
        language: "en"
      }],
      skipDuplicates: true
    });

    await tx.assistanceRequest.createMany({
      data: [{
        id: "cybersetu-demo-assistance-request",
        userId: citizen.id,
        category: AssistanceCategory.DOCUMENT_HELP,
        subject: "Demo assistance request",
        description: "Synthetic request data used to test the API.",
        status: AssistanceStatus.SUBMITTED
      }],
      skipDuplicates: true
    });
  }, { maxWait: 30_000, timeout: 60_000 });

  logger.info("demo_seed_completed", {
    demoPhones: demoUsers.map(({ phone }) => phone),
    schemeSlug
  });
}

seedDemoData()
  .catch((error: unknown) => {
    logger.error("demo_seed_failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
      errorCode: typeof error === "object" && error !== null && "code" in error &&
        typeof error.code === "string" ? error.code : undefined
    });
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
