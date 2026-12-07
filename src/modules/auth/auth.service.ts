import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/app-error.js";

function issueToken(user: { id: string; role: string; panchayatId: string | null }) {
  return jwt.sign(
    { role: user.role, panchayatId: user.panchayatId },
    env.JWT_SECRET,
    { subject: user.id, expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );
}

export async function register(input: {
  name: string; phone: string; email?: string; password: string;
}) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ phone: input.phone }, ...(input.email ? [{ email: input.email }] : [])] }
  });
  if (existing) throw new AppError(409, "Phone number or email already registered", "USER_EXISTS");

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email,
      passwordHash
    },
    select: { id: true, name: true, phone: true, role: true, panchayatId: true }
  });

  return { user, token: issueToken(user) };
}

export async function login(input: { phone: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { phone: input.phone } });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, "Invalid phone number or password", "INVALID_CREDENTIALS");
  }

  const safeUser = {
    id: user.id, name: user.name, phone: user.phone,
    role: user.role, panchayatId: user.panchayatId
  };
  return { user: safeUser, token: issueToken(safeUser) };
}
