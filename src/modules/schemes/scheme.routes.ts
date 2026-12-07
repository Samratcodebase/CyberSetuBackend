import { Router } from "express";
import { prisma } from "../../config/db.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { AppError } from "../../utils/app-error.js";

export const schemeRouter = Router();

schemeRouter.get("/", asyncHandler(async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : undefined;
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const schemes = await prisma.scheme.findMany({
    where: {
      isPublished: true,
      ...(category ? { category } : {}),
      ...(q ? { OR: [
        { name: { contains: q } },
        { description: { contains: q } }
      ] } : {})
    },
    select: {
      id: true, slug: true, name: true, description: true,
      level: true, category: true, officialUrl: true, lastVerifiedAt: true
    },
    orderBy: { name: "asc" },
    take: 50
  });
  res.json({ data: schemes });
}));

schemeRouter.get("/:id", asyncHandler(async (req, res) => {
  const id = req.params.id;
  if (typeof id !== "string") {
    throw new AppError(400, "Invalid scheme ID", "INVALID_PARAMETER");
  }

  const scheme = await prisma.scheme.findFirst({
    where: { OR: [{ id }, { slug: id }], isPublished: true },
    include: { documents: { orderBy: { name: "asc" } } }
  });
  if (!scheme) throw new AppError(404, "Scheme not found", "SCHEME_NOT_FOUND");
  res.json({ data: scheme });
}));
