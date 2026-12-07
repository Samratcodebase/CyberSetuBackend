import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "postgresql://test:test@127.0.0.1:5432/cybersetu_test?sslmode=disable";
process.env.JWT_SECRET = "test-only-secret-that-is-at-least-32-characters";
process.env.OPENAI_API_KEY = "test-only-key-not-sent";
process.env.LOG_LEVEL = "error";

const [{ app }, { prisma }, { openai }] = await Promise.all([
  import("../src/app.ts"),
  import("../src/config/db.ts"),
  import("../src/config/openai.ts")
]);

const restorers = [];
let server;
let baseUrl;
let loginPasswordHash;
const originalOpenAIParse = openai.responses.parse;
openai.responses.parse = async ({ instructions }) => ({
  output_parsed: instructions.includes("cautious digital-safety")
    ? {
        risk: "LOW_CONCERN",
        explanation: "Check unexpected requests through an official channel.",
        indicators: [],
        recommendedActions: ["Contact the organisation using its official number."],
        uncertainty: "The message cannot be independently verified."
      }
    : {
        answer: "Check the official scheme source or ask a CSC operator.",
        nextSteps: ["Visit a local CSC."],
        sourceName: null,
        sourceUrl: null,
        needsHumanHelp: true
      }
});
restorers.push(() => {
  openai.responses.parse = originalOpenAIParse;
});

const fixtureScheme = {
  id: "scheme-1",
  slug: "sample-scheme",
  name: "Sample Scheme",
  description: "A verified sample scheme.",
  department: "Rural Development",
  level: "STATE",
  category: "Welfare",
  eligibility: { age: "18+" },
  benefits: null,
  applicationSteps: ["Visit a local office"],
  officialUrl: "https://example.gov.in/scheme",
  sourceUrl: "https://example.gov.in/source",
  lastVerifiedAt: null,
  isPublished: true,
  documents: [{
    id: "document-1",
    name: "Identity proof",
    description: "A government-issued identity document.",
    isMandatory: true
  }]
};

function replaceMethod(model, method, implementation) {
  const target = prisma[model];
  const original = target[method];
  target[method] = implementation;
  restorers.push(() => {
    target[method] = original;
  });
}

function tokenFor(role = "CITIZEN") {
  return jwt.sign(
    { role, panchayatId: null },
    process.env.JWT_SECRET,
    { subject: "test-user", expiresIn: "1h" }
  );
}

async function request(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers["content-type"] = "application/json";
  if (token) headers.authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  return {
    status: response.status,
    requestId: response.headers.get("x-request-id"),
    body: await response.json()
  };
}

before(async () => {
  loginPasswordHash = await bcrypt.hash("correct-password", 4);

  replaceMethod("user", "findFirst", async ({ where }) => (
    where.OR.some((condition) => condition.phone === "9000000000")
      ? { id: "existing-user" }
      : null
  ));
  replaceMethod("user", "create", async ({ data }) => ({
    id: "registered-user",
    name: data.name,
    phone: data.phone,
    role: "CITIZEN",
    panchayatId: null
  }));
  replaceMethod("user", "findUnique", async ({ where }) => (
    where.phone === "9876543210"
      ? {
          id: "registered-user",
          name: "Test Citizen",
          phone: where.phone,
          role: "CITIZEN",
          panchayatId: null,
          passwordHash: loginPasswordHash
        }
      : null
  ));

  replaceMethod("scamReport", "findMany", async () => ([{
    id: "report-1",
    inputType: "TEXT",
    risk: "NEEDS_VERIFICATION",
    score: 30,
    explanation: "Verify this message through an official channel.",
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  }]));
  replaceMethod("scamReport", "create", async ({ data }) => ({
    id: "created-report",
    inputType: data.inputType,
    risk: data.risk,
    score: data.score,
    createdAt: new Date("2026-01-01T00:00:00.000Z")
  }));
  replaceMethod("scamReport", "groupBy", async () => ([
    { risk: "NEEDS_VERIFICATION", _count: { _all: 1 } }
  ]));

  replaceMethod("scheme", "findMany", async () => [fixtureScheme]);
  replaceMethod("scheme", "findFirst", async ({ where }) => {
    const identifiers = where.OR ?? [];
    return identifiers.some((item) =>
      item.id === fixtureScheme.id || item.slug === fixtureScheme.slug
    ) ? fixtureScheme : null;
  });
  replaceMethod("scheme", "count", async () => 1);

  replaceMethod("assistanceRequest", "create", async ({ data }) => ({
    id: "request-1",
    ...data,
    status: "SUBMITTED",
    operatorNote: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z")
  }));
  replaceMethod("assistanceRequest", "findMany", async () => ([{
    id: "request-1",
    userId: "test-user",
    category: "DOCUMENT_HELP",
    subject: "Document guidance",
    description: "I need help understanding the required documents.",
    status: "SUBMITTED",
    operatorNote: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z")
  }]));
  replaceMethod("assistanceRequest", "findUnique", async ({ where }) => (
    where.id === "missing-request" ? null : { id: where.id }
  ));
  replaceMethod("assistanceRequest", "update", async ({ where, data }) => ({
    id: where.id,
    userId: "test-user",
    category: "DOCUMENT_HELP",
    subject: "Document guidance",
    description: "I need help understanding the required documents.",
    status: data.status,
    operatorNote: data.operatorNote ?? null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z")
  }));
  replaceMethod("assistanceRequest", "groupBy", async () => ([
    { status: "SUBMITTED", _count: { _all: 1 } }
  ]));

  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  for (const restore of restorers.reverse()) restore();
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

test("health and unknown routes", async () => {
  const health = await request("/health");
  assert.equal(health.status, 200);
  assert.match(health.requestId, /^[0-9a-f-]{36}$/i);
  assert.deepEqual(health.body, {
    status: "ok",
    service: "cybersetu-api",
    version: "v1"
  });

  const missing = await request("/api/v1/not-a-route");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, "NOT_FOUND");
});

test("registration and login routes", async () => {
  const invalidRegistration = await request("/api/v1/auth/register", {
    method: "POST",
    body: { name: "A", phone: "123", password: "short" }
  });
  assert.equal(invalidRegistration.status, 400);
  assert.equal(invalidRegistration.body.error.code, "VALIDATION_ERROR");

  const registration = await request("/api/v1/auth/register", {
    method: "POST",
    body: { name: "Test Citizen", phone: "9123456789", password: "password-123" }
  });
  assert.equal(registration.status, 201);
  assert.equal(registration.body.data.user.phone, "9123456789");
  assert.equal(typeof registration.body.data.token, "string");

  const duplicateRegistration = await request("/api/v1/auth/register", {
    method: "POST",
    body: { name: "Existing Citizen", phone: "9000000000", password: "password-123" }
  });
  assert.equal(duplicateRegistration.status, 409);
  assert.equal(duplicateRegistration.body.error.code, "USER_EXISTS");

  const login = await request("/api/v1/auth/login", {
    method: "POST",
    body: { phone: "9876543210", password: "correct-password" }
  });
  assert.equal(login.status, 200);
  assert.equal(login.body.data.user.name, "Test Citizen");

  const invalidLogin = await request("/api/v1/auth/login", {
    method: "POST",
    body: { phone: "9876543210", password: "incorrect-password" }
  });
  assert.equal(invalidLogin.status, 401);
  assert.equal(invalidLogin.body.error.code, "INVALID_CREDENTIALS");
});

test("scam analysis and report routes", async () => {
  const invalidAnalysis = await request("/api/v1/scams/analyze", {
    method: "POST",
    body: { inputType: "TEXT", text: "bad" }
  });
  assert.equal(invalidAnalysis.status, 400);
  assert.equal(invalidAnalysis.body.error.code, "VALIDATION_ERROR");

  const analysis = await request("/api/v1/scams/analyze", {
    method: "POST",
    body: { inputType: "TEXT", text: "Share your OTP immediately.", language: "en" }
  });
  assert.equal(analysis.status, 200);
  assert.equal(analysis.body.data.report.id, "created-report");
  assert.equal(analysis.body.data.report.score, 45);
  assert.equal(analysis.body.data.analysis.risk, "HIGH_RISK");

  const urlAnalysis = await request("/api/v1/scams/analyze", {
    method: "POST",
    body: { inputType: "URL", url: "http://example.test", language: "en" }
  });
  assert.equal(urlAnalysis.status, 200);
  assert.equal(urlAnalysis.body.data.report.score, 15);

  const unauthorized = await request("/api/v1/scams/my-reports");
  assert.equal(unauthorized.status, 401);
  assert.equal(unauthorized.body.error.code, "UNAUTHENTICATED");

  const reports = await request("/api/v1/scams/my-reports", {
    token: tokenFor()
  });
  assert.equal(reports.status, 200);
  assert.equal(reports.body.data[0].id, "report-1");

  const message = await request("/api/v1/scams/messages", {
    method: "POST",
    body: {
      source: "WHATSAPP",
      text: "Your KYC expired. Open http://bit.ly/kyc-now",
      language: "en"
    }
  });
  assert.equal(message.status, 200);
  assert.equal(message.body.data.report.inputType, "WHATSAPP");
  assert.equal(message.body.data.analysis.channel, "WHATSAPP");
  assert.ok(message.body.data.report.score >= 30);
  assert.ok(message.body.data.analysis.categories.includes("SUSPICIOUS_URL"));
  assert.equal(message.body.data.analysis.helpline.number, "1930");

  const call = await request("/api/v1/scams/calls", {
    method: "POST",
    body: {
      description: "The caller said he is from the police and I must share my OTP or I will be arrested.",
      language: "en"
    }
  });
  assert.equal(call.status, 200);
  assert.equal(call.body.data.analysis.channel, "CALL");
  assert.equal(call.body.data.analysis.risk, "HIGH_RISK");
  assert.ok(call.body.data.analysis.categories.includes("FRAUD_CALL"));
  assert.ok(call.body.data.analysis.recommendedActions.some((step) => step.includes("1930")));
  assert.match(call.body.data.analysis.simpleExplanation, /risky/i);

  const payment = await request("/api/v1/scams/payments", {
    method: "POST",
    body: {
      text: "Approve the collect request and enter your UPI PIN to receive the refund.",
      language: "hi"
    }
  });
  assert.equal(payment.status, 200);
  assert.equal(payment.body.data.report.inputType, "UPI");
  assert.equal(payment.body.data.analysis.risk, "HIGH_RISK");
  assert.ok(payment.body.data.analysis.categories.includes("UPI_PAYMENT"));

  const lookalike = await request("/api/v1/scams/check-url", {
    method: "POST",
    body: { url: "https://sbi-kyc-verify.example.com/login", language: "en" }
  });
  assert.equal(lookalike.status, 200);
  assert.equal(lookalike.body.data.analysis.channel, "URL");
  assert.equal(lookalike.body.data.analysis.risk, "NEEDS_VERIFICATION");
  assert.ok(lookalike.body.data.analysis.categories.includes("IMPERSONATION"));
  assert.ok(lookalike.body.data.analysis.indicators.some((item) => item.label.includes("State Bank of India")));

  const guidance = await request("/api/v1/scams/guidance?topic=call&language=en");
  assert.equal(guidance.status, 200);
  assert.equal(guidance.body.data.topic, "call");
  assert.equal(guidance.body.data.helpline.number, "1930");
  assert.ok(guidance.body.data.warningSigns.length >= 3);
  assert.ok(guidance.body.data.recommendedActions.length >= 3);

  const bengaliGuidance = await request("/api/v1/scams/guidance?topic=upi");
  assert.equal(bengaliGuidance.status, 200);
  assert.equal(bengaliGuidance.body.data.language, "bn");

  const badGuidance = await request("/api/v1/scams/guidance?topic=malware");
  assert.equal(badGuidance.status, 400);
  assert.equal(badGuidance.body.error.code, "VALIDATION_ERROR");
});

test("voice session endpoint validates requests and returns only temporary credentials", async () => {
  const createClientSecret = openai.realtime.clientSecrets.create;
  const permanentKey = process.env.OPENAI_API_KEY;
  const expiry = Math.floor(Date.now() / 1000) + 600;
  let createParams;
  openai.realtime.clientSecrets.create = async (params) => {
    createParams = params;
    return {
      value: "ek-short-lived-session-secret",
      expires_at: expiry,
      api_key: permanentKey,
      session: { api_key: permanentKey }
    };
  };

  try {
    const invalidLanguage = await request("/api/v1/scams/voice/session", {
      method: "POST",
      body: { language: "fr", analysisType: "CALL" }
    });
    assert.equal(invalidLanguage.status, 400);
    assert.equal(invalidLanguage.body.error.code, "VALIDATION_ERROR");

    const invalidSource = await request("/api/v1/scams/voice/session", {
      method: "POST",
      body: { language: "en", analysisType: "CALL", source: "SMS" }
    });
    assert.equal(invalidSource.status, 400);
    assert.equal(invalidSource.body.error.code, "VALIDATION_ERROR");

    const session = await request("/api/v1/scams/voice/session", {
      method: "POST",
      body: { language: "hi", analysisType: "MESSAGE", source: "WHATSAPP" }
    });

    assert.equal(session.status, 200);
    assert.equal(session.body.data.clientSecret, "ek-short-lived-session-secret");
    assert.equal(session.body.data.expiresAt, new Date(expiry * 1000).toISOString());
    assert.deepEqual(session.body.data.session, {
      model: "gpt-realtime",
      language: "hi",
      transport: "webrtc"
    });
    assert.equal(session.body.data.api_key, undefined);
    assert.equal(JSON.stringify(session.body).includes(permanentKey), false);
    assert.deepEqual(createParams.expires_after, { anchor: "created_at", seconds: 600 });
    assert.equal(createParams.session.type, "realtime");
    assert.equal(createParams.session.model, "gpt-realtime");
    assert.equal(createParams.session.audio.input.transcription.language, "hi");
    assert.deepEqual(createParams.session.audio.input.turn_detection, {
      type: "server_vad",
      create_response: true,
      interrupt_response: true,
      prefix_padding_ms: 300,
      silence_duration_ms: 500
    });
    assert.deepEqual(createParams.session.truncation, {
      type: "retention_ratio",
      retention_ratio: 0.8
    });
    assert.match(createParams.session.instructions, /never ask for, repeat, or encourage sharing an OTP/i);
    assert.match(createParams.session.instructions, /does not generate ScamCheck's structured risk report/i);
  } finally {
    openai.realtime.clientSecrets.create = createClientSecret;
  }
});

test("voice session endpoint maps OpenAI failures to the API error format", async () => {
  const createClientSecret = openai.realtime.clientSecrets.create;
  openai.realtime.clientSecrets.create = async () => {
    throw new Error("Provider error containing private response details");
  };

  try {
    const failed = await request("/api/v1/scams/voice/session", {
      method: "POST",
      body: { language: "bn", analysisType: "PAYMENT" }
    });

    assert.equal(failed.status, 502);
    assert.deepEqual(failed.body, {
      error: {
        code: "REALTIME_SESSION_FAILED",
        message: "Could not create a voice session. Please try again."
      }
    });
    assert.equal(JSON.stringify(failed.body).includes(process.env.OPENAI_API_KEY), false);
  } finally {
    openai.realtime.clientSecrets.create = createClientSecret;
  }
});

test("published scheme list and detail routes", async () => {
  const list = await request("/api/v1/schemes?q=sample&category=Welfare");
  assert.equal(list.status, 200);
  assert.equal(list.body.data[0].slug, "sample-scheme");

  const details = await request("/api/v1/schemes/sample-scheme");
  assert.equal(details.status, 200);
  assert.equal(details.body.data.documents[0].name, "Identity proof");

  const missing = await request("/api/v1/schemes/missing-scheme");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, "SCHEME_NOT_FOUND");
});

test("document checklist and explanation routes", async () => {
  const checklist = await request("/api/v1/documents/checklist/scheme-1");
  assert.equal(checklist.status, 200);
  assert.equal(checklist.body.data.checklist[0].mandatory, true);
  assert.equal(checklist.body.data.checklist[0].checked, false);

  const missing = await request("/api/v1/documents/checklist/missing-scheme");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, "SCHEME_NOT_FOUND");

  const explanation = await request("/api/v1/documents/explain", {
    method: "POST",
    body: { documentName: "Identity proof", language: "en" }
  });
  assert.equal(explanation.status, 200);
  assert.match(explanation.body.data.message, /Identity proof/);
});

test("assistant route validates requests and returns grounded answers", async () => {
  const invalid = await request("/api/v1/assistant/ask", {
    method: "POST",
    body: { question: "?" }
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error.code, "VALIDATION_ERROR");

  const missingScheme = await request("/api/v1/assistant/ask", {
    method: "POST",
    body: { question: "What are the requirements?", schemeId: "missing-scheme" }
  });
  assert.equal(missingScheme.status, 404);
  assert.equal(missingScheme.body.error.code, "SCHEME_NOT_FOUND");

  const answer = await request("/api/v1/assistant/ask", {
    method: "POST",
    body: { question: "How do I apply?", language: "en", schemeId: "sample-scheme" }
  });
  assert.equal(answer.status, 200);
  assert.equal(answer.body.data.needsHumanHelp, true);
});

test("help-request create, list, status, and access-control routes", async () => {
  const unauthenticatedCreate = await request("/api/v1/help-requests", {
    method: "POST",
    body: {
      category: "DOCUMENT_HELP",
      subject: "Document guidance",
      description: "I need help understanding the required documents."
    }
  });
  assert.equal(unauthenticatedCreate.status, 401);

  const citizenToken = tokenFor();
  const created = await request("/api/v1/help-requests", {
    method: "POST",
    token: citizenToken,
    body: {
      category: "DOCUMENT_HELP",
      subject: "Document guidance",
      description: "I need help understanding the required documents."
    }
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.status, "SUBMITTED");

  const mine = await request("/api/v1/help-requests/mine", {
    token: citizenToken
  });
  assert.equal(mine.status, 200);
  assert.equal(mine.body.data[0].id, "request-1");

  const forbidden = await request("/api/v1/help-requests/request-1/status", {
    method: "PATCH",
    token: citizenToken,
    body: { status: "IN_PROGRESS" }
  });
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.body.error.code, "FORBIDDEN");

  const updated = await request("/api/v1/help-requests/request-1/status", {
    method: "PATCH",
    token: tokenFor("CSC_OPERATOR"),
    body: { status: "IN_PROGRESS", operatorNote: "Assigned for review." }
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.status, "IN_PROGRESS");

  const missing = await request("/api/v1/help-requests/missing-request/status", {
    method: "PATCH",
    token: tokenFor("CSC_OPERATOR"),
    body: { status: "CLOSED" }
  });
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, "REQUEST_NOT_FOUND");
});

test("dashboard summary route enforces roles and returns aggregates", async () => {
  const unauthorized = await request("/api/v1/dashboard/summary");
  assert.equal(unauthorized.status, 401);

  const forbidden = await request("/api/v1/dashboard/summary", {
    token: tokenFor("CITIZEN")
  });
  assert.equal(forbidden.status, 403);

  const summary = await request("/api/v1/dashboard/summary", {
    token: tokenFor("PANCHAYAT_ADMIN")
  });
  assert.equal(summary.status, 200);
  assert.equal(summary.body.data.publishedSchemes, 1);
  assert.equal(summary.body.data.assistanceByStatus[0].status, "SUBMITTED");
  assert.equal(summary.body.data.scamByRisk[0].risk, "NEEDS_VERIFICATION");
});
