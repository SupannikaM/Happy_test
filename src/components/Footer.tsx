import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#EDE3C4] bg-[#FEF9E7]/70 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#231942]">
              แบบประเมินดัชนีชี้วัดความสุขคนไทย ฉบับสั้น 15 ข้อ (TMHI-15)
            </p>
            <p className="text-xs text-[#4A4063]">
              อ้างอิงเครื่องมือมาตรฐานกรมสุขภาพจิต กระทรวงสาธารณสุข
            </p>
          </div>

          <div className="text-xs sm:text-sm text-[#231942] md:text-right space-y-1">
            <p className="font-semibold text-[#4F3388]">
              พัฒนาโดย สศิมาพร &amp; สุพรรณิการ์
            </p>
            <p className="text-xs text-[#4A4063] tabular-nums">
              รหัสนักศึกษา 01 · สศิมาพร <span className="mx-1.5 text-[#C4B0F8]">|</span> รหัสนักศึกษา 02 · สุพรรณิการ์
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
