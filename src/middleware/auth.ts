import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

type TokenPayload = {
  sub: string;
  role: Express.Request["auth"] extends infer T ? T extends { role: infer R } ? R : never : never;
  panchayatId?: string | null;
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.header("authorization");
  if (!header?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required", "UNAUTHENTICATED"));
  }

  try {
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as jwt.JwtPayload & TokenPayload;
    if (!payload.sub || !payload.role) {
      return next(new AppError(401, "Invalid access token", "INVALID_TOKEN"));
    }
    req.auth = {
      userId: payload.sub,
      role: payload.role as NonNullable<Express.Request["auth"]>["role"],
      panchayatId: payload.panchayatId ?? null
    };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired access token", "INVALID_TOKEN"));
  }
};

export const allowRoles = (...roles: NonNullable<Express.Request["auth"]>["role"][]): RequestHandler =>
  (req, _res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return next(new AppError(403, "You do not have permission to perform this action", "FORBIDDEN"));
    }
    next();
  };
