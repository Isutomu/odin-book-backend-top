// 3rd Party Modules
import { type NextFunction, type Request, type Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Local Modules
import { next, req, res } from "#tests/helpers/unitTestSetup";
import { prisma } from "#src/lib/prisma";
import { getProfile } from "#src/controllers/profile/getProfile";
import { Prisma } from "#src/generated/prisma/client";

vi.mock("@src/lib/prisma.ts", () => ({
  prisma: {
    user: { findFirstOrThrow: vi.fn() },
    profile: {
      findFirstOrThrow: vi.fn(),
    },
  },
}));

describe("Get Profile Unit Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should get user profile successfully", async () => {
    await getProfile(req as Request, res as Response, next as NextFunction);
    expect(res.status).toHaveBeenCalledExactlyOnceWith(200);
    expect(prisma.profile.findFirstOrThrow).toHaveBeenCalledOnce();
  });

  it("should not get user profile if its user is not found", async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError("error", {
      code: "P2025",
      clientVersion: "",
      batchRequestIdx: 0,
      meta: {},
    });
    vi.mocked(prisma.user.findFirstOrThrow).mockRejectedValueOnce(prismaError);
    await getProfile(req as Request, res as Response, next as NextFunction);
    expect(next).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        statusCode: 404,
      }),
    );
  });
});
