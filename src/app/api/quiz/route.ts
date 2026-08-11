import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, json, ApiError } from "@/lib/api";
import { z } from "zod";

// GET /api/quiz?mode=zh-to-en|en-to-zh&count=10
// 從「已學過的單字」中取樣出題，選項含 3 個干擾項
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ApiError(401, "請先登入");

  const mode = req.nextUrl.searchParams.get("mode") === "en-to-zh" ? "en-to-zh" : "zh-to-en";
  const count = Math.min(20, Math.max(3, Number(req.nextUrl.searchParams.get("count")) || 10));

  const known = await prisma.userWord.findMany({
    where: { userId: user.id },
    include: { word: true },
  });
  const pool = known.length ? known.map((k) => k.word) : await prisma.word.findMany({ take: 50 });

  // 洗牌取 count 題
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  const allWords = await prisma.word.findMany({ select: { id: true, term: true, meaning: true } });

  const questions = shuffled.map((w) => {
    // 干擾項
    const distractors = allWords
      .filter((x) => x.id !== w.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = mode === "zh-to-en"
      ? shuffle([w.term, ...distractors.map((d) => d.term)])
      : shuffle([w.meaning, ...distractors.map((d) => d.meaning)]);
    return {
      wordId: w.id,
      prompt: mode === "zh-to-en" ? w.meaning : w.term,
      options,
      answer: mode === "zh-to-en" ? w.term : w.meaning,
    };
  });

  return json({ mode, questions });
}

const submitSchema = z.object({
  mode: z.enum(["zh-to-en", "en-to-zh"]),
  answers: z.array(z.object({ wordId: z.string(), chosen: z.string() })),
});

// POST /api/quiz  -> 批改並記錄
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user?.id) throw new ApiError(401, "請先登入");
  const body = await req.json().catch(() => ({}));
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "參數無效");

  const { mode, answers } = parsed.data;
  let correct = 0;

  for (const a of answers) {
    const word = await prisma.word.findUnique({ where: { id: a.wordId } });
    if (!word) continue;
    const isCorrect = mode === "zh-to-en" ? a.chosen === word.term : a.chosen === word.meaning;
    if (isCorrect) correct++;
    await prisma.quizResult.create({
      data: { userId: user.id, wordId: a.wordId, correct: isCorrect, mode },
    });
  }

  return json({ correct, total: answers.length, score: Math.round((correct / answers.length) * 100) });
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}
