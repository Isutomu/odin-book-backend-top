// 3rd Party Modules
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import supertest from "supertest";
import { type Request, type Response, type NextFunction } from "express";

// Local Modules
import { app } from "#tests/helpers/appSetup";
import { prisma } from "#src/lib/prisma";
import { cleanDatabase } from "#tests/helpers/cleanDatabase";
import { errorHandler } from "#src/middlewares/errorHandler";
import {
  addUserToRequest,
  bulkAddUsersAndPostsToDB,
} from "#tests/helpers/integrationTestSetup";
import { getProfile } from "#src/controllers/profile/getProfile";

// Constants
const PATH = "/profile/profile/:username";
const PATH_SUPERTEST = "/profile/profile/username";
const PATH_SUPERTEST_WRONG_USERNAME = "/profile/profile/WRONG-USERNAME";
const RESPONSE_DATA_FORMAT = {
  profile: {
    description: null,
    picture: null,
  },
};

// Mocks
const populateDB = vi.fn((_req: Request, _res: Response, next: NextFunction) =>
  next(),
);

app.use(addUserToRequest);
app.use(populateDB);
app.get(PATH, getProfile);
app.use(errorHandler);
const prismaFindFirstOrThrowUserSpy = vi.spyOn(prisma.user, "findFirstOrThrow");
const prismaFindFirstOrThrowProfileSpy = vi.spyOn(
  prisma.profile,
  "findFirstOrThrow",
);

describe("Get Profile Of Logged User", () => {
  beforeAll(async () => {
    await cleanDatabase();
  });
  beforeEach(async () => {
    vi.clearAllMocks();
    await cleanDatabase();
  });
  afterAll(async () => {
    await cleanDatabase();
  });

  describe("Successful Cases", () => {
    it("should get profile successfully", async () => {
      vi.mocked(populateDB).mockImplementationOnce(bulkAddUsersAndPostsToDB);
      const response = await supertest(app).get(PATH_SUPERTEST);
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("message");
      expect(response.body.data).toMatchObject(RESPONSE_DATA_FORMAT);
      expect(prismaFindFirstOrThrowProfileSpy).toHaveBeenCalledOnce();
    });
  });

  describe("Failure Cases", () => {
    describe("Invalid fields", () => {
      it("should fail when the username is invalid", async () => {
        const response = await supertest(app).get(
          PATH_SUPERTEST_WRONG_USERNAME,
        );
        expect(response.status).toBe(404);
        expect(prismaFindFirstOrThrowUserSpy).toHaveBeenCalledExactlyOnceWith({
          where: { username: "WRONG-USERNAME" },
        });
      });
    });
  });
});
