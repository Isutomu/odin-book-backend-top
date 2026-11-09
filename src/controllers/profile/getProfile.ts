// 3rd Party Modules
import { type Request, type Response } from "express";

// Local Modules
import { prisma } from "#src/lib/prisma";
import { Prisma } from "#src/generated/prisma/client";
import { CustomError } from "#src/lib/CustomError";
import type { CustomNextFunction } from "#src/types/types";

// Controller Helpers
const isUsernameValid = async (username: string) => {
  try {
    await prisma.user.findFirstOrThrow({ where: { username } });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2025"
    ) {
      return false;
    }
    throw e;
  }
  return true;
};

// CONTROLLER
/**
 * Get the user profile information (at this point, description, and picture).
 */
export const getProfile = async (
  req: Request,
  res: Response,
  next: CustomNextFunction,
) => {
  const username = req.params.username as string;
  if (!(await isUsernameValid(username))) {
    return next(new CustomError(404, "User not found"));
  }

  const profile = await prisma.profile.findFirstOrThrow({
    where: { author: { username } },
    select: { description: true, picture: true },
  });
  return res.status(200).json({ message: "success", data: { profile } });
};
