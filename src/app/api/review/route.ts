import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, json, ApiError } from "@/lib/api";
import { reviewSm2, DEFAULT_SM2 } from "@/lib/sm2";
import { z } from "zod";

// GET /api/review  -> 今日待複習隊列（dueDate <= now）+ 新單字補足
export async function GET() {
  const user = await getCurrentUser();
  if (!user?.id) throw new ApiError(401, "請先登入");

  const now = new Date();

  // 已學且到期的
  const due = await prisma.userWord.findMany({
    where: { userId: user.id, dueDate: { lte: now } },
    include: { word: true },
    orderBy: { dueDate: "asc" },
    take: 20,
  });

  // 若隊列不足，補「尚未學過」的新單字
  let fresh: any[] = [];
  if (due.length < 10) {
    const learnedIds = (
      await prisma.userWord.findMany({
        where: { userId: user.id },
        select: { wordId: true },
      })
    ).map((x) => x.wordId);

    fresh = await prisma.word.findMany({
      where: { id: { notIn: learnedIds.length ? learnedIds : ["__none__"] } },
      orderBy: { createdAt: "asc" },
      take: 10 - due.length,
    });
  }

  return json({
    due: due.map((d) => ({ userWordId: d.id, ...d.word, sm2: d })),
    fresh,
  });
}

// POST /api/review  -> 提交一張卡片的評分
// body: { userWordId?, wordId?, quality: 0|3|5 }
const reviewSchema = z.object({
  wordId: z.string(),
  userWordId: z.string().optional().nullable(),
  quality: z.union([z.literal(0), z.literal(3), z.literal(5)]),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ApiError(401, "請先登入");
  const body = await req.json().catch(() => ({}));
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "參數無效");

  const { wordId, userWordId, quality } = parsed.data;

  const existing = userWordId
    ? await prisma.userWord.findUnique({ where: { id: userWordId } })
    : await prisma.userWord.findUnique({
        where: { userId_wordId: { userId: user.id, wordId } },
      });

  const prev = existing
    ? { ease: existing.ease, interval: existing.interval, repetitions: existing.repetitions }
    : DEFAULT_SM2;

  const result = reviewSm2(prev, quality as 0 | 3 | 5);

  await prisma.userWord.upsert({
    where: { userId_wordId: { userId: user.id, wordId } },
    update: {
      ease: result.ease,
      interval: result.interval,
      repetitions: result.repetitions,
      dueDate: result.dueDate,
      lastReviewedAt: new Date(),
    },
    create: {
      userId: user.id,
      wordId,
      ease: result.ease,
      interval: result.interval,
      repetitions: result.repetitions,
      dueDate: result.dueDate,
      lastReviewedAt: new Date(),
    },
  });

  return json({ ok: true, nextDue: result.dueDate, interval: result.interval });
}
