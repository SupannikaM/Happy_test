import React from 'react';
import {
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  RefreshCw,
  Smile,
  Users,
} from 'lucide-react';
import { HAPPINESS_LEVELS, getInterpretationByScore } from '../data/tmhi15';
import { AssessmentLog, Member } from '../types/assessment';

interface DashboardViewProps {
  currentMember: Member | null;
  members: Member[];
  logs: AssessmentLog[];
  isLoading: boolean;
  hasGoogleToken: boolean;
  onRefresh: () => void;
  onStartAssessment: () => void;
  onOpenAuth: () => void;
  onViewCriteria: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentMember,
  members,
  logs,
  isLoading,
  hasGoogleToken,
  onRefresh,
  onStartAssessment,
  onOpenAuth,
  onViewCriteria,
}) => {
  const totalMembers = members.length;
  const totalAssessments = logs.length;

  const avgScore =
    totalAssessments > 0
      ? logs.reduce((sum, l) => sum + l.total_score, 0) / totalAssessments
      : 0;

  let highCount = 0;
  let averageCount = 0;
  let lowCount = 0;

  for (const log of logs) {
    const level = getInterpretationByScore(log.total_score);
    if (level.key === 'high') highCount++;
    else if (level.key === 'average') averageCount++;
    else lowCount++;
  }

  const healthyRatio =
    totalAssessments > 0
      ? Math.round(((highCount + averageCount) / totalAssessments) * 100)
      : 0;

  // SVG Donut calculation
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const highFrac = totalAssessments > 0 ? highCount / totalAssessments : 0;
  const avgFrac = totalAssessments > 0 ? averageCount / totalAssessments : 0;
  const lowFrac = totalAssessments > 0 ? lowCount / totalAssessments : 0;

  const highLen = highFrac * circumference;
  const avgLen = avgFrac * circumference;
  const lowLen = lowFrac * circumference;

  const memberMap = new Map<string, Member>();
  for (const m of members) {
    memberMap.set(m.email_id.trim().toLowerCase(), m);
  }

  const recentLogs = [...logs].reverse().slice(0, 8);

  return (
    <div className="space-y-8">
      {/* Top Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl bg-white border border-[#EAE2F8] overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#6545A6]">
              แดชบอร์ดสถิติภาพรวม <span aria-hidden="true">·</span> ดัชนีชี้วัดความสุขคนไทย (TMHI-15)
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#231942] leading-snug text-balance">
              {currentMember
                ? `สวัสดี ${currentMember.prefix}${currentMember.name} ${currentMember.lname}`
                : 'สำรวจระดับความสุขและสุขภาพจิตของคุณใน 3 นาที'}
            </h1>
            <p className="text-sm sm:text-base text-[#4A4063] leading-relaxed max-w-xl">
              {currentMember
                ? `พร้อมสำหรับการประเมินความสุขครั้งใหม่หรือดูสถิติล่าสุดของคุณ (${currentMember.occupation})`
                : 'แบบประเมินมาตรฐานกรมสุขภาพจิต 15 ข้อ คำนวณคะแนนอัตโนมัติ แปรผลพร้อมคำแนะนำ และบันทึกประวัติลง Google Sheets'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {currentMember ? (
              <button
                type="button"
                onClick={onStartAssessment}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors whitespace-nowrap min-h-[44px]"
              >
                <span>เริ่มทำแบบประเมิน 15 ข้อ</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors whitespace-nowrap min-h-[44px]"
              >
                <span>เข้าสู่ระบบ / สมัครสมาชิก</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onViewCriteria}
              className="px-4 py-2.5 text-sm font-semibold text-[#4F3388] bg-[#FEF9E7] hover:bg-[#FDF0C4] border border-[#F3D88B] rounded-xl transition-colors whitespace-nowrap min-h-[44px]"
            >
              ดูเกณฑ์การแปรผล
            </button>

            {hasGoogleToken && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#4A4063] hover:text-[#231942] rounded-xl border border-[#EAE2F8] hover:bg-[#F8F5FF] transition-colors whitespace-nowrap min-h-[44px]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>อัปเดตข้อมูล</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FEF9E7] min-h-[200px] lg:min-h-full">
          <img
            src="/src/assets/images/wellness_hero_banner_1795768433911.jpg"
            alt="ภาพประกอบแบบประเมินความสุขของคนไทย"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#EAE2F8] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#4A4063]">
            <span>สมาชิกทั้งหมด</span>
            <Users className="h-4 w-4 text-[#7C5CBF]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#231942] font-mono tabular-nums">
            {isLoading ? '—' : totalMembers}
          </p>
          <p className="text-xs text-[#4A4063]">ผู้ลงทะเบียนในฐานข้อมูล</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#EAE2F8] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#4A4063]">
            <span>จำนวนการประเมินทั้งหมด</span>
            <ClipboardCheck className="h-4 w-4 text-[#7C5CBF]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#231942] font-mono tabular-nums">
            {isLoading ? '—' : totalAssessments}
          </p>
          <p className="text-xs text-[#4A4063]">ครั้งที่บันทึกผลสำเร็จ</p>
        </div>

        <div className="rounded-2xl bg-[#FEF9E7]/80 border border-[#F0E6C8] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#4A4063]">
            <span>คะแนนความสุขเฉลี่ย</span>
            <BarChart3 className="h-4 w-4 text-[#D99B1E]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#231942] font-mono tabular-nums">
            {isLoading ? '—' : totalAssessments > 0 ? avgScore.toFixed(1) : '0.0'}
            <span className="text-sm font-normal text-[#4A4063] ml-1">/ 45</span>
          </p>
          <p className="text-xs text-[#4A4063]">
            {totalAssessments > 0
              ? getInterpretationByScore(Math.round(avgScore)).label
              : 'ยังไม่มีข้อมูลการประเมิน'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F8F5FF] border border-[#DFD2FC] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#4A4063]">
            <span>ความสุขระดับปกติขึ้นไป</span>
            <Smile className="h-4 w-4 text-[#6545A6]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#4F3388] font-mono tabular-nums">
            {isLoading ? '—' : `${healthyRatio}%`}
          </p>
          <p className="text-xs text-[#4A4063]">คะแนนตั้งแต่ 27 คะแนนขึ้นไป</p>
        </div>
      </section>

      {/* Statistics Chart + Scoring Criteria Side-by-Side */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Distribution Chart */}
        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#231942]">
                สัดส่วนผลการประเมินความสุข
              </h2>
              <p className="text-xs text-[#4A4063]">
                จำแนกตามเกณฑ์คะแนนมาตรฐาน TMHI-15 ทั้งหมด {totalAssessments} ครั้ง
              </p>
            </div>
          </div>

          {totalAssessments === 0 ? (
            <div className="rounded-xl bg-[#FFFDF5] border border-[#F0E6C8] p-8 text-center space-y-3">
              <p className="text-sm font-medium text-[#231942]">
                ยังไม่มีประวัติการทำแบบประเมินในระบบ
              </p>
              <p className="text-xs text-[#4A4063]">
                เมื่อมีสมาชิกทำแบบประเมิน 15 ข้อครบถ้วน สถิติจะแสดงที่นี่โดยอัตโนมัติ
              </p>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
              {/* SVG Donut Chart */}
              <div className="relative h-40 w-40 shrink-0">
                <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
                  <circle
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke="#F4F0FA"
                    strokeWidth="18"
                  />
                  {highLen > 0 && (
                    <circle
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke="#EAB308"
                      strokeWidth="18"
                      strokeDasharray={`${highLen} ${circumference}`}
                      strokeDashoffset={0}
                    />
                  )}
                  {avgLen > 0 && (
                    <circle
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke="#7C5CBF"
                      strokeWidth="18"
                      strokeDasharray={`${avgLen} ${circumference}`}
                      strokeDashoffset={-highLen}
                    />
                  )}
                  {lowLen > 0 && (
                    <circle
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke="#C084FC"
                      strokeWidth="18"
                      strokeDasharray={`${lowLen} ${circumference}`}
                      strokeDashoffset={-(highLen + avgLen)}
                    />
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#231942]">
                    {totalAssessments}
                  </span>
                  <span className="text-[11px] text-[#4A4063]">ครั้งทั้งหมด</span>
                </div>
              </div>

              {/* Distribution Bars */}
              <div className="flex-1 w-full space-y-4">
                {[
                  {
                    label: HAPPINESS_LEVELS.high.label,
                    count: highCount,
                    color: '#EAB308',
                    emoji: HAPPINESS_LEVELS.high.emoji,
                  },
                  {
                    label: HAPPINESS_LEVELS.average.label,
                    count: averageCount,
                    color: '#7C5CBF',
                    emoji: HAPPINESS_LEVELS.average.emoji,
                  },
                  {
                    label: HAPPINESS_LEVELS.low.label,
                    count: lowCount,
                    color: '#C084FC',
                    emoji: HAPPINESS_LEVELS.low.emoji,
                  },
                ].map((row) => {
                  const pct = totalAssessments > 0 ? Math.round((row.count / totalAssessments) * 100) : 0;
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#231942]">
                          <span className="mr-1.5" aria-hidden="true">{row.emoji}</span>
                          {row.label}
                        </span>
                        <span className="font-mono tabular-nums text-[#4A4063]">
                          {row.count} ครั้ง ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#F4F0FA] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Criteria Summary Card on Dashboard */}
        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#231942]">
                เกณฑ์คะแนนการแปรผล (เต็ม 45 คะแนน)
              </h2>
              <p className="text-xs text-[#4A4063]">
                คำนวณจาก 15 ข้อคำถาม (ข้อเชิงบวก 0–3 และข้อเชิงลบ 3–0)
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EFE9FE]">
            {[HAPPINESS_LEVELS.high, HAPPINESS_LEVELS.average, HAPPINESS_LEVELS.low].map(
              (item) => (
                <div key={item.key} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#231942]">
                      <span className="mr-1.5" aria-hidden="true">{item.emoji}</span>
                      {item.label}
                    </p>
                    <p className="text-xs text-[#4A4063] leading-relaxed">{item.headline}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#4F3388] shrink-0 whitespace-nowrap pt-0.5">
                    {item.rangeText}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* Recent Assessments Table */}
      <section className="rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#231942]">รายการประเมินล่าสุด</h2>
            <p className="text-xs text-[#4A4063]">
              บันทึกข้อมูลแบบเรียลไทม์จากตาราง ASSESSMENT_LOG
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-11 rounded-xl bg-[#F8F5FF] animate-pulse" />
            ))}
          </div>
        ) : recentLogs.length === 0 ? (
          <p className="text-sm text-[#4A4063] py-6 text-center">
            ยังไม่มีบันทึกการประเมินล่าสุด
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#EFE9FE] text-xs text-[#4A4063]">
                  <th className="py-2.5 pr-4 text-left font-medium">รหัสประวัติ</th>
                  <th className="py-2.5 px-4 text-left font-medium">ผู้ประเมิน / อาชีพ</th>
                  <th className="py-2.5 px-4 text-left font-medium">วัน-เวลาที่ประเมิน</th>
                  <th className="py-2.5 px-4 text-right font-medium">คะแนนรวม</th>
                  <th className="py-2.5 pl-4 text-left font-medium">ผลการแปรผล</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8F5FF] tabular-nums">
                {recentLogs.map((log) => {
                  const member = memberMap.get(log.email_id.trim().toLowerCase());
                  const interp = getInterpretationByScore(log.total_score);
                  return (
                    <tr key={`${log.log_id}-${log.date_time}`} className="hover:bg-[#FEF9E7]/50">
                      <td className="py-3 pr-4 font-mono text-xs text-[#6545A6] whitespace-nowrap">
                        {log.log_id}
                      </td>
                      <td className="py-3 px-4 text-[#231942]">
                        {member ? (
                          <span>
                            {member.prefix}
                            {member.name} {member.lname}
                            <span className="mx-1.5 text-[#C4B0F8]">·</span>
                            <span className="text-xs text-[#4A4063]">{member.occupation}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-[#4A4063]">{log.email_id}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#4A4063] whitespace-nowrap">
                        {log.date_time}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#231942] whitespace-nowrap">
                        {log.total_score} / 45
                      </td>
                      <td className="py-3 pl-4 text-xs font-medium text-[#231942] whitespace-nowrap">
                        <span className="mr-1.5" aria-hidden="true">{interp.emoji}</span>
                        {log.result_text || interp.label}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
