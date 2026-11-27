import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  History,
  PhoneCall,
  RotateCcw,
  Save,
} from 'lucide-react';
import {
  RESPONSE_OPTIONS,
  TMHI15_QUESTIONS,
  calculateAssessmentResult,
} from '../data/tmhi15';
import {
  AssessmentLog,
  HappinessInterpretation,
  Member,
  QuestionScores,
} from '../types/assessment';
import { ConfirmDialog } from './ConfirmDialog';

interface AssessmentViewProps {
  currentMember: Member | null;
  onRequireAuth: () => void;
  onSaveAssessment: (
    scoredAnswers: QuestionScores,
    totalScore: number,
    resultText: string
  ) => Promise<AssessmentLog>;
  onGoToHistory: () => void;
}

interface ComputedResult {
  scoredAnswers: QuestionScores;
  totalScore: number;
  interpretation: HappinessInterpretation;
  domainScores: { domain: string; score: number; maxScore: number }[];
  savedLog: AssessmentLog | null;
}

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  currentMember,
  onRequireAuth,
  onSaveAssessment,
  onGoToHistory,
}) => {
  const [answers, setAnswers] = useState<Partial<Record<keyof QuestionScores, number>>>({});
  const [missingIds, setMissingIds] = useState<(keyof QuestionScores)[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [result, setResult] = useState<ComputedResult | null>(null);

  if (!currentMember) {
    return (
      <div className="rounded-2xl bg-white border border-[#EAE2F8] p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4">
        <h2 className="text-xl font-bold text-[#231942]">
          กรุณาเข้าสู่ระบบสมาชิกก่อนทำแบบประเมิน
        </h2>
        <p className="text-sm text-[#4A4063] leading-relaxed">
          ระบบจะเชื่อมโยงผลการประเมินเข้ากับอีเมลสมาชิกของท่าน
          เพื่อเก็บประวัติการประเมินรายบุคคลและติดตามระดับความสุขได้อย่างต่อเนื่อง
        </p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors min-h-[44px]"
        >
          <span>เข้าสู่ระบบ / สมัครสมาชิก</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / TMHI15_QUESTIONS.length) * 100);

  const handleSelectOption = (qId: keyof QuestionScores, value: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
    setMissingIds((prev) => prev.filter((id) => id !== qId));
    setValidationError(null);
  };

  const handleSubmitAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setSaveError(null);

    const missed = TMHI15_QUESTIONS.filter((q) => answers[q.id] === undefined);
    if (missed.length > 0) {
      setMissingIds(missed.map((q) => q.id));
      const nums = missed.map((q) => q.number).join(', ');
      setValidationError(
        `กรุณาตอบแบบประเมินให้ครบทั้ง 15 ข้อ (ยังไม่ได้ตอบข้อที่: ${nums})`
      );
      const firstEl = document.getElementById(`question-${missed[0].id}`);
      firstEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const computed = calculateAssessmentResult(answers as Record<keyof QuestionScores, number>);
      const savedLog = await onSaveAssessment(
        computed.scoredAnswers,
        computed.totalScore,
        computed.interpretation.label
      );
      setResult({
        ...computed,
        savedLog,
      });
      setConfirmOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'เกิดข้อผิดพลาดในการบันทึกผลลง Google Sheets';
      setSaveError(msg);
      setConfirmOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetAssessment = () => {
    setAnswers({});
    setMissingIds([]);
    setValidationError(null);
    setSaveError(null);
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Visual Result Screen after submitting & saving
  if (result) {
    const { totalScore, interpretation, domainScores, savedLog } = result;
    const scorePct = Math.round((totalScore / 45) * 100);

    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white border border-[#EAE2F8] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            {/* Visual Result Artwork + Emoji */}
            <div
              className={`md:col-span-5 ${interpretation.surfaceClass} p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4 border-b md:border-b-0 md:border-r ${interpretation.borderClass}`}
            >
              <div className="h-48 w-48 rounded-2xl overflow-hidden border border-white shadow-sm bg-white">
                <img
                  src={interpretation.imagePath}
                  alt={interpretation.label}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="text-4xl" aria-label="อีโมจิผลการประเมิน">
                {interpretation.emoji}
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#4A4063]">คะแนนรวมของท่าน</p>
                <p className="text-4xl font-bold font-mono tabular-nums text-[#231942]">
                  {totalScore}
                  <span className="text-lg font-normal text-[#4A4063]"> / 45</span>
                </p>
                <p className="text-xs font-mono text-[#6545A6] tabular-nums">
                  คิดเป็น {scorePct}% ของคะแนนเต็ม
                </p>
              </div>
            </div>

            {/* Interpretation & Recommendations */}
            <div className="md:col-span-7 p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                {savedLog && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534]">
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                    <span>
                      บันทึกผลลง Google Sheets เรียบร้อยแล้ว ({savedLog.log_id} · {savedLog.date_time})
                    </span>
                  </div>
                )}
                <h1 className="text-2xl sm:text-3xl font-bold text-[#231942] text-balance">
                  {interpretation.label}
                </h1>
                <p className="text-sm font-semibold text-[#6545A6]">
                  {interpretation.headline} ({interpretation.rangeText})
                </p>
                <p className="text-sm text-[#4A4063] leading-relaxed">{interpretation.summary}</p>
              </div>

              {/* 4-Domain Score Breakdown */}
              <div className="space-y-3 pt-4 border-t border-[#EFE9FE]">
                <h2 className="text-sm font-semibold text-[#231942]">
                  คะแนนแยกตามองค์ประกอบ 4 ด้าน
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {domainScores.map((d) => {
                    const pct = Math.round((d.score / d.maxScore) * 100);
                    return (
                      <div
                        key={d.domain}
                        className="rounded-xl bg-[#FFFDF5] border border-[#F0E6C8] p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#231942]">{d.domain}</span>
                          <span className="font-mono font-semibold tabular-nums text-[#6545A6]">
                            {d.score} / {d.maxScore}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#EFE9FE] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#7C5CBF]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tailored Recommendations */}
              <div className="space-y-3 pt-4 border-t border-[#EFE9FE]">
                <h2 className="text-sm font-semibold text-[#231942]">
                  คำแนะนำในการดูแลความสุขและสุขภาพจิต
                </h2>
                <ul className="space-y-2 text-sm text-[#4A4063]">
                  {interpretation.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#7C5CBF] mt-0.5 tabular-nums">
                        {String(i + 1).padStart(2, '0')}.
                      </span>
                      <span className="leading-relaxed">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {interpretation.key === 'low' && (
                <div className="flex items-center gap-3 rounded-xl bg-[#F8F5FF] border border-[#DFD2FC] p-4 text-xs sm:text-sm text-[#4F3388]">
                  <PhoneCall className="h-5 w-5 shrink-0 text-[#6545A6]" />
                  <span>
                    สายด่วนสุขภาพจิต <strong className="font-mono">1323</strong> กรมสุขภาพจิต
                    บริการปรึกษาฟรีตลอด 24 ชั่วโมง
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onGoToHistory}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors min-h-[44px]"
                >
                  <History className="h-4 w-4" />
                  <span>ดูประวัติการประเมินของฉัน</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetAssessment}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#4F3388] bg-[#FEF9E7] hover:bg-[#FDF0C4] border border-[#F3D88B] rounded-xl transition-colors min-h-[44px]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>ทำแบบประเมินอีกครั้ง</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Assessment Header & Progress */}
      <section className="rounded-2xl bg-white border border-[#EAE2F8] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-[#231942]">
              แบบประเมินดัชนีชี้วัดความสุขคนไทย (TMHI-15)
            </h1>
            <p className="text-xs sm:text-sm text-[#4A4063]">
              ผู้ทำแบบประเมิน:{' '}
              <span className="font-semibold text-[#231942]">
                {currentMember.prefix}
                {currentMember.name} {currentMember.lname}
              </span>
              <span className="mx-1.5 text-[#C4B0F8]">·</span>
              <span>{currentMember.occupation}</span>
              <span className="mx-1.5 text-[#C4B0F8]">·</span>
              <span>{currentMember.email_id}</span>
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-[#4A4063]">ความคืบหน้า</p>
            <p className="text-lg font-bold font-mono tabular-nums text-[#6545A6]">
              {answeredCount} / 15 ข้อ
            </p>
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-[#F4F0FA] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#EAB308] to-[#7C5CBF] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <p className="text-xs text-[#4A4063]">
          คำชี้แจง: โปรดอ่านข้อความแต่ละข้อแล้วเลือกระดับที่ตรงกับความรู้สึกของท่านมากที่สุด
          ในช่วงระยะเวลา <strong>1 เดือนที่ผ่านมา</strong>
        </p>
      </section>

      {/* Alert Banners */}
      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 text-sm text-[#991B1B]"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 text-sm text-[#991B1B]"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{saveError}</span>
        </div>
      )}

      {/* 15 Questions Form */}
      <form onSubmit={handleSubmitAttempt} className="space-y-4">
        {TMHI15_QUESTIONS.map((q) => {
          const selected = answers[q.id];
          const isMissing = missingIds.includes(q.id);

          return (
            <div
              key={q.id}
              id={`question-${q.id}`}
              className={`rounded-2xl bg-white border p-5 sm:p-6 space-y-4 transition-colors ${
                isMissing
                  ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                  : selected !== undefined
                    ? 'border-[#DFD2FC]'
                    : 'border-[#EAE2F8]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5">
                <h2 className="text-base font-semibold text-[#231942]">
                  <span className="font-mono text-sm text-[#7C5CBF] mr-2 tabular-nums">
                    {String(q.number).padStart(2, '0')}.
                  </span>
                  {q.text}
                </h2>
                <span className="text-xs text-[#4A4063] shrink-0 whitespace-nowrap">
                  {q.domain}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {RESPONSE_OPTIONS.map((opt) => {
                  const active = selected === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.value)}
                      className={`px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors min-h-[44px] flex items-center justify-center gap-2 ${
                        active
                          ? 'bg-[#7C5CBF] border-[#7C5CBF] text-white font-semibold'
                          : 'bg-[#FFFDF5] border-[#EDE3C4] text-[#231942] hover:bg-[#FEF9E7] hover:border-[#D99B1E]'
                      }`}
                    >
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {isMissing && (
                <p className="text-xs font-medium text-[#DC2626]">
                  กรุณาเลือกคำตอบสำหรับข้อที่ {q.number}
                </p>
              )}
            </div>
          );
        })}

        <div className="rounded-2xl bg-[#FEF9E7]/80 border border-[#F0E6C8] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-[#4A4063]">
            ตอบครบแล้ว{' '}
            <strong className="font-mono tabular-nums text-[#231942]">
              {answeredCount} / 15
            </strong>{' '}
            ข้อ · ระบบจะคำนวณคะแนน แปลผล และบันทึกลง Google Sheets
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleResetAssessment}
              className="px-4 py-2.5 text-sm font-medium text-[#4A4063] bg-white border border-[#DFD2FC] rounded-xl hover:bg-[#F8F5FF] transition-colors min-h-[44px]"
            >
              ล้างคำตอบ
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors min-h-[44px] whitespace-nowrap"
            >
              <Save className="h-4 w-4" />
              <span>ส่งแบบประเมินและบันทึกผล</span>
            </button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="ยืนยันการบันทึกผลการประเมินลง Google Sheets"
        description="ท่านตอบแบบประเมินครบทั้ง 15 ข้อแล้ว ต้องการคำนวณคะแนน แปลผล และบันทึกประวัติลงในตาราง ASSESSMENT_LOG หรือไม่?"
        details={[
          `ผู้ประเมิน: ${currentMember.prefix}${currentMember.name} ${currentMember.lname} (${currentMember.email_id})`,
          'บันทึกคะแนนรายข้อ q1–q15 คะแนนรวม และผลการแปรผลลง Google Sheets',
        ]}
        confirmLabel="ยืนยันบันทึกผล"
        cancelLabel="กลับไปตรวจสอบ"
        isLoading={isSaving}
        onConfirm={handleConfirmSave}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
