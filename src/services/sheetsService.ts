import { AssessmentLog, Member, SpreadsheetInfo } from '../types/assessment';

export const SPREADSHEET_ID = '15ScDm-FMvDevQCCj0tBk1LTQkX1aeynCJUhHBwtnQl0';
export const MEMBER_SHEET_NAME = 'MEMBER';
export const ASSESSMENT_LOG_SHEET_NAME = 'ASSESSMENT_LOG';

export const MEMBER_HEADERS = [
  'email_id',
  'prefix',
  'name',
  'lname',
  'dob',
  'occupation',
];

export const ASSESSMENT_LOG_HEADERS = [
  'log_id',
  'email_id',
  'date_time',
  'q1',
  'q2',
  'q3',
  'q4',
  'q5',
  'q6',
  'q7',
  'q8',
  'q9',
  'q10',
  'q11',
  'q12',
  'q13',
  'q14',
  'q15',
  'total_score',
  'result_text',
];

const BASE_URL = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}`;

export class SheetsApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function sheetsFetch<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = '';
    try {
      const errJson = await res.json();
      detail = errJson?.error?.message || '';
    } catch {
      detail = res.statusText;
    }

    if (res.status === 401) {
      throw new SheetsApiError(
        'สิทธิ์การเชื่อมต่อ Google Sheets หมดอายุ กรุณากดเชื่อมต่อบัญชี Google ใหม่อีกครั้ง',
        401
      );
    }
    if (res.status === 403) {
      throw new SheetsApiError(
        `บัญชี Google นี้ไม่มีสิทธิ์แก้ไขสเปรดชีต (${SPREADSHEET_ID}) กรุณาตรวจสอบสิทธิ์การแชร์ใน Google Sheets (${detail})`,
        403
      );
    }
    if (res.status === 404) {
      throw new SheetsApiError(
        `ไม่พบสเปรดชีต ID: ${SPREADSHEET_ID} กรุณาตรวจสอบว่าไฟล์มีอยู่จริง`,
        404
      );
    }
    throw new SheetsApiError(
      detail || `เกิดข้อผิดพลาดในการเชื่อมต่อ Google Sheets (${res.status})`,
      res.status
    );
  }

  return res.json() as Promise<T>;
}

export async function inspectSpreadsheet(token: string): Promise<SpreadsheetInfo> {
  const data = await sheetsFetch<{
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>(`${BASE_URL}?fields=properties.title,sheets.properties.title`, token);

  const sheetNames = (data.sheets || [])
    .map((s) => s.properties?.title || '')
    .filter(Boolean);

  return {
    title: data.properties?.title || 'Google Sheets Database',
    sheetNames,
    hasMemberSheet: sheetNames.includes(MEMBER_SHEET_NAME),
    hasLogSheet: sheetNames.includes(ASSESSMENT_LOG_SHEET_NAME),
  };
}

export async function initializeMissingSheets(
  token: string,
  createMember: boolean,
  createLog: boolean
): Promise<void> {
  const requests: { addSheet: { properties: { title: string } } }[] = [];
  if (createMember) {
    requests.push({ addSheet: { properties: { title: MEMBER_SHEET_NAME } } });
  }
  if (createLog) {
    requests.push({ addSheet: { properties: { title: ASSESSMENT_LOG_SHEET_NAME } } });
  }

  if (requests.length > 0) {
    await sheetsFetch(`${BASE_URL}:batchUpdate`, token, {
      method: 'POST',
      body: JSON.stringify({ requests }),
    });
  }

  if (createMember) {
    await sheetsFetch(
      `${BASE_URL}/values/${encodeURIComponent(`${MEMBER_SHEET_NAME}!A1:F1`)}?valueInputOption=RAW`,
      token,
      {
        method: 'PUT',
        body: JSON.stringify({
          range: `${MEMBER_SHEET_NAME}!A1:F1`,
          majorDimension: 'ROWS',
          values: [MEMBER_HEADERS],
        }),
      }
    );
  }

  if (createLog) {
    await sheetsFetch(
      `${BASE_URL}/values/${encodeURIComponent(`${ASSESSMENT_LOG_SHEET_NAME}!A1:T1`)}?valueInputOption=RAW`,
      token,
      {
        method: 'PUT',
        body: JSON.stringify({
          range: `${ASSESSMENT_LOG_SHEET_NAME}!A1:T1`,
          majorDimension: 'ROWS',
          values: [ASSESSMENT_LOG_HEADERS],
        }),
      }
    );
  }
}

export async function ensureSheetHeadersIfEmpty(
  token: string,
  sheetName: string,
  headers: string[]
): Promise<void> {
  const range = `${sheetName}!A1:${String.fromCharCode(64 + headers.length)}1`;
  const existing = await sheetsFetch<{ values?: string[][] }>(
    `${BASE_URL}/values/${encodeURIComponent(range)}`,
    token
  );
  const firstRow = existing.values?.[0] || [];
  if (firstRow.length === 0) {
    await sheetsFetch(
      `${BASE_URL}/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
      token,
      {
        method: 'PUT',
        body: JSON.stringify({
          range,
          majorDimension: 'ROWS',
          values: [headers],
        }),
      }
    );
  }
}

export async function fetchMembers(token: string): Promise<Member[]> {
  const range = `${MEMBER_SHEET_NAME}!A1:F`;
  const data = await sheetsFetch<{ values?: string[][] }>(
    `${BASE_URL}/values/${encodeURIComponent(range)}`,
    token
  );

  const rows = data.values || [];
  const members: Member[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;
    const firstCell = (row[0] || '').trim().toLowerCase();
    if (i === 0 && (firstCell === 'email_id' || firstCell === 'อีเมล')) {
      continue;
    }
    if (!firstCell) continue;

    members.push({
      email_id: (row[0] || '').trim(),
      prefix: (row[1] || '').trim(),
      name: (row[2] || '').trim(),
      lname: (row[3] || '').trim(),
      dob: (row[4] || '').trim().padStart(8, '0'),
      occupation: (row[5] || '').trim(),
    });
  }

  return members;
}

export async function appendMember(token: string, member: Member): Promise<void> {
  await ensureSheetHeadersIfEmpty(token, MEMBER_SHEET_NAME, MEMBER_HEADERS);

  const range = `${MEMBER_SHEET_NAME}!A:F`;
  await sheetsFetch(
    `${BASE_URL}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values: [
          [
            member.email_id.trim(),
            member.prefix.trim(),
            member.name.trim(),
            member.lname.trim(),
            member.dob.trim(),
            member.occupation.trim(),
          ],
        ],
      }),
    }
  );
}

export async function fetchAssessmentLogs(token: string): Promise<AssessmentLog[]> {
  const range = `${ASSESSMENT_LOG_SHEET_NAME}!A1:T`;
  const data = await sheetsFetch<{ values?: string[][] }>(
    `${BASE_URL}/values/${encodeURIComponent(range)}`,
    token
  );

  const rows = data.values || [];
  const logs: AssessmentLog[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;
    const firstCell = (row[0] || '').trim().toLowerCase();
    if (i === 0 && (firstCell === 'log_id' || firstCell === 'รหัสประวัติการประเมิน')) {
      continue;
    }
    if (!firstCell && !(row[1] || '').trim()) continue;

    const toNum = (val?: string) => {
      const parsed = Number(val);
      return Number.isFinite(parsed) ? parsed : 0;
    };

    logs.push({
      log_id: (row[0] || '').trim(),
      email_id: (row[1] || '').trim(),
      date_time: (row[2] || '').trim(),
      q1: toNum(row[3]),
      q2: toNum(row[4]),
      q3: toNum(row[5]),
      q4: toNum(row[6]),
      q5: toNum(row[7]),
      q6: toNum(row[8]),
      q7: toNum(row[9]),
      q8: toNum(row[10]),
      q9: toNum(row[11]),
      q10: toNum(row[12]),
      q11: toNum(row[13]),
      q12: toNum(row[14]),
      q13: toNum(row[15]),
      q14: toNum(row[16]),
      q15: toNum(row[17]),
      total_score: toNum(row[18]),
      result_text: (row[19] || '').trim(),
    });
  }

  return logs;
}

export async function appendAssessmentLog(token: string, log: AssessmentLog): Promise<void> {
  await ensureSheetHeadersIfEmpty(token, ASSESSMENT_LOG_SHEET_NAME, ASSESSMENT_LOG_HEADERS);

  const range = `${ASSESSMENT_LOG_SHEET_NAME}!A:T`;
  await sheetsFetch(
    `${BASE_URL}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values: [
          [
            log.log_id,
            log.email_id,
            log.date_time,
            log.q1,
            log.q2,
            log.q3,
            log.q4,
            log.q5,
            log.q6,
            log.q7,
            log.q8,
            log.q9,
            log.q10,
            log.q11,
            log.q12,
            log.q13,
            log.q14,
            log.q15,
            log.total_score,
            log.result_text,
          ],
        ],
      }),
    }
  );
}

export function formatBangkokDateTime(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const hh = map.hour === '24' ? '00' : map.hour;
  return `${map.year}-${map.month}-${map.day} ${hh}:${map.minute}:${map.second}`;
}

export function generateNextLogId(existingLogs: AssessmentLog[]): string {
  let maxNum = 0;
  for (const log of existingLogs) {
    const match = log.log_id.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const next = maxNum + 1;
  return `LOG-${String(next).padStart(4, '0')}`;
}
