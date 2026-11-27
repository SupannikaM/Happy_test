import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Eye,
  PlusCircle,
  TrendingUp,
  X,
} from 'lucide-react';
import { TMHI15_QUESTIONS, getInterpretationByScore } from '../data/tmhi15';
import { AssessmentLog, Member } from '../types/assessment';

interface HistoryViewProps {
  currentMember: Member | null;
  logs: AssessmentLog[];
  isLoading: boolean;
  onRequireAuth: () => void;
  onStartAssessment: () => void;
}

type LevelFilter = 'all' | 'high' | 'average' | 'low';

export const HistoryView: React.FC<HistoryViewProps> = ({
  currentMember,
  logs,
  isLoading,
  onRequireAuth,
  onStartAssessment,
}) => {
  const [filter, setFilter] = useState<LevelFilter>('all');
  const [selectedLog, setSelectedLog] = useState<AssessmentLog | null>(null);

  if (!currentMember) {
    return (
      <div className="rounded-2xl bg-white border border-[#EAE2F8] p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4">
        <h2 className="text-xl font-bold text-[#231942]">
          กรุณาเข้าสู่ระบบเพื่อดูประวัติการประเมินของท่าน
        </h2>
        <p className="text-sm text-[#4A4063] leading-relaxed">
          ระบบจะดึงประวัติการประเมินรายบุคคลจากตาราง ASSESSMENT_LOG เฉพาะของอีเมลที่เข้าสู่ระบบ
        </p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors min-h-[44px]"
        >
          <span>เข้าสู่ระบบสมาชิก</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const myLogs = logs.filter(
    (l) => l.email_id.trim().toLowerCase() === currentMember.email_id.trim().toLowerCase()
  );
  const chronologicalLogs = [...myLogs];
  const latestFirstLogs = [...myLogs].reverse();

  const filteredLogs = latestFirstLogs.filter((log) => {
    if (filter === 'all') return true;
    return getInterpretationByScore(log.total_score).key === filter;
  });

  const latestScore = latestFirstLogs[0]?.total_score ?? 0;
  const maxScore = myLogs.length > 0 ? Math.max(...myLogs.map((l) => l.total_score)) : 0;
  const avgScore =
    myLogs.length > 0
      ? myLogs.reduce((acc, l) => acc + l.total_score, 0) / myLogs.length
      : 0;

  // Simple SVG Trend Line Chart coordinates
  const chartPoints = chronologicalLogs.slice(-10);
  const svgW = 560;
  const svgH = 150;
  const padX = 28;
  const padY = 20;
  const innerW = svgW - padX * 2;
  const innerH = svgH - padY * 2;

  const pointsStr = chartPoints
    .map((pt, idx) => {
      const x =
        chartPoints.length === 1
          ? svgW / 2
          : padX + (idx / (chartPoints.length - 1)) * innerW;
      const y = padY + innerH - (Math.min(45, Math.max(0, pt.total_score)) / 45) * innerH;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Personal Header */}
      <section className="rounded-2xl bg-white border border-[#EAE2F8] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#231942]">
            ประวัติการประเมินของฉัน
          </h1>
          <p className="text-xs sm:text-sm text-[#4A4063]">
            {currentMember.prefix}
            {currentMember.name} {currentMember.lname}
            <span className="mx-1.5 text-[#C4B0F8]">·</span>
            <span>{currentMember.occupation}</span>
            <span className="mx-1.5 text-[#C4B0F8]">·</span>
            <span>{currentMember.email_id}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onStartAssessment}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>ทำแบบประเมินใหม่</span>
        </button>
      </section>

      {/* Personal Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-[#EAE2F8] p-5 space-y-1">
          <p className="text-xs font-medium text-[#4A4063]">จำนวนครั้งที่ประเมิน</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#231942]">
            {myLogs.length} <span className="text-sm font-normal text-[#4A4063]">ครั้ง</span>
          </p>
        </div>
        <div className="rounded-2xl bg-[#FEF9E7]/80 border border-[#F0E6C8] p-5 space-y-1">
          <p className="text-xs font-medium text-[#4A4063]">คะแนนล่าสุด</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#231942]">
            {myLogs.length > 0 ? latestScore : '—'}
            <span className="text-sm font-normal text-[#4A4063]"> / 45</span>
          </p>
        </div>
        <div className="rounded-2xl bg-[#F8F5FF] border border-[#DFD2FC] p-5 space-y-1">
          <p className="text-xs font-medium text-[#4A4063]">คะแนนเฉลี่ย / สูงสุด</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#4F3388]">
            {myLogs.length > 0 ? avgScore.toFixed(1) : '—'}
            <span className="text-sm font-normal text-[#4A4063]">
              {' '}
              (สูงสุด {myLogs.length > 0 ? maxScore : '—'})
            </span>
          </p>
        </div>
      </section>

      {/* Trend Chart (if >= 1 logs) */}
      {chartPoints.length > 0 && (
        <section className="rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#231942]">
            <TrendingUp className="h-5 w-5 text-[#7C5CBF]" />
            <h2 className="text-base font-semibold">แนวโน้มคะแนนความสุข (ล่าสุดไม่เกิน 10 ครั้ง)</h2>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full min-w-[380px] h-40"
              role="img"
              aria-label="กราฟแนวโน้มคะแนนความสุข"
            >
              {/* Threshold guide lines (33 and 27) */}
              {[33, 27].map((th) => {
                const y = padY + innerH - (th / 45) * innerH;
                return (
                  <g key={th}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={svgW - padX}
                      y2={y}
                      stroke="#EDE3C4"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                    <text
                      x={4}
                      y={y + 4}
                      fontSize="10"
                      fill="#8C5E05"
                      className="font-mono"
                    >
                      {th}
                    </text>
                  </g>
                );
              })}

              {chartPoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#7C5CBF"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={pointsStr}
                />
              )}

              {chartPoints.map((pt, idx) => {
                const x =
                  chartPoints.length === 1
                    ? svgW / 2
                    : padX + (idx / (chartPoints.length - 1)) * innerW;
                const y =
                  padY + innerH - (Math.min(45, Math.max(0, pt.total_score)) / 45) * innerH;
                return (
                  <g key={`${pt.log_id}-${idx}`}>
                    <circle
                      cx={x}
                      cy={y}
                      r="5"
                      fill="#F4C44E"
                      stroke="#6545A6"
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y={y - 10}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#231942"
                      className="font-mono"
                    >
                      {pt.total_score}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>
      )}

      {/* History Table with Filter */}
      <section className="rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-base font-semibold text-[#231942]">รายการบันทึกทั้งหมด</h2>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F8F5FF] border border-[#EFE9FE] rounded-xl">
            {(
              [
                { id: 'all', label: 'ทั้งหมด' },
                { id: 'high', label: 'มากกว่าคนทั่วไป' },
                { id: 'average', label: 'เท่ากับคนทั่วไป' },
                { id: 'low', label: 'น้อยกว่าคนทั่วไป' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-white text-[#4F3388] font-semibold shadow-sm'
                    : 'text-[#4A4063] hover:text-[#231942]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 rounded-xl bg-[#F8F5FF] animate-pulse" />
            ))}
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="rounded-xl bg-[#FFFDF5] border border-[#F0E6C8] p-8 text-center space-y-3">
            <p className="text-sm font-medium text-[#231942]">
              {myLogs.length === 0
                ? 'ท่านยังไม่มีประวัติการทำแบบประเมิน'
                : 'ไม่พบประวัติตามตัวกรองที่เลือก'}
            </p>
            {myLogs.length === 0 && (
              <button
                type="button"
                onClick={onStartAssessment}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors"
              >
                เริ่มทำแบบประเมินครั้งแรก
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#EFE9FE] text-xs text-[#4A4063]">
                  <th className="py-2.5 pr-4 text-left font-medium">รหัสประวัติ</th>
                  <th className="py-2.5 px-4 text-left font-medium">วันที่และเวลา</th>
                  <th className="py-2.5 px-4 text-right font-medium">คะแนนรวม</th>
                  <th className="py-2.5 px-4 text-left font-medium">ผลการแปรผล</th>
                  <th className="py-2.5 pl-4 text-right font-medium">รายละเอียด</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8F5FF] tabular-nums">
                {filteredLogs.map((log) => {
                  const interp = getInterpretationByScore(log.total_score);
                  return (
                    <tr key={`${log.log_id}-${log.date_time}`} className="hover:bg-[#FEF9E7]/50">
                      <td className="py-3 pr-4 font-mono text-xs text-[#6545A6] whitespace-nowrap">
                        {log.log_id}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#4A4063] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#9589B3]" />
                          {log.date_time}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#231942] whitespace-nowrap">
                        {log.total_score} / 45
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-[#231942] whitespace-nowrap">
                        <span className="mr-1.5" aria-hidden="true">{interp.emoji}</span>
                        {log.result_text || interp.label}
                      </td>
                      <td className="py-3 pl-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#4F3388] bg-[#EFE9FE] hover:bg-[#DFD2FC] rounded-lg transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>ดูรายข้อ</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Detail Inspection Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231942]/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white border border-[#DFD2FC] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#FEF9E7] border-b border-[#F0E6C8]">
              <div>
                <h3 className="text-base font-bold text-[#231942]">
                  รายละเอียดผลการประเมิน {selectedLog.log_id}
                </h3>
                <p className="text-xs font-mono text-[#4A4063] tabular-nums">
                  {selectedLog.date_time} · คะแนนรวม {selectedLog.total_score} / 45
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg text-[#4A4063] hover:bg-white/80"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {(() => {
                const interp = getInterpretationByScore(selectedLog.total_score);
                return (
                  <div
                    className={`rounded-xl border ${interp.borderClass} ${interp.surfaceClass} p-4 flex items-center gap-4`}
                  >
                    <img
                      src={interp.imagePath}
                      alt={interp.label}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-xl object-cover shrink-0 border border-white"
                    />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#231942]">
                        <span className="mr-1.5">{interp.emoji}</span>
                        {selectedLog.result_text || interp.label}
                      </p>
                      <p className="text-xs text-[#4A4063]">{interp.summary}</p>
                    </div>
                  </div>
                );
              })()}

              <div className="divide-y divide-[#EFE9FE]">
                {TMHI15_QUESTIONS.map((q) => {
                  const score = selectedLog[q.id];
                  return (
                    <div
                      key={q.id}
                      className="py-2.5 flex items-start justify-between gap-4 text-xs sm:text-sm"
                    >
                      <p className="text-[#231942]">
                        <span className="font-mono text-xs text-[#7C5CBF] mr-2 tabular-nums">
                          {String(q.number).padStart(2, '0')}.
                        </span>
                        {q.text}
                      </p>
                      <span className="font-mono font-semibold text-[#4F3388] shrink-0 tabular-nums">
                        {score} / 3
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
