import React from 'react';
import { AdminRole } from '../types';
import { Bot, LayoutDashboard, Search, ShieldCheck } from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';

interface HeaderProps {
  activeTab: 'BOT_SIMULATOR' | 'ADMIN_DASHBOARD' | 'STUDENT_LOOKUP';
  setActiveTab: (tab: 'BOT_SIMULATOR' | 'ADMIN_DASHBOARD' | 'STUDENT_LOOKUP') => void;
  adminRole: AdminRole;
  setAdminRole: (role: AdminRole) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  adminRole,
}) => {
  return (
    <header className="bg-[#002244] border-b border-[#001226] text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & College Identity */}
          <div className="flex items-center space-x-3">
            <CollegeLogo size="sm" showText={false} />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-tight text-white font-serif">
                  OL-BRIGHT
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#C59B27] text-[#002244] font-extrabold uppercase tracking-wider">
                  INTERNATIONAL COLLEGE
                </span>
              </div>
              <p className="text-[11px] text-[#C59B27] font-medium tracking-wide">
                SECURE YOUR FUTURE • Official Academic Portal
              </p>
            </div>
          </div>

          {/* Center Mode Switcher Tabs */}
          <nav className="hidden md:flex items-center space-x-1 bg-[#001226] p-1 rounded-xl border border-slate-700/60">
            <button
              id="nav-bot-tab"
              onClick={() => setActiveTab('BOT_SIMULATOR')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'BOT_SIMULATOR'
                  ? 'bg-[#C59B27] text-[#002244] font-bold shadow-md'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>Telegram Bot</span>
            </button>

            <button
              id="nav-admin-tab"
              onClick={() => setActiveTab('ADMIN_DASHBOARD')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'ADMIN_DASHBOARD'
                  ? 'bg-[#C59B27] text-[#002244] font-bold shadow-md'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </button>

            <button
              id="nav-lookup-tab"
              onClick={() => setActiveTab('STUDENT_LOOKUP')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'STUDENT_LOOKUP'
                  ? 'bg-[#C59B27] text-[#002244] font-bold shadow-md'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Student Lookup</span>
            </button>
          </nav>

          {/* Right Role Picker / Info */}
          <div className="flex items-center space-x-3">
            {activeTab === 'ADMIN_DASHBOARD' && (
              <div className="flex items-center space-x-2 bg-[#001226] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200">
                <ShieldCheck className="w-4 h-4 text-[#C59B27]" />
                <span className="font-semibold text-[#C59B27]">{adminRole}</span>
              </div>
            )}
          </div>

        </div>

        {/* Mobile Navigation Tabs */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-[#001226] text-xs">
          <button
            onClick={() => setActiveTab('BOT_SIMULATOR')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg ${
              activeTab === 'BOT_SIMULATOR' ? 'bg-[#C59B27] text-[#002244] font-bold' : 'text-slate-300'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Bot</span>
          </button>
          <button
            onClick={() => setActiveTab('ADMIN_DASHBOARD')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg ${
              activeTab === 'ADMIN_DASHBOARD' ? 'bg-[#C59B27] text-[#002244] font-bold' : 'text-slate-300'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('STUDENT_LOOKUP')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg ${
              activeTab === 'STUDENT_LOOKUP' ? 'bg-[#C59B27] text-[#002244] font-bold' : 'text-slate-300'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Lookup</span>
          </button>
        </div>

      </div>
    </header>
  );
};
