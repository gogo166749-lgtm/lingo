import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 內建精選單字（程度分佈 A1~B1，實用日常生活詞）
const WORDS: {
  term: string;
  phonetic: string;
  meaning: string;
  example: string;
  exampleZh: string;
  level: string;
}[] = [
  { term: "apple", phonetic: "/ˈæp.əl/", meaning: "蘋果", example: "She ate a red apple.", exampleZh: "她吃了一顆紅蘋果。", level: "A1" },
  { term: "book", phonetic: "/bʊk/", meaning: "書", example: "I read a book every night.", exampleZh: "我每晚讀一本書。", level: "A1" },
  { term: "happy", phonetic: "/ˈhæp.i/", meaning: "快樂的", example: "He is happy today.", exampleZh: "他今天很快樂。", level: "A1" },
  { term: "water", phonetic: "/ˈwɔː.tər/", meaning: "水", example: "Can I have a glass of water?", exampleZh: "我可以喝杯水嗎？", level: "A1" },
  { term: "friend", phonetic: "/frend/", meaning: "朋友", example: "She is my best friend.", exampleZh: "她是我最好的朋友。", level: "A1" },
  { term: "school", phonetic: "/skuːl/", meaning: "學校", example: "The children go to school.", exampleZh: "孩子們去上學。", level: "A1" },
  { term: "eat", phonetic: "/iːt/", meaning: "吃", example: "We eat dinner at seven.", exampleZh: "我們七點吃晚餐。", level: "A1" },
  { term: "run", phonetic: "/rʌn/", meaning: "跑", example: "He likes to run in the park.", exampleZh: "他喜歡在公園跑步。", level: "A1" },
  { term: "big", phonetic: "/bɪɡ/", meaning: "大的", example: "They live in a big house.", exampleZh: "他們住在一棟大房子裡。", level: "A1" },
  { term: "small", phonetic: "/smɔːl/", meaning: "小的", example: "She has a small dog.", exampleZh: "她有一隻小狗。", level: "A1" },
  { term: "improve", phonetic: "/ɪmˈpruːv/", meaning: "改善；增進", example: "I want to improve my English.", exampleZh: "我想增進我的英文。", level: "A2" },
  { term: "decide", phonetic: "/dɪˈsaɪd/", meaning: "決定", example: "We decided to go home.", exampleZh: "我們決定回家。", level: "A2" },
  { term: "believe", phonetic: "/bɪˈliːv/", meaning: "相信", example: "I believe you.", exampleZh: "我相信你。", level: "A2" },
  { term: "comfortable", phonetic: "/ˈkʌm.fə.tə.bəl/", meaning: "舒服的", example: "This chair is very comfortable.", exampleZh: "這張椅子很舒服。", level: "A2" },
  { term: "exercise", phonetic: "/ˈek.sə.saɪz/", meaning: "運動；練習", example: "Daily exercise is healthy.", exampleZh: "每天運動有益健康。", level: "A2" },
  { term: "suggest", phonetic: "/səˈdʒest/", meaning: "建議", example: "Can you suggest a book?", exampleZh: "你可以推薦一本書嗎？", level: "B1" },
  { term: "achieve", phonetic: "/əˈtʃiːv/", meaning: "達成；實現", example: "She achieved her goal.", exampleZh: "她達成了目標。", level: "B1" },
  { term: "require", phonetic: "/rɪˈkwaɪər/", meaning: "需要；要求", example: "The job requires English.", exampleZh: "這份工作需要英文。", level: "B1" },
  { term: "benefit", phonetic: "/ˈben.ə.fɪt/", meaning: "好處；受益", example: "Reading has many benefits.", exampleZh: "閱讀有很多好處。", level: "B1" },
  { term: "environment", phonetic: "/ɪnˈvaɪ.rən.mənt/", meaning: "環境", example: "We must protect the environment.", exampleZh: "我們必須保護環境。", level: "B1" },
];

async function main() {
  console.log("🌱 填充內建單字...");

  // 清空舊的系統單字（保留用戶自建：createdBy 非 null）
  const existing = await prisma.word.findMany({ where: { createdBy: null } });
  if (existing.length) {
    await prisma.word.deleteMany({ where: { createdBy: null } });
  }

  let added = 0;
  for (const w of WORDS) {
    const exist = await prisma.word.findFirst({ where: { term: w.term, createdBy: null } });
    if (!exist) {
      await prisma.word.create({ data: { ...w, createdBy: null } });
      added++;
    }
  }

  const count = await prisma.word.count({ where: { createdBy: null } });
  console.log(`✅ 內建單字就緒：共 ${count} 個`);
  void added;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
