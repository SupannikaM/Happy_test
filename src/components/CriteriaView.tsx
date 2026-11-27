import React from 'react';
import { BookOpen, CheckCircle2, Info, Scale } from 'lucide-react';
import { HAPPINESS_LEVELS, RESPONSE_OPTIONS, TMHI15_QUESTIONS } from '../data/tmhi15';

interface CriteriaViewProps {
  onStartAssessment: () => void;
}

export const CriteriaView: React.FC<CriteriaViewProps> = ({ onStartAssessment }) => {
  const levels = [HAPPINESS_LEVELS.high, HAPPINESS_LEVELS.average, HAPPINESS_LEVELS.low];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-white border border-[#EAE2F8] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#EFE9FE]">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#231942] text-balance">
              เกณฑ์การให้คะแนนและการแปรผล TMHI-15
            </h1>
            <p className="text-sm sm:text-base text-[#4A4063] max-w-2xl">
              แบบประเมินดัชนีชี้วัดความสุขคนไทย ฉบับสั้น 15 ข้อ พัฒนาโดยกรมสุขภาพจิต กระทรวงสาธารณสุข
              ครอบคลุม 4 องค์ประกอบหลัก ในช่วงระยะเวลา 1 เดือนที่ผ่านมา
            </p>
          </div>
          <button
            type="button"
            onClick={onStartAssessment}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            ทำแบบประเมินตอนนี้
          </button>
        </div>

        {/* 4 Domains */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          {[
            {
              title: '1. สภาพจิตใจ',
              desc: 'ความพึงพอใจ ความสุข ความภูมิใจ และความรู้สึกมีคุณค่าในชีวิต (ข้อ 1, 2, 3, 4, 12)',
            },
            {
              title: '2. สมรรถภาพของจิตใจ',
              desc: 'ความสามารถในการปรับตัว ควบคุมอารมณ์ และเผชิญปัญหา (ข้อ 6, 7, 8, 9)',
            },
            {
              title: '3. คุณภาพของจิตใจ',
              desc: 'ความเอื้ออาทร การช่วยเหลือผู้อื่น และการพักผ่อนคลายเครียด (ข้อ 10, 11, 15)',
            },
            {
              title: '4. ปัจจัยสนับสนุน',
              desc: 'สัมพันธภาพกับคนรอบข้าง เพื่อนบ้าน และความปลอดภัยในชุมชน (ข้อ 5, 13, 14)',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-[#FEF9E7]/70 border border-[#F0E6C8] p-4 space-y-1.5"
            >
              <h2 className="text-sm font-semibold text-[#231942]">{item.title}</h2>
              <p className="text-xs leading-relaxed text-[#4A4063]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scoring Rules */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#231942]">
            <Scale className="h-5 w-5 text-[#7C5CBF]" />
            <h2 className="text-lg font-semibold">การให้คะแนนรายข้อ (0 – 3 คะแนน)</h2>
          </div>
          <p className="text-sm text-[#4A4063]">
            ข้อคำถามมีทั้งหมด 15 ข้อ คะแนนรวมเต็ม 45 คะแนน โดยแบ่งการให้คะแนนเป็น 2 ลักษณะ:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#EFE9FE] text-xs text-[#4A4063]">
                  <th className="py-2.5 text-left font-medium">ระดับคำตอบ</th>
                  <th className="py-2.5 text-right font-medium">ข้อคำถามเชิงบวก (12 ข้อ)</th>
                  <th className="py-2.5 text-right font-medium">ข้อคำถามเชิงลบ (ข้อ 3, 8, 12)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8F5FF] tabular-nums">
                {RESPONSE_OPTIONS.map((opt) => (
                  <tr key={opt.value} className="hover:bg-[#FEF9E7]/50">
                    <td className="py-2.5 font-medium text-[#231942]">{opt.label}</td>
                    <td className="py-2.5 text-right font-mono text-[#6545A6] font-semibold">
                      {opt.value} คะแนน
                    </td>
                    <td className="py-2.5 text-right font-mono text-[#8C5E05] font-semibold">
                      {3 - opt.value} คะแนน
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#F8F5FF] border border-[#EFE9FE] p-3.5 text-xs text-[#4A4063]">
            <Info className="h-4 w-4 text-[#7C5CBF] shrink-0 mt-0.5" />
            <span>
              ระบบคำนวณคะแนนกลับทางให้อัตโนมัติสำหรับข้อคำถามเชิงลบทั้ง 3 ข้อ (ข้อ 3, ข้อ 8 และข้อ 12)
              ผู้ทำแบบประเมินเพียงเลือกคำตอบตามความรู้สึกจริง
            </span>
          </div>
        </div>

        {/* Interpretation Tiers */}
        <div className="rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#231942]">
            <BookOpen className="h-5 w-5 text-[#D99B1E]" />
            <h2 className="text-lg font-semibold">เกณฑ์การแปรผลคะแนนรวม (เต็ม 45 คะแนน)</h2>
          </div>

          <div className="space-y-3">
            {levels.map((level) => (
              <div
                key={level.key}
                className={`rounded-xl border ${level.borderClass} ${level.surfaceClass} p-4 flex items-start gap-4`}
              >
                <img
                  src={level.imagePath}
                  alt={level.label}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-lg object-cover shrink-0 border border-white/80"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#231942]">
                      <span className="mr-1.5" aria-hidden="true">{level.emoji}</span>
                      {level.label}
                    </h3>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#4F3388]">
                      {level.rangeText}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#4A4063]">{level.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Question Reference List */}
      <section className="rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-[#231942]">
          <CheckCircle2 className="h-5 w-5 text-[#7C5CBF]" />
          <h2 className="text-lg font-semibold">รายการคำถามทั้ง 15 ข้อ</h2>
        </div>
        <div className="divide-y divide-[#EFE9FE]">
          {TMHI15_QUESTIONS.map((q) => (
            <div
              key={q.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4"
            >
              <p className="text-sm text-[#231942]">
                <span className="font-mono text-xs font-semibold text-[#7C5CBF] mr-2 tabular-nums">
                  {String(q.number).padStart(2, '0')}.
                </span>
                {q.text}
              </p>
              <div className="text-xs text-[#4A4063] shrink-0 whitespace-nowrap">
                <span>{q.domain}</span>
                <span className="mx-1.5 text-[#C4B0F8]" aria-hidden="true">·</span>
                <span className={q.isNegative ? 'text-[#8C5E05] font-medium' : 'text-[#6545A6]'}>
                  {q.isNegative ? 'ข้อเชิงลบ (กลับทาง)' : 'ข้อเชิงบวก'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
