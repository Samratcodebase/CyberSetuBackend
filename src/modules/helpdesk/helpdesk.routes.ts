import { Router } from "express";
import { z } from "zod";
import { AssistanceCategory } from "../../generated/prisma/client.js";
import { requireAuth, allowRoles } from "../../middleware/auth.js";
import { prisma } from "../../config/db.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { AppError } from "../../utils/app-error.js";

export const helpdeskRouter = Router();

const createSchema = z.object({
  category: z.nativeEnum(AssistanceCategory),
  subject: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(3000)
});

helpdeskRouter.post("/", requireAuth, asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body);
  const request = await prisma.assistanceRequest.create({
    data: { ...input, userId: req.auth!.userId }
  });
  res.status(201).json({ data: request });
}));

helpdeskRouter.get("/mine", requireAuth, asyncHandler(async (req, res) => {
  const requests = await prisma.assistanceRequest.findMany({
    where: { userId: req.auth!.userId },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  res.json({ data: requests });
}));

const updateSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "MORE_INFO_REQUIRED", "IN_PROGRESS", "COMPLETED", "CLOSED"]),
  operatorNote: z.string().max(2000).optional()
});

helpdeskRouter.patch("/:id/status", requireAuth,
  allowRoles("CSC_OPERATOR", "PANCHAYAT_ADMIN", "DISTRICT_ADMIN", "SUPER_ADMIN"),
  asyncHandler(async (req, res) => {
    const input = updateSchema.parse(req.body);
    const id = req.params.id;
    if (typeof id !== "string") {
      throw new AppError(400, "Invalid request ID", "INVALID_PARAMETER");
    }

    const existing = await prisma.assistanceRequest.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Assistance request not found", "REQUEST_NOT_FOUND");

    const updated = await prisma.assistanceRequest.update({
      where: { id: existing.id },
      data: { status: input.status, operatorNote: input.operatorNote }
    });
    res.json({ data: updated });
  })
);
