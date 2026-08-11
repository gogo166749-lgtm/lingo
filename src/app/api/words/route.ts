import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, json, ApiError } from "@/lib/api";
import { z } from "zod";

const createSchema = z.object({
  term: z.string().min(1).max(60),
  meaning: z.string().min(1).max(200),
  phonetic: z.string().max(60).optional().nullable(),
  example: z.string().max(300).optional().nullable(),
  exampleZh: z.string().max(300).optional().nullable(),
  level: z.string().max(20).optional().nullable(),
});

// GET /api/words?q=xxx  (詞庫搜尋，含是否已學標記)
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ApiError(401, "請先登入");
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";

  const words = await prisma.word.findMany({
    where: q
      ? {
          OR: [
            { term: { contains: q } },
            { meaning: { contains: q } },
          ],
        }
      : {},
    orderBy: { createdAt: "asc" },
    take: 100,
    include: {
      _count: { select: { userWords: true } },
    },
  });

  const learnedIds = new Set(
    (
      await prisma.userWord.findMany({
        where: { userId: user.id },
        select: { wordId: true },
      })
    ).map((x) => x.wordId)
  );

  return json({
    words: words.map((w) => ({
      ...w,
      learned: learnedIds.has(w.id),
    })),
  });
}

// POST /api/words  (用戶自建單字)
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ApiError(401, "請先登入");
  const body = await req.json().catch(() => ({}));
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, parsed.error.errors[0].message);

  const word = await prisma.word.create({
    data: { ...parsed.data, createdBy: user.id },
  });
  return json(word, 201);
}
