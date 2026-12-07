import { Router } from "express";
import { requireAuth, allowRoles } from "../../middleware/auth.js";
import { prisma } from "../../config/db.js";
import { asyncHandler } from "../../utils/async-handler.js";

export const dashboardRouter = Router();

dashboardRouter.get("/summary", requireAuth,
  allowRoles("PANCHAYAT_ADMIN", "DISTRICT_ADMIN", "SUPER_ADMIN"),
  asyncHandler(async (req, res) => {
    const [assistanceByStatus, scamByRisk, schemeCount] = await Promise.all([
      prisma.assistanceRequest.groupBy({
        by: ["status"], _count: { _all: true }
      }),
      prisma.scamReport.groupBy({
        by: ["risk"], _count: { _all: true }
      }),
      prisma.scheme.count({ where: { isPublished: true } })
    ]);

    res.json({
      data: {
        assistanceByStatus,
        scamByRisk,
        publishedSchemes: schemeCount
      }
    });
  })
);
