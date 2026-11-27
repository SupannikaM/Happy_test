import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { AssessmentView } from './components/AssessmentView';
import { AuthGate } from './components/AuthGate';
import { ConfirmDialog } from './components/ConfirmDialog';
import { CriteriaView } from './components/CriteriaView';
import { DashboardView } from './components/DashboardView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import {
  clearAccessToken,
  getAccessToken,
  googleLogout,
  googleSignIn,
  initAuth,
} from './services/googleAuth';
import {
  SheetsApiError,
  appendAssessmentLog,
  appendMember,
  fetchAssessmentLogs,
  fetchMembers,
  formatBangkokDateTime,
  generateNextLogId,
  initializeMissingSheets,
  inspectSpreadsheet,
} from './services/sheetsService';
import {
  AppTab,
  AssessmentLog,
  Member,
  QuestionScores,
  SpreadsheetInfo,
} from './types/assessment';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [showAuthScreen, setShowAuthScreen] = useState(true);

  const [hasGoogleToken, setHasGoogleToken] = useState(false);
  const [googleEmail, setGoogleEmail] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const [spreadsheetInfo, setSpreadsheetInfo] = useState<SpreadsheetInfo | null>(null);
  const [pendingInit, setPendingInit] = useState<{
    missingMember: boolean;
    missingLog: boolean;
  } | null>(null);
  const [isInitializingSheets, setIsInitializingSheets] = useState(false);

  const [members, setMembers] = useState<Member[]>([]);
  const [logs, setLogs] = useState<AssessmentLog[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [currentMember, setCurrentMember] = useState<Member | null>(null);

  const loadWorkspaceData = useCallback(async (token: string) => {
    setIsDataLoading(true);
    setDataError(null);
    setGoogleError(null);

    try {
      const info = await inspectSpreadsheet(token);
      setSpreadsheetInfo(info);

      if (!info.hasMemberSheet || !info.hasLogSheet) {
        setPendingInit({
          missingMember: !info.hasMemberSheet,
          missingLog: !info.hasLogSheet,
        });
        setIsDataLoading(false);
        return;
      }

      const [loadedMembers, loadedLogs] = await Promise.all([
        fetchMembers(token),
        fetchAssessmentLogs(token),
      ]);
      setMembers(loadedMembers);
      setLogs(loadedLogs);
    } catch (err: unknown) {
      if (err instanceof SheetsApiError && err.status === 401) {
        clearAccessToken();
        setHasGoogleToken(false);
        setShowAuthScreen(true);
        setGoogleError(err.message);
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : 'ไม่สามารถโหลดข้อมูลจาก Google Sheets ได้';
        setDataError(msg);
        setGoogleError(msg);
      }
    } finally {
      setIsDataLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setHasGoogleToken(true);
        setGoogleEmail(user.email || null);
        loadWorkspaceData(token);
      },
      (user) => {
        setHasGoogleToken(false);
        setGoogleEmail(user?.email || null);
      }
    );
    return () => unsubscribe();
  }, [loadWorkspaceData]);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setGoogleError(null);
    try {
      const { user, accessToken } = await googleSignIn();
      setHasGoogleToken(true);
      setGoogleEmail(user.email || null);
      await loadWorkspaceData(accessToken);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'การลงชื่อเข้าใช้ Google ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
      setGoogleError(msg);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await googleLogout();
    setHasGoogleToken(false);
    setGoogleEmail(null);
    setCurrentMember(null);
    setMembers([]);
    setLogs([]);
    setSpreadsheetInfo(null);
    setShowAuthScreen(true);
    setActiveTab('dashboard');
  };

  const handleConfirmInitSheets = async () => {
    if (!pendingInit) return;
    const token = getAccessToken();
    if (!token) {
      setPendingInit(null);
      setHasGoogleToken(false);
      setShowAuthScreen(true);
      return;
    }

    setIsInitializingSheets(true);
    try {
      await initializeMissingSheets(
        token,
        pendingInit.missingMember,
        pendingInit.missingLog
      );
      setPendingInit(null);
      await loadWorkspaceData(token);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'ไม่สามารถสร้างแท็บข้อมูลใน Google Sheets ได้';
      setDataError(msg);
      setPendingInit(null);
    } finally {
      setIsInitializingSheets(false);
    }
  };

  const handleRefreshData = async () => {
    const token = getAccessToken();
    if (!token) {
      setHasGoogleToken(false);
      setShowAuthScreen(true);
      return;
    }
    await loadWorkspaceData(token);
  };

  const handleMemberLogin = (member: Member) => {
    setCurrentMember(member);
    setShowAuthScreen(false);
    setActiveTab('assessment');
  };

  const handleRegisterMember = async (newMember: Member) => {
    const token = getAccessToken();
    if (!token) {
      setHasGoogleToken(false);
      setShowAuthScreen(true);
      throw new Error('สิทธิ์ Google Sheets หมดอายุ กรุณาเชื่อมต่อใหม่อีกครั้ง');
    }

    await appendMember(token, newMember);
    const updatedMembers = await fetchMembers(token);
    setMembers(updatedMembers);
    setCurrentMember(newMember);
    setShowAuthScreen(false);
    setActiveTab('assessment');
  };

  const handleSaveAssessment = async (
    scoredAnswers: QuestionScores,
    totalScore: number,
    resultText: string
  ): Promise<AssessmentLog> => {
    const token = getAccessToken();
    if (!token) {
      setHasGoogleToken(false);
      setShowAuthScreen(true);
      throw new Error('สิทธิ์ Google Sheets หมดอายุ กรุณาเชื่อมต่อใหม่อีกครั้ง');
    }
    if (!currentMember) {
      throw new Error('กรุณาเข้าสู่ระบบสมาชิกก่อนบันทึกผลการประเมิน');
    }

    const latestLogs = await fetchAssessmentLogs(token);
    const newLog: AssessmentLog = {
      log_id: generateNextLogId(latestLogs),
      email_id: currentMember.email_id,
      date_time: formatBangkokDateTime(new Date()),
      ...scoredAnswers,
      total_score: totalScore,
      result_text: resultText,
    };

    await appendAssessmentLog(token, newLog);
    const refreshedLogs = await fetchAssessmentLogs(token);
    setLogs(refreshedLogs);
    return newLog;
  };

  const handleMemberLogout = () => {
    setCurrentMember(null);
    setShowAuthScreen(true);
    setActiveTab('dashboard');
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setShowAuthScreen(false);
  };

  const handleOpenAuth = () => {
    setShowAuthScreen(true);
  };

  const shouldRenderAuthGate =
    !hasGoogleToken || (showAuthScreen && !currentMember && activeTab !== 'criteria');

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#231942]">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        currentMember={currentMember}
        hasGoogleToken={hasGoogleToken}
        onMemberLogout={handleMemberLogout}
        onOpenAuth={handleOpenAuth}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {dataError && hasGoogleToken && (
          <div
            role="alert"
            className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 text-xs sm:text-sm text-[#991B1B]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{dataError}</span>
            </div>
            <button
              type="button"
              onClick={handleRefreshData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#FECACA] rounded-lg hover:bg-[#FEF2F2] shrink-0 self-start sm:self-auto"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>ลองใหม่</span>
            </button>
          </div>
        )}

        {activeTab === 'criteria' ? (
          <CriteriaView
            onStartAssessment={() => {
              if (currentMember) {
                setShowAuthScreen(false);
                setActiveTab('assessment');
              } else {
                setActiveTab('dashboard');
                setShowAuthScreen(true);
              }
            }}
          />
        ) : shouldRenderAuthGate ? (
          <AuthGate
            hasGoogleToken={hasGoogleToken}
            googleEmail={googleEmail}
            isGoogleLoading={isGoogleLoading}
            googleError={googleError}
            spreadsheetInfo={spreadsheetInfo}
            members={members}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            onMemberLogin={handleMemberLogin}
            onRegisterMember={handleRegisterMember}
            onGoToDashboard={() => {
              setShowAuthScreen(false);
              setActiveTab('dashboard');
            }}
          />
        ) : activeTab === 'assessment' ? (
          <AssessmentView
            currentMember={currentMember}
            onRequireAuth={handleOpenAuth}
            onSaveAssessment={handleSaveAssessment}
            onGoToHistory={() => {
              setShowAuthScreen(false);
              setActiveTab('history');
            }}
          />
        ) : activeTab === 'history' ? (
          <HistoryView
            currentMember={currentMember}
            logs={logs}
            isLoading={isDataLoading}
            onRequireAuth={handleOpenAuth}
            onStartAssessment={() => {
              setShowAuthScreen(false);
              setActiveTab('assessment');
            }}
          />
        ) : (
          <DashboardView
            currentMember={currentMember}
            members={members}
            logs={logs}
            isLoading={isDataLoading}
            hasGoogleToken={hasGoogleToken}
            onRefresh={handleRefreshData}
            onStartAssessment={() => {
              setShowAuthScreen(false);
              setActiveTab('assessment');
            }}
            onOpenAuth={handleOpenAuth}
            onViewCriteria={() => {
              setShowAuthScreen(false);
              setActiveTab('criteria');
            }}
          />
        )}
      </main>

      <Footer />

      <ConfirmDialog
        open={Boolean(pendingInit)}
        title="สร้างแท็บข้อมูลใน Google Sheets"
        description="ยังไม่พบแท็บตารางที่กำหนดไว้ในสเปรดชีต ต้องการให้ระบบสร้างแท็บและหัวคอลัมน์มาตรฐานให้โดยอัตโนมัติหรือไม่?"
        details={[
          pendingInit?.missingMember ? 'สร้างแท็บ MEMBER (email_id, prefix, name, lname, dob, occupation)' : '',
          pendingInit?.missingLog
            ? 'สร้างแท็บ ASSESSMENT_LOG (log_id, email_id, date_time, q1–q15, total_score, result_text)'
            : '',
        ].filter(Boolean)}
        confirmLabel="สร้างแท็บข้อมูล"
        cancelLabel="ยกเลิก"
        isLoading={isInitializingSheets}
        onConfirm={handleConfirmInitSheets}
        onCancel={() => setPendingInit(null)}
      />
    </div>
  );
}
