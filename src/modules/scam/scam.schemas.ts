import { z } from "zod";

export const scamChannelSchema = z.enum(["SMS", "WHATSAPP", "CALL", "UPI", "GENERAL"]);

export const scamAnalyzeSchema = z.object({
  inputType: z.enum(["TEXT", "URL"]),
  channel: scamChannelSchema.optional(),
  text: z.string().trim().min(5).max(8000).optional(),
  url: z.url().max(2048).optional(),
  language: z.enum(["bn", "en", "hi"]).default("bn")
}).superRefine((value, ctx) => {
  if (value.inputType === "TEXT" && !value.text) {
    ctx.addIssue({ code: "custom", message: "text is required for TEXT analysis", path: ["text"] });
  }
  if (value.inputType === "URL" && !value.url) {
    ctx.addIssue({ code: "custom", message: "url is required for URL analysis", path: ["url"] });
  }
  if (value.inputType === "URL" && value.channel) {
    ctx.addIssue({ code: "custom", message: "channel is only used with TEXT analysis", path: ["channel"] });
  }
});

export const scamMessageSchema = z.object({
  source: z.enum(["SMS", "WHATSAPP"]),
  text: z.string().trim().min(5).max(8000),
  language: z.enum(["bn", "en", "hi"]).default("bn")
});

export const scamCallSchema = z.object({
  description: z.string().trim().min(5).max(8000),
  language: z.enum(["bn", "en", "hi"]).default("bn")
});

export const scamPaymentSchema = z.object({
  text: z.string().trim().min(5).max(8000),
  language: z.enum(["bn", "en", "hi"]).default("bn")
});

export const scamVoiceSessionSchema = z.object({
  language: z.enum(["bn", "en", "hi"]),
  analysisType: z.enum(["MESSAGE", "CALL", "PAYMENT"]),
  source: z.enum(["SMS", "WHATSAPP"]).optional()
}).superRefine((value, ctx) => {
  if (value.analysisType !== "MESSAGE" && value.source !== undefined) {
    ctx.addIssue({
      code: "custom",
      message: "source is only used for MESSAGE sessions",
      path: ["source"]
    });
  }
});

export const scamUrlSchema = z.object({
  url: z.url().max(2048),
  language: z.enum(["bn", "en", "hi"]).default("bn")
});

export const scamGuidanceQuerySchema = z.object({
  topic: z.enum(["sms", "whatsapp", "call", "upi", "phishing", "url"]),
  language: z.enum(["bn", "en", "hi"]).default("bn")
});

export const scamResultSchema = z.object({
  risk: z.enum(["LOW_CONCERN", "NEEDS_VERIFICATION", "HIGH_RISK"]),
  explanation: z.string(),
  indicators: z.array(z.object({
    label: z.string(),
    evidence: z.string(),
    severity: z.enum(["LOW", "MEDIUM", "HIGH"])
  })),
  recommendedActions: z.array(z.string()).min(1),
  uncertainty: z.string()
});

export type ScamResult = z.infer<typeof scamResultSchema>;
