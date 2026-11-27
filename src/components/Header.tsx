import React, { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AppTab, Member } from '../types/assessment';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  currentMember: Member | null;
  hasGoogleToken: boolean;
  onMemberLogout: () => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'dashboard', label: 'ภาพรวมสถิติ' },
  { id: 'assessment', label: 'ทำแบบประเมิน' },
  { id: 'history', label: 'ประวัติของฉัน' },
  { id: 'criteria', label: 'เกณฑ์การประเมิน' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  currentMember,
  hasGoogleToken,
  onMemberLogout,
  onOpenAuth,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: AppTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF5]/95 backdrop-blur-sm border-b border-[#EDE3C4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="text-base sm:text-lg font-bold tracking-tight text-[#231942] whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#7C5CBF] rounded-md"
        >
          แบบประเมินความสุขคนไทย
        </button>

        {/* Zone 2: Clean Text Nav Links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          aria-label="เมนูหลัก"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#7C5CBF] rounded-sm ${
                  isActive
                    ? 'text-[#6545A6] font-semibold'
                    : 'text-[#4A4063] hover:text-[#231942]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px h-0.5 rounded-full transition-opacity duration-150 ${
                    isActive ? 'bg-[#7C5CBF] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {currentMember ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-block text-xs font-medium text-[#4A4063] max-w-[160px] truncate">
                {currentMember.prefix}
                {currentMember.name} {currentMember.lname}
              </span>
              <button
                type="button"
                onClick={onMemberLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#4F3388] bg-[#EFE9FE] hover:bg-[#DFD2FC] rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#7C5CBF] hover:bg-[#6545A6] rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {hasGoogleToken ? 'เข้าสู่ระบบสมาชิก' : 'เริ่มต้นใช้งาน'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-xl text-[#231942] hover:bg-[#FEF9E7] border border-[#EDE3C4] min-h-[40px] min-w-[40px]"
            aria-label={mobileMenuOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#EDE3C4] bg-white px-4 py-3 space-y-1">
          {currentMember && (
            <div className="px-3 py-2 mb-2 text-xs text-[#4A4063] bg-[#FEF9E7] rounded-xl border border-[#F0E6C8]">
              ผู้ใช้งาน: <span className="font-semibold text-[#231942]">{currentMember.prefix}{currentMember.name} {currentMember.lname}</span>
              <span className="mx-1.5 text-[#C4B0F8]">·</span>
              <span>{currentMember.email_id}</span>
            </div>
          )}
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] ${
                  isActive
                    ? 'bg-[#EFE9FE] text-[#4F3388] font-semibold'
                    : 'text-[#4A4063] hover:bg-[#FFFDF5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
