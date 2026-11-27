import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileSpreadsheet,
  LogOut,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { OCCUPATION_OPTIONS, PREFIX_OPTIONS } from '../data/tmhi15';
import { Member, SpreadsheetInfo } from '../types/assessment';
import { ConfirmDialog } from './ConfirmDialog';

interface AuthGateProps {
  hasGoogleToken: boolean;
  googleEmail: string | null;
  isGoogleLoading: boolean;
  googleError: string | null;
  spreadsheetInfo: SpreadsheetInfo | null;
  members: Member[];
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onMemberLogin: (member: Member) => void;
  onRegisterMember: (member: Member) => Promise<void>;
  onGoToDashboard: () => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  hasGoogleToken,
  googleEmail,
  isGoogleLoading,
  googleError,
  spreadsheetInfo,
  members,
  onGoogleSignIn,
  onGoogleSignOut,
  onMemberLogin,
  onRegisterMember,
  onGoToDashboard,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginDob, setLoginDob] = useState('');
  const [showLoginDob, setShowLoginDob] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Register State
  const [regEmail, setRegEmail] = useState('');
  const [regPrefix, setRegPrefix] = useState<string>('นางสาว');
  const [regName, setRegName] = useState('');
  const [regLname, setRegLname] = useState('');
  const [regDob, setRegDob] = useState('');
  const [showRegDob, setShowRegDob] = useState(false);
  const [regOccupation, setRegOccupation] = useState<string>(OCCUPATION_OPTIONS[0]);
  const [customOccupation, setCustomOccupation] = useState('');
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);
  const [isSubmittingReg, setIsSubmittingReg] = useState(false);
  const [pendingMember, setPendingMember] = useState<Member | null>(null);

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const validateDob = (dob: string): string | null => {
    const clean = dob.trim();
    if (!/^\d{8}$/.test(clean)) {
      return 'กรุณากรอกวันเดือนปีเกิดเป็นตัวเลข 8 หลัก รูปแบบ ววดดปปปป (เช่น 18042545)';
    }
    const day = parseInt(clean.slice(0, 2), 10);
    const month = parseInt(clean.slice(2, 4), 10);
    const year = parseInt(clean.slice(4, 8), 10);
    if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > 2600) {
      return 'วันเดือนปีเกิดไม่ถูกต้อง กรุณาตรวจสอบรูปแบบ ววดดปปปป (เช่น 18042545)';
    }
    return null;
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const emailTrimmed = loginEmail.trim();
    const dobTrimmed = loginDob.trim();

    if (!emailTrimmed || !dobTrimmed) {
      setLoginError('กรุณากรอกอีเมลและวันเดือนปีเกิด (รหัสผ่าน) ให้ครบถ้วน');
      return;
    }
    if (!isValidEmail(emailTrimmed)) {
      setLoginError('รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }
    const dobErr = validateDob(dobTrimmed);
    if (dobErr) {
      setLoginError(dobErr);
      return;
    }

    const found = members.find(
      (m) => m.email_id.trim().toLowerCase() === emailTrimmed.toLowerCase()
    );
    if (!found) {
      setLoginError('ไม่พบข้อมูลอีเมลนี้ในระบบ กรุณาตรวจสอบอีเมลหรือสมัครสมาชิกใหม่');
      return;
    }
    if (found.dob.trim() !== dobTrimmed) {
      setLoginError('วันเดือนปีเกิด (รหัสผ่าน) ไม่ถูกต้อง กรุณากรอกตัวเลข 8 หลัก ววดดปปปป');
      return;
    }

    onMemberLogin(found);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);

    const emailTrimmed = regEmail.trim();
    const nameTrimmed = regName.trim();
    const lnameTrimmed = regLname.trim();
    const dobTrimmed = regDob.trim();
    const finalOccupation =
      regOccupation === 'อื่นๆ' ? customOccupation.trim() : regOccupation.trim();

    if (!emailTrimmed || !regPrefix || !nameTrimmed || !lnameTrimmed || !dobTrimmed || !finalOccupation) {
      setRegError('กรุณากรอกข้อมูลสมาชิกให้ครบทุกช่องก่อนบันทึก');
      return;
    }
    if (!isValidEmail(emailTrimmed)) {
      setRegError('รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: name@gmail.com)');
      return;
    }
    const dobErr = validateDob(dobTrimmed);
    if (dobErr) {
      setRegError(dobErr);
      return;
    }

    const duplicate = members.some(
      (m) => m.email_id.trim().toLowerCase() === emailTrimmed.toLowerCase()
    );
    if (duplicate) {
      setRegError('อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว กรุณาใช้อีเมลอื่นหรือเข้าสู่ระบบ');
      return;
    }

    setPendingMember({
      email_id: emailTrimmed,
      prefix: regPrefix,
      name: nameTrimmed,
      lname: lnameTrimmed,
      dob: dobTrimmed,
      occupation: finalOccupation,
    });
  };

  const handleConfirmRegister = async () => {
    if (!pendingMember) return;
    setIsSubmittingReg(true);
    try {
      await onRegisterMember(pendingMember);
      setRegSuccess('สมัครสมาชิกและบันทึกข้อมูลลง Google Sheets เรียบร้อยแล้ว');
      setPendingMember(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลสมาชิกได้';
      setRegError(msg);
      setPendingMember(null);
    } finally {
      setIsSubmittingReg(false);
    }
  };

  // Step 1: Require Google Workspace OAuth Token to connect to Google Sheets
  if (!hasGoogleToken) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#EAE2F8] overflow-hidden flex flex-col">
          <div className="relative h-56 sm:h-72 bg-[#FEF9E7] overflow-hidden">
            <img
              src="/src/assets/images/wellness_hero_banner_1795768433911.jpg"
              alt="ภาพประกอบการดูแลสุขภาพจิตและความสุขของคนไทย"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#6545A6]">
                กรมสุขภาพจิต <span aria-hidden="true">·</span> แบบประเมิน TMHI-15
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#231942] leading-snug text-balance">
                แบบประเมินดัชนีชี้วัดความสุขของคนไทย ฉบับสั้น 15 ข้อ
              </h1>
              <p className="text-sm sm:text-base text-[#4A4063] leading-relaxed">
                สำรวจระดับความสุขและสุขภาพจิตของท่านในช่วง 1 เดือนที่ผ่านมา
                พร้อมคำนวณคะแนนอัตโนมัติ แสดงผลการประเมิน คำแนะนำเฉพาะบุคคล
                และบันทึกประวัติลงฐานข้อมูล Google Sheets
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#EFE9FE]">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[#231942] tabular-nums">15 ข้อคำถาม</p>
                <p className="text-xs text-[#4A4063]">ครอบคลุม 4 องค์ประกอบ</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[#231942] tabular-nums">คะแนนเต็ม 45</p>
                <p className="text-xs text-[#4A4063]">รองรับข้อเชิงบวกและลบ</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[#231942]">Google Sheets</p>
                <p className="text-xs text-[#4A4063]">บันทึกข้อมูลสมาชิกและประวัติ</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#F8F5FF] border border-[#DFD2FC] p-6 sm:p-8 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF9E7] border border-[#F3D88B] text-[#8C5E05]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#231942]">
              เชื่อมต่อ Google Sheets เพื่อเริ่มต้นใช้งาน
            </h2>
            <p className="text-sm text-[#4A4063] leading-relaxed">
              กรุณาลงชื่อเข้าใช้ด้วยบัญชี Google ที่มีสิทธิ์เข้าถึงสเปรดชีตฐานข้อมูล
              เพื่อโหลดรายชื่อสมาชิก บันทึกผลการประเมิน และแสดงสถิติแบบเรียลไทม์
            </p>
          </div>

          {googleError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-xs text-[#991B1B]"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{googleError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={onGoogleSignIn}
              disabled={isGoogleLoading}
              className="gsi-material-button w-full"
            >
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isGoogleLoading ? 'กำลังเชื่อมต่อ...' : 'Sign in with Google'}
                </span>
              </div>
            </button>

            <p className="text-xs text-[#4A4063] text-center">
              ระบบจัดเก็บสิทธิ์เชื่อมต่อชั่วคราวในหน่วยความจำเท่านั้น เพื่อความปลอดภัยของข้อมูลส่วนบุคคล
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Google Sheets Connected -> Show Member Login / Register
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Context Panel */}
      <div className="lg:col-span-5 rounded-2xl bg-white border border-[#EAE2F8] p-6 sm:p-7 space-y-5">
        <div className="overflow-hidden rounded-xl border border-[#F0E6C8] bg-[#FEF9E7]">
          <img
            src="/src/assets/images/wellness_hero_banner_1795768433911.jpg"
            alt="ภาพประกอบความสุขและสุขภาพจิต"
            referrerPolicy="no-referrer"
            className="w-full h-44 object-cover"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#16A34A]">
            <ShieldCheck className="h-4 w-4" />
            <span>เชื่อมต่อ Google Sheets สำเร็จ</span>
          </div>
          <h1 className="text-xl font-bold text-[#231942]">
            ยืนยันตัวตนสมาชิกเพื่อทำแบบประเมิน
          </h1>
          <p className="text-sm text-[#4A4063] leading-relaxed">
            เข้าสู่ระบบด้วยอีเมลและวันเดือนปีเกิด 8 หลัก (ววดดปปปป)
            หรือสมัครสมาชิกใหม่เพื่อบันทึกข้อมูลลงฐานข้อมูล
          </p>
        </div>

        <div className="rounded-xl bg-[#FEF9E7]/80 border border-[#F0E6C8] p-4 space-y-2 text-xs text-[#4A4063]">
          <div className="flex items-center justify-between gap-2">
            <span>บัญชี Google ที่เชื่อมต่อ</span>
            <span className="font-medium text-[#231942] truncate max-w-[200px]">
              {googleEmail || 'เชื่อมต่อแล้ว'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span>สเปรดชีต</span>
            <span className="font-medium text-[#231942] truncate max-w-[200px]">
              {spreadsheetInfo?.title || 'Google Sheets'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 tabular-nums">
            <span>สมาชิกในระบบ</span>
            <span className="font-mono font-semibold text-[#6545A6]">
              {members.length} คน
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFE9FE]">
          <button
            type="button"
            onClick={onGoToDashboard}
            className="text-xs font-semibold text-[#6545A6] hover:text-[#4F3388] underline underline-offset-4"
          >
            ดูแดชบอร์ดสถิติภาพรวม
          </button>
          <button
            type="button"
            onClick={onGoogleSignOut}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A4063] hover:text-[#231942]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>เปลี่ยนบัญชี Google</span>
          </button>
        </div>
      </div>

      {/* Right Member Auth Form */}
      <div className="lg:col-span-7 rounded-2xl bg-white border border-[#EAE2F8] p-6 sm:p-8 space-y-6">
        {/* Segmented Control */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F8F5FF] border border-[#EFE9FE] rounded-xl">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setLoginError(null);
            }}
            className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[42px] ${
              authMode === 'login'
                ? 'bg-white text-[#4F3388] shadow-sm border border-[#DFD2FC]'
                : 'text-[#4A4063] hover:text-[#231942]'
            }`}
          >
            <UserCheck className="h-4 w-4" />
            <span>เข้าสู่ระบบสมาชิก</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setRegError(null);
              setRegSuccess(null);
            }}
            className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[42px] ${
              authMode === 'register'
                ? 'bg-white text-[#4F3388] shadow-sm border border-[#DFD2FC]'
                : 'text-[#4A4063] hover:text-[#231942]'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>สมัครสมาชิกใหม่</span>
          </button>
        </div>

        {authMode === 'login' ? (
          <form onSubmit={handleLoginSubmit} noValidate className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#231942]">เข้าสู่ระบบเพื่อทำแบบประเมิน</h2>
              <p className="text-xs text-[#4A4063]">
                ใช้อีเมลที่ลงทะเบียนไว้ และวันเดือนปีเกิด 8 หลัก (พ.ศ. เช่น 18042545) เป็นรหัสผ่าน
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-xs sm:text-sm text-[#991B1B]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-sm font-medium text-[#231942]">
                  อีเมล (email_id) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="เช่น Fan_1414@gmail.com"
                  className="w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 text-sm text-[#231942] placeholder:text-[#9589B3] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-dob" className="block text-sm font-medium text-[#231942]">
                  วันเดือนปีเกิด 8 หลัก (รหัสผ่าน) <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="login-dob"
                    type={showLoginDob ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={8}
                    value={loginDob}
                    onChange={(e) => setLoginDob(e.target.value.replace(/\D/g, ''))}
                    placeholder="ววดดปปปป เช่น 18042545"
                    className="w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 pr-11 text-sm font-mono tabular-nums text-[#231942] placeholder:font-sans placeholder:text-[#9589B3] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginDob((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4A4063] hover:text-[#231942]"
                    aria-label={showLoginDob ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  >
                    {showLoginDob ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors min-h-[46px]"
            >
              เข้าสู่ระบบ
            </button>

            {members.length === 0 && (
              <p className="text-xs text-center text-[#4A4063]">
                ยังไม่มีข้อมูลสมาชิกในสเปรดชีต กรุณาเลือกแท็บ{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className="font-semibold text-[#6545A6] underline underline-offset-2"
                >
                  สมัครสมาชิกใหม่
                </button>
              </p>
            )}
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#231942]">สมัครสมาชิกใหม่</h2>
              <p className="text-xs text-[#4A4063]">
                กรอกข้อมูลให้ครบถ้วน ระบบจะบันทึกข้อมูลสมาชิกลงตาราง MEMBER ใน Google Sheets
              </p>
            </div>

            {regError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-xs sm:text-sm text-[#991B1B]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{regError}</span>
              </div>
            )}

            {regSuccess && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-3.5 text-xs sm:text-sm text-[#166534]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{regSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="reg-email" className="block text-sm font-medium text-[#231942]">
                  อีเมล (email_id) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="เช่น Fan_1414@gmail.com"
                  className="w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 text-sm text-[#231942] placeholder:text-[#9589B3] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-prefix" className="block text-sm font-medium text-[#231942]">
                  คำนำหน้า (prefix) <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="reg-prefix"
                  value={regPrefix}
                  onChange={(e) => setRegPrefix(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 text-sm text-[#231942] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                >
                  {PREFIX_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-dob" className="block text-sm font-medium text-[#231942]">
                  วันเดือนปีเกิด 8 หลัก (dob) <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="reg-dob"
                    type={showRegDob ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={8}
                    value={regDob}
                    onChange={(e) => setRegDob(e.target.value.replace(/\D/g, ''))}
                    placeholder="ววดดปปปป เช่น 18042545"
                    className="w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 pr-11 text-sm font-mono tabular-nums text-[#231942] placeholder:font-sans placeholder:text-[#9589B3] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegDob((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4A4063] hover:text-[#231942]"
                    aria-label={showRegDob ? 'ซ่อนวันเกิด' : 'แสดงวันเกิด'}
                  >
                    {showRegDob ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-name" className="block text-sm font-medium text-[#231942]">
                  ชื่อ (name - ไม่ระบุคำนำหน้า) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="ชื่อภาษาไทย"
                  className="w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 text-sm text-[#231942] placeholder:text-[#9589B3] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-lname" className="block text-sm font-medium text-[#231942]">
                  นามสกุล (lname) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="reg-lname"
                  type="text"
                  value={regLname}
                  onChange={(e) => setRegLname(e.target.value)}
                  placeholder="นามสกุลภาษาไทย"
                  className="w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 text-sm text-[#231942] placeholder:text-[#9589B3] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="reg-occupation" className="block text-sm font-medium text-[#231942]">
                  อาชีพ (occupation) <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="reg-occupation"
                  value={regOccupation}
                  onChange={(e) => setRegOccupation(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 text-sm text-[#231942] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                >
                  {OCCUPATION_OPTIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
                {regOccupation === 'อื่นๆ' && (
                  <input
                    type="text"
                    value={customOccupation}
                    onChange={(e) => setCustomOccupation(e.target.value)}
                    placeholder="โปรดระบุอาชีพของท่าน"
                    className="mt-2 w-full rounded-xl border border-[#DFD2FC] bg-[#FFFDF5] px-4 py-2.5 text-sm text-[#231942] placeholder:text-[#9589B3] focus:border-[#7C5CBF] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmittingReg}
              className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors min-h-[46px] disabled:opacity-60"
            >
              {isSubmittingReg ? 'กำลังบันทึกข้อมูล...' : 'สมัครสมาชิกและเข้าสู่ระบบ'}
            </button>
          </form>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingMember)}
        title="ยืนยันการสมัครสมาชิกและบันทึกข้อมูล"
        description="ตรวจสอบข้อมูลสมาชิกของท่านให้ถูกต้องก่อนบันทึกลงในตาราง MEMBER ของ Google Sheets"
        details={
          pendingMember
            ? [
                `อีเมล: ${pendingMember.email_id}`,
                `ชื่อ-นามสกุล: ${pendingMember.prefix}${pendingMember.name} ${pendingMember.lname}`,
                `วันเดือนปีเกิด (รหัสผ่าน): ${pendingMember.dob}`,
                `อาชีพ: ${pendingMember.occupation}`,
              ]
            : []
        }
        confirmLabel="ยืนยันสมัครสมาชิก"
        cancelLabel="แก้ไขข้อมูล"
        isLoading={isSubmittingReg}
        onConfirm={handleConfirmRegister}
        onCancel={() => setPendingMember(null)}
      />
    </div>
  );
};
