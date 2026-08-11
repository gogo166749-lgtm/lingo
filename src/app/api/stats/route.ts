import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, json, ApiError } from "@/lib/api";

// GET /api/stats -> 學習進度總覽
export async function GET() {
  const user = await getCurrentUser();
  if (!user?.id) throw new ApiError(401, "請先登入");

  const now = new Date();
  const [learned, dueCount, totalWords, correctCount, totalQuizzes] = await Promise.all([
    prisma.userWord.count({ where: { userId: user.id } }),
    prisma.userWord.count({ where: { userId: user.id, dueDate: { lte: now } } }),
    prisma.word.count(),
    prisma.quizResult.count({ where: { userId: user.id, correct: true } }),
    prisma.quizResult.count({ where: { userId: user.id } }),
  ]);

  // 連續學習天數（以 userWord.lastReviewedAt 與 quizResult.createdAt 估算近 30 天活躍日）
  const activity = await prisma.quizResult.findMany({
    where: { userId: user.id },
    select: { createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  const reviewedDays = new Set(
    activity.map((a) => a.createdAt.toISOString().slice(0, 10))
  );
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 365; i++) {
    const key = d.toISOString().slice(0, 10);
    if (reviewedDays.has(key)) streak++;
    else if (i > 0) break; // 今天還沒練就從昨天算；斷一天就停
    d.setDate(d.getDate() - 1);
  }

  return json({
    learned,
    dueCount,
    totalWords,
    notLearned: Math.max(0, totalWords - learned),
    quizAccuracy: totalQuizzes ? Math.round((correctCount / totalQuizzes) * 100) : 0,
    streak,
  });
}
