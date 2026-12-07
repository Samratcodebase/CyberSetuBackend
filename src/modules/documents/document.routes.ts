import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { AppError } from "../../utils/app-error.js";

export const documentRouter = Router();

documentRouter.get("/checklist/:schemeId", asyncHandler(async (req, res) => {
  const schemeId = req.params.schemeId;
  if (typeof schemeId !== "string") {
    throw new AppError(400, "Invalid scheme ID", "INVALID_PARAMETER");
  }

  const scheme = await prisma.scheme.findFirst({
    where: {
      OR: [{ id: schemeId }, { slug: schemeId }],
      isPublished: true
    },
    include: { documents: { orderBy: { name: "asc" } } }
  });
  if (!scheme) throw new AppError(404, "Scheme not found", "SCHEME_NOT_FOUND");

  res.json({
    data: {
      scheme: { id: scheme.id, name: scheme.name, officialUrl: scheme.officialUrl },
      checklist: scheme.documents.map((doc) => ({
        id: doc.id, name: doc.name, description: doc.description,
        mandatory: doc.isMandatory, checked: false
      }))
    }
  });
}));

const explainSchema = z.object({
  documentName: z.string().trim().min(2).max(150),
  language: z.enum(["bn", "en", "hi"]).default("bn")
});

documentRouter.post("/explain", asyncHandler(async (req, res) => {
  const input = explainSchema.parse(req.body);
  // Keep this endpoint deterministic in V1; AI explanation can be added with verified source context.
  res.json({
    data: {
      documentName: input.documentName,
      message: input.language === "bn"
        ? `আপনি "${input.documentName}" সম্পর্কে জানতে চেয়েছেন। এই নথির সঠিক নিয়ম সংশ্লিষ্ট সরকারি দপ্তরের নির্দেশিকা থেকে যাচাই করুন।`
        : `For ${input.documentName}, verify the exact requirements with the relevant official department.`,
      note: "This is general guidance, not an official document-validity check."
    }
  });
}));
