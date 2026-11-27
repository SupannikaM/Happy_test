export type AppTab = 'dashboard' | 'assessment' | 'history' | 'criteria';

export interface Member {
  email_id: string;
  prefix: string;
  name: string;
  lname: string;
  dob: string; // 8-digit DDMMYYYY (e.g., 18042545)
  occupation: string;
}

export interface QuestionItem {
  id: keyof QuestionScores;
  number: number;
  text: string;
  domain: 'สภาพจิตใจ' | 'สมรรถภาพของจิตใจ' | 'คุณภาพของจิตใจ' | 'ปัจจัยสนับสนุน';
  isNegative: boolean;
}

export interface QuestionScores {
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  q5: number;
  q6: number;
  q7: number;
  q8: number;
  q9: number;
  q10: number;
  q11: number;
  q12: number;
  q13: number;
  q14: number;
  q15: number;
}

export type HappinessLevelKey = 'high' | 'average' | 'low';

export type HappinessResultText =
  | 'มีความสุขมากกว่าคนทั่วไป'
  | 'มีความสุขเท่ากับคนทั่วไป'
  | 'มีความสุขน้อยกว่าคนทั่วไป';

export interface HappinessInterpretation {
  key: HappinessLevelKey;
  label: HappinessResultText;
  rangeText: string;
  minScore: number;
  maxScore: number;
  emoji: string;
  imagePath: string;
  headline: string;
  summary: string;
  recommendations: string[];
  accentColor: string;
  surfaceClass: string;
  borderClass: string;
  textClass: string;
}

export interface AssessmentLog extends QuestionScores {
  log_id: string;
  email_id: string;
  date_time: string;
  total_score: number;
  result_text: HappinessResultText | string;
}

export interface SpreadsheetInfo {
  title: string;
  sheetNames: string[];
  hasMemberSheet: boolean;
  hasLogSheet: boolean;
}
