// SM-2 間隔重複算法（SuperMemo 2，Anki 同款邏輯）
// quality: 0~5 的回憶品質。本平台簡化為：
//   5 = 完全記得（答對）
//   3 = 模糊想起（答對但猶豫）
//   0 = 完全忘記（答錯）

export type Sm2State = {
  ease: number; // 容易度因子，初始 2.5
  interval: number; // 間隔天數
  repetitions: number; // 連續正確次數
};

export type Sm2Result = Sm2State & { dueDate: Date };

export function reviewSm2(
  prev: Sm2State,
  quality: 0 | 3 | 5,
  now: Date = new Date()
): Sm2Result {
  let { ease, interval, repetitions } = prev;

  if (quality < 3) {
    // 答錯：重置連續次數，間隔回到 0（馬上重來）
    repetitions = 0;
    interval = 0;
  } else {
    repetitions += 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.round(interval * ease);
  }

  // 更新容易度因子
  ease = ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ease < 1.3) ease = 1.3;

  // 計算下次到期時間
  const dueDate = new Date(now);
  dueDate.setDate(dueDate.getDate() + interval);

  return { ease, interval, repetitions, dueDate };
}

export const DEFAULT_SM2: Sm2State = { ease: 2.5, interval: 0, repetitions: 0 };
