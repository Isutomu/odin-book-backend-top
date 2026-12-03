// 3rd Party Modules
import { type Request, type Response } from "express";
import { createClient } from "@supabase/supabase-js";

// Local Modules
import { prisma } from "#src/lib/prisma";
import { CustomError } from "#src/lib/CustomError";
import { type CustomNextFunction } from "#src/types/types";

// CONTROLLER
export const patchAvatar = async (
  req: Request,
  res: Response,
  next: CustomNextFunction,
) => {
  const mimeType = "image/jpeg";
  const blob = new Blob([req.body], {
    type: mimeType,
  });
  const authorId = req.user?.id;
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
  );

  const { error: uploladError } = await supabase.storage
    .from(process.env.SUPABASE_INPUT_BUCKET)
    .upload(`${authorId}.jpeg`, blob, { upsert: true });
  if (uploladError) {
    return next(new CustomError(500, "Error storaging"));
  }

  const { data } = supabase.storage
    .from(process.env.SUPABASE_INPUT_BUCKET)
    .getPublicUrl(`${authorId}.jpeg`);
  await prisma.profile.update({
    // @ts-ignore
    where: { authorId },
    data: {
      picture: data.publicUrl,
    },
  });
  return res.status(204).json();
};
