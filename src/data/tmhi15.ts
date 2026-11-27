import {
  HappinessInterpretation,
  HappinessLevelKey,
  QuestionItem,
  QuestionScores,
} from '../types/assessment';

export const RESPONSE_OPTIONS = [
  { value: 0, label: 'ไม่เลย', hint: '0' },
  { value: 1, label: 'เล็กน้อย', hint: '1' },
  { value: 2, label: 'มาก', hint: '2' },
  { value: 3, label: 'มากที่สุด', hint: '3' },
] as const;

export const PREFIX_OPTIONS = ['นาย', 'นาง', 'นางสาว', 'อื่นๆ'] as const;

export const OCCUPATION_OPTIONS = [
  'นักศึกษา / นักเรียน',
  'ข้าราชการ / รัฐวิสาหกิจ',
  'พนักงานบริษัทเอกชน',
  'ธุรกิจส่วนตัว / ค้าขาย',
  'เกษตรกร',
  'รับจ้างทั่วไป',
  'อาชีพอิสระ',
  'อื่นๆ',
] as const;

/**
 * แบบประเมินดัชนีชี้วัดความสุขคนไทย ฉบับสั้น 15 ข้อ (TMHI-15)
 * ตรงตามโครงสร้างฟิลด์ q1 - q15 ในตาราง ASSESSMENT_LOG
 * ข้อเชิงลบ (ให้คะแนนกลับทาง 3 -> 0): q3, q8, q12
 */
export const TMHI15_QUESTIONS: QuestionItem[] = [
  {
    id: 'q1',
    number: 1,
    text: 'ท่านรู้สึกว่าชีวิตของท่านมีความสุข',
    domain: 'สภาพจิตใจ',
    isNegative: false,
  },
  {
    id: 'q2',
    number: 2,
    text: 'ท่านรู้สึกภูมิใจในตนเอง',
    domain: 'สภาพจิตใจ',
    isNegative: false,
  },
  {
    id: 'q3',
    number: 3,
    text: 'ท่านต้องไปรับการรักษาพยาบาลเสมอๆ เพื่อจะได้ดำเนินชีวิตและทำงานได้',
    domain: 'สภาพจิตใจ',
    isNegative: true,
  },
  {
    id: 'q4',
    number: 4,
    text: 'ท่านพึงพอใจในรูปร่างหน้าตาของตนเอง',
    domain: 'สภาพจิตใจ',
    isNegative: false,
  },
  {
    id: 'q5',
    number: 5,
    text: 'ท่านมีสัมพันธภาพที่ดีกับเพื่อนบ้าน',
    domain: 'ปัจจัยสนับสนุน',
    isNegative: false,
  },
  {
    id: 'q6',
    number: 6,
    text: 'ท่านรู้สึกว่าตนเองประสบความสำเร็จและความก้าวหน้าในชีวิต',
    domain: 'สมรรถภาพของจิตใจ',
    isNegative: false,
  },
  {
    id: 'q7',
    number: 7,
    text: 'ท่านมั่นใจว่าจะสามารถเผชิญกับเหตุการณ์ร้ายแรงที่เกิดขึ้นในชีวิตได้',
    domain: 'สมรรถภาพของจิตใจ',
    isNegative: false,
  },
  {
    id: 'q8',
    number: 8,
    text: 'ท่านรู้สึกหงุดหงิดหรือเสียใจเมื่อสิ่งต่างๆ ไม่เป็นไปตามความคาดหวัง',
    domain: 'สมรรถภาพของจิตใจ',
    isNegative: true,
  },
  {
    id: 'q9',
    number: 9,
    text: 'ท่านสามารถปฏิบัติกิจวัตรประจำวันต่างๆ ด้วยตนเองได้อย่างคล่องแคล่ว',
    domain: 'สมรรถภาพของจิตใจ',
    isNegative: false,
  },
  {
    id: 'q10',
    number: 10,
    text: 'ท่านรู้สึกเป็นสุขในการช่วยเหลือผู้อื่นที่มีปัญหา',
    domain: 'คุณภาพของจิตใจ',
    isNegative: false,
  },
  {
    id: 'q11',
    number: 11,
    text: 'ท่านมีความสุขเมื่อได้เริ่มต้นทำงานใหม่ๆ หรือเรียนรู้สิ่งใหม่',
    domain: 'คุณภาพของจิตใจ',
    isNegative: false,
  },
  {
    id: 'q12',
    number: 12,
    text: 'ท่านรู้สึกว่าชีวิตของท่านไร้ค่า ไม่มีประโยชน์',
    domain: 'สภาพจิตใจ',
    isNegative: true,
  },
  {
    id: 'q13',
    number: 13,
    text: 'ท่านมีเพื่อนหรือญาติพี่น้องคอยให้ความช่วยเหลือเมื่อท่านต้องการ',
    domain: 'ปัจจัยสนับสนุน',
    isNegative: false,
  },
  {
    id: 'q14',
    number: 14,
    text: 'ท่านมั่นใจว่าชุมชนที่ท่านอยู่อาศัยมีความปลอดภัย',
    domain: 'ปัจจัยสนับสนุน',
    isNegative: false,
  },
  {
    id: 'q15',
    number: 15,
    text: 'ท่านมีโอกาสได้พักผ่อนคลายเครียดตามความเหมาะสม',
    domain: 'คุณภาพของจิตใจ',
    isNegative: false,
  },
];

export const HAPPINESS_LEVELS: Record<HappinessLevelKey, HappinessInterpretation> = {
  high: {
    key: 'high',
    label: 'มีความสุขมากกว่าคนทั่วไป',
    rangeText: '33 – 45 คะแนน',
    minScore: 33,
    maxScore: 45,
    emoji: '🌟😊',
    imagePath: '/src/assets/images/result_high_happiness_1795768435201.jpg',
    headline: 'สุขภาพจิตและความสุขอยู่ในระดับดีมาก',
    summary:
      'ท่านมีความพึงพอใจในชีวิต มีความภูมิใจในตนเอง สามารถรับมือกับปัญหาได้ดี และมีแรงสนับสนุนทางสังคมรอบตัวที่แข็งแรง',
    recommendations: [
      'รักษาสมดุลระหว่างการเรียน การทำงาน และการพักผ่อนให้ต่อเนื่อง',
      'แบ่งปันพลังบวกและคอยรับฟังหรือช่วยเหลือคนรอบข้างเมื่อมีโอกาส',
      'ตั้งเป้าหมายพัฒนาตนเองในด้านที่สนใจเพื่อสร้างความหมายในชีวิตอย่างยั่งยืน',
      'ตรวจเช็กสุขภาพใจเป็นระยะทุก 1–3 เดือน เพื่อเฝ้าระวังความเปลี่ยนแปลง',
    ],
    accentColor: '#D99B1E',
    surfaceClass: 'bg-[#FEF9E7]',
    borderClass: 'border-[#F3D88B]',
    textClass: 'text-[#8C5E05]',
  },
  average: {
    key: 'average',
    label: 'มีความสุขเท่ากับคนทั่วไป',
    rangeText: '27 – 32 คะแนน',
    minScore: 27,
    maxScore: 32,
    emoji: '🌿🙂',
    imagePath: '/src/assets/images/result_average_happiness_1795768433982.jpg',
    headline: 'ระดับความสุขอยู่ในเกณฑ์ปกติสมดุล',
    summary:
      'ท่านสามารถดำเนินชีวิตประจำวันและปรับตัวต่อสถานการณ์ต่างๆ ได้ดีในภาพรวม แต่อาจมีความเหนื่อยล้าหรือความกังวลบางช่วงเวลา',
    recommendations: [
      'จัดสรรเวลาให้ตนเองได้พักผ่อนคลายเครียดหรือทำกิจกรรมที่ชอบอย่างน้อยสัปดาห์ละ 2–3 ครั้ง',
      'ฝึกสังเกตอารมณ์และความคิด เมื่อรู้สึกกดดันให้ลองหยุดพักและหายใจเข้า-ออกช้าๆ',
      'พูดคุยแลกเปลี่ยนเรื่องราวกับครอบครัวหรือเพื่อนสนิทเพื่อเสริมแรงใจ',
      'ออกกำลังกายเบาๆ และนอนหลับให้เพียงพอเพื่อเสริมพลังกายและสมอง',
    ],
    accentColor: '#7C5CBF',
    surfaceClass: 'bg-[#F8F5FF]',
    borderClass: 'border-[#DFD2FC]',
    textClass: 'text-[#5B3E9E]',
  },
  low: {
    key: 'low',
    label: 'มีความสุขน้อยกว่าคนทั่วไป',
    rangeText: '0 – 26 คะแนน',
    minScore: 0,
    maxScore: 26,
    emoji: '🫂💜',
    imagePath: '/src/assets/images/result_low_happiness_1795768434314.jpg',
    headline: 'ช่วงนี้ใจอาจกำลังเหนื่อยล้า ควรได้รับการดูแลเป็นพิเศษ',
    summary:
      'ท่านอาจกำลังเผชิญกับความเครียด ความกังวล หรือขาดโอกาสพักผ่อนฟื้นฟูจิตใจ การขอคำปรึกษาและการดูแลตนเองอย่างอ่อนโยนจะช่วยให้สถานการณ์ดีขึ้นได้',
    recommendations: [
      'เปิดใจพูดคุยระบายความรู้สึกกับคนในครอบครัว เพื่อนที่ไว้ใจ หรืออาจารย์ที่ปรึกษา',
      'ลดภาระหรือกิจกรรมที่ไม่จำเป็นชั่วคราว และให้เวลากับการพักผ่อนนอนหลับให้เพียงพอ',
      'หากรู้สึกท้อแท้หรือเครียดสะสมต่อเนื่อง สามารถโทรสายด่วนสุขภาพจิต 1323 (กรมสุขภาพจิต) ฟรี ตลอด 24 ชั่วโมง',
      'กลับมาทำแบบประเมินซ้ำในอีก 2–4 สัปดาห์ เพื่อติดตามแนวโน้มความสุขของตนเอง',
    ],
    accentColor: '#7E22CE',
    surfaceClass: 'bg-[#F4EEFF]',
    borderClass: 'border-[#D5C3FA]',
    textClass: 'text-[#4F3388]',
  },
};

export function scoreQuestion(rawValue: number, isNegative: boolean): number {
  if (isNegative) {
    return 3 - rawValue;
  }
  return rawValue;
}

export function calculateAssessmentResult(rawAnswers: Record<keyof QuestionScores, number>): {
  scoredAnswers: QuestionScores;
  totalScore: number;
  interpretation: HappinessInterpretation;
  domainScores: { domain: string; score: number; maxScore: number }[];
} {
  const scored: Partial<QuestionScores> = {};
  let totalScore = 0;

  const domainMap: Record<string, { score: number; maxScore: number }> = {
    สภาพจิตใจ: { score: 0, maxScore: 0 },
    สมรรถภาพของจิตใจ: { score: 0, maxScore: 0 },
    คุณภาพของจิตใจ: { score: 0, maxScore: 0 },
    ปัจจัยสนับสนุน: { score: 0, maxScore: 0 },
  };

  for (const q of TMHI15_QUESTIONS) {
    const raw = rawAnswers[q.id];
    const pts = scoreQuestion(raw, q.isNegative);
    scored[q.id] = pts;
    totalScore += pts;
    domainMap[q.domain].score += pts;
    domainMap[q.domain].maxScore += 3;
  }

  let interpretation: HappinessInterpretation;
  if (totalScore >= 33) {
    interpretation = HAPPINESS_LEVELS.high;
  } else if (totalScore >= 27) {
    interpretation = HAPPINESS_LEVELS.average;
  } else {
    interpretation = HAPPINESS_LEVELS.low;
  }

  const domainScores = Object.entries(domainMap).map(([domain, val]) => ({
    domain,
    score: val.score,
    maxScore: val.maxScore,
  }));

  return {
    scoredAnswers: scored as QuestionScores,
    totalScore,
    interpretation,
    domainScores,
  };
}

export function getInterpretationByScore(score: number): HappinessInterpretation {
  if (score >= 33) return HAPPINESS_LEVELS.high;
  if (score >= 27) return HAPPINESS_LEVELS.average;
  return HAPPINESS_LEVELS.low;
}
