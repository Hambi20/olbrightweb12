import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityLogsManager } from './components/ActivityLogsManager';
import { AdminLogin } from './components/AdminLogin';
import { AdminOverview } from './components/AdminOverview';
import { AdminQuestionsManager } from './components/AdminQuestionsManager';
import { AdminUsersManager } from './components/AdminUsersManager';
import { AttendanceModule } from './components/AttendanceModule';
import { CampusManager } from './components/CampusManager';
import { ContentManagement } from './components/ContentManagement';
import { DigitalLibraryModule } from './components/DigitalLibraryModule';
import { GoogleWorkspaceAdmin } from './components/GoogleWorkspaceAdmin';
import { Header } from './components/Header';
import { LMSModule } from './components/LMSModule';
import { NetworkStatusIndicator } from './components/NetworkStatusIndicator';
import { OlBrightAiAssistant } from './components/OlBrightAiAssistant';
import { ProgramFeeManager } from './components/ProgramFeeManager';
import { ReferralManager } from './components/ReferralManager';
import { RegistrarAcademicEngine } from './components/RegistrarAcademicEngine';
import { SettingsManager } from './components/SettingsManager';
import { SISModule } from './components/SISModule';
import { StudentManagement } from './components/StudentManagement';
import { StudentStatusPortal } from './components/StudentStatusPortal';
import { TelegramDashboard } from './components/TelegramDashboard';
import { TelegramRegistrationApp } from './components/TelegramRegistrationApp';
import { TelegramSimulator } from './components/TelegramSimulator';
import { TimetableModule } from './components/TimetableModule';
import { CommunicationHub } from './components/CommunicationHub';
import { FinanceManagementHub } from './components/FinanceManagementHub';
import { StudentFinancialPortal } from './components/StudentFinancialPortal';
import { AssetManagementHub } from './components/assets/AssetManagementHub';

// Public Institutional Components
import { PublicHeader } from './components/public/PublicHeader';
import { PublicFooter } from './components/public/PublicFooter';
import { HomePage } from './components/public/HomePage';
import { AboutPage } from './components/public/AboutPage';
import { ProgramsPage } from './components/public/ProgramsPage';
import { AdmissionsPage } from './components/public/AdmissionsPage';
import { LibraryPage } from './components/public/LibraryPage';
import { NewsPage } from './components/public/NewsPage';
import { ContactPage } from './components/public/ContactPage';
import { PrivacyPage } from './components/public/PrivacyPage';
import { VerifyDocumentPage } from './components/public/VerifyDocumentPage';

import { safeFetchJson } from './lib/api';
import type { AdminRole, AdminUser } from './types';
import { Award, BookOpen, Bot, Building2, Calendar, DollarSign, GraduationCap, LayoutDashboard, Library, LogOut, Megaphone, MessageSquare, Package, Settings, Share2, Shield, Tag, UserCheck, Users, Video } from 'lucide-react';

import { PublicLanguageProvider } from './lib/publicLanguage';
import { MobileFloatingActions } from './components/public/MobileFloatingActions';

export type PublicTab = 
  | 'HOME' 
  | 'ABOUT' 
  | 'PROGRAMS' 
  | 'ADMISSIONS' 
  | 'LIBRARY' 
  | 'NEWS' 
  | 'CONTACT' 
  | 'PRIVACY' 
  | 'STUDENT_LOOKUP' 
  | 'ADMIN_DASHBOARD' 
  | 'REGISTER_WEBAPP' 
  | 'BOT_SIMULATOR'
  | 'VERIFY_DOCUMENT';

type AdminTab = 'OVERVIEW' | 'STUDENTS' | 'FINANCE' | 'CAMPUSES' | 'PROGRAMS' | 'REFERRALS' | 'SETTINGS' | 'QUESTIONS' | 'ACTIVITY_LOGS' | 'TELEGRAM_BOT' | 'ADMIN_USERS' | 'REGISTRAR_ENGINE' | 'SIS' | 'LMS' | 'LIBRARY' | 'ATTENDANCE' | 'TIMETABLE' | 'WORKSPACE' | 'CONTENT_MANAGEMENT' | 'COMMUNICATION_HUB' | 'ASSETS';
type SessionUser = Pick<AdminUser, 'id' | 'username' | 'fullName' | 'role' | 'campusId' | 'email'>;
interface CampusOption { id: string; name: string; }
interface NavigationItem { tab: AdminTab; label: string; icon: React.ElementType; }

const getTabFromPath = (): PublicTab => {
  const path = window.location.pathname.toLowerCase();
  if (path.includes('register-webapp') || path.includes('apply')) return 'REGISTER_WEBAPP';
  if (path.includes('dashboard') || path.includes('admin')) return 'ADMIN_DASHBOARD';
  if (path.includes('lookup') || path.includes('status') || path.includes('portal')) return 'STUDENT_LOOKUP';
  if (path.includes('verify')) return 'VERIFY_DOCUMENT';
  if (path.includes('about')) return 'ABOUT';
  if (path.includes('programs')) return 'PROGRAMS';
  if (path.includes('admissions')) return 'ADMISSIONS';
  if (path.includes('library')) return 'LIBRARY';
  if (path.includes('news')) return 'NEWS';
  if (path.includes('contact')) return 'CONTACT';
  if (path.includes('privacy')) return 'PRIVACY';
  if (path.includes('simulator') || path.includes('bot')) return 'BOT_SIMULATOR';
  return 'HOME';
};

const defaultTabByRole: Record<AdminRole, AdminTab> = {
  SUPER_ADMIN: 'OVERVIEW',
  REGISTRATION_ADMIN: 'STUDENTS',
  FINANCE_ADMIN: 'FINANCE',
  CAMPUS_ADMIN: 'CAMPUSES',
  CONTENT_MANAGER: 'CONTENT_MANAGEMENT',
  REGISTRAR_ADMIN: 'REGISTRAR_ENGINE',
  INSTRUCTOR: 'ATTENDANCE'
};

const allowedTabsByRole: Record<AdminRole, AdminTab[]> = {
  SUPER_ADMIN: ['OVERVIEW', 'STUDENTS', 'FINANCE', 'CAMPUSES', 'PROGRAMS', 'REFERRALS', 'SETTINGS', 'QUESTIONS', 'ACTIVITY_LOGS', 'TELEGRAM_BOT', 'ADMIN_USERS', 'REGISTRAR_ENGINE', 'SIS', 'LMS', 'LIBRARY', 'ATTENDANCE', 'TIMETABLE', 'WORKSPACE', 'CONTENT_MANAGEMENT', 'COMMUNICATION_HUB', 'ASSETS'],
  REGISTRATION_ADMIN: ['STUDENTS', 'REGISTRAR_ENGINE', 'ATTENDANCE', 'TIMETABLE', 'COMMUNICATION_HUB'],
  FINANCE_ADMIN: ['FINANCE', 'STUDENTS', 'COMMUNICATION_HUB', 'ASSETS'],
  CAMPUS_ADMIN: ['STUDENTS', 'FINANCE', 'CAMPUSES', 'CONTENT_MANAGEMENT', 'ATTENDANCE', 'TIMETABLE', 'COMMUNICATION_HUB', 'ASSETS'],
  CONTENT_MANAGER: ['CONTENT_MANAGEMENT', 'CAMPUSES', 'PROGRAMS', 'COMMUNICATION_HUB'],
  REGISTRAR_ADMIN: ['REGISTRAR_ENGINE', 'SIS', 'STUDENTS', 'ATTENDANCE', 'TIMETABLE', 'COMMUNICATION_HUB'],
  INSTRUCTOR: ['ATTENDANCE', 'LMS', 'SIS', 'TIMETABLE', 'COMMUNICATION_HUB']
};

const navigation: NavigationItem[] = [
  { tab: 'OVERVIEW', label: 'Overview', icon: LayoutDashboard }, { tab: 'STUDENTS', label: 'Students', icon: Users },
  { tab: 'FINANCE', label: 'Finance & Ledger', icon: DollarSign },
  { tab: 'ASSETS', label: 'Assets & Materials', icon: Package },
  { tab: 'CAMPUSES', label: 'Campuses & Intakes', icon: Building2 }, { tab: 'PROGRAMS', label: 'Programs & Fees', icon: BookOpen },
  { tab: 'REFERRALS', label: 'Referral Campaigns', icon: Tag }, { tab: 'SETTINGS', label: 'College Settings', icon: Settings },
  { tab: 'QUESTIONS', label: 'Student Q&A', icon: MessageSquare }, { tab: 'ACTIVITY_LOGS', label: 'Activity Logs', icon: Shield },
  { tab: 'TELEGRAM_BOT', label: 'Telegram Dashboard', icon: Bot }, { tab: 'ADMIN_USERS', label: 'Admins & Passwords', icon: Users },
  { tab: 'REGISTRAR_ENGINE', label: 'Registrar & Grading', icon: Award }, { tab: 'SIS', label: 'SIS System', icon: GraduationCap },
  { tab: 'LMS', label: 'LMS Portal', icon: Video }, { tab: 'LIBRARY', label: 'Digital Library', icon: Library },
  { tab: 'ATTENDANCE', label: 'Attendance', icon: UserCheck }, { tab: 'TIMETABLE', label: 'Timetable & Workload', icon: Calendar },
  { tab: 'COMMUNICATION_HUB', label: 'Communication Hub', icon: Megaphone },
  { tab: 'WORKSPACE', label: 'Google Workspace', icon: Share2 },
  { tab: 'CONTENT_MANAGEMENT', label: 'News & Events CMS', icon: Megaphone },
];

export default function App() {
  const [activeTab, setActiveTabState] = useState<PublicTab>(getTabFromPath);
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminSubTab, setAdminSubTab] = useState<AdminTab>('OVERVIEW');
  const [campuses, setCampuses] = useState<CampusOption[]>([]);

  const loadSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const response = await safeFetchJson('/api/admin/me');
      const user = response.user as SessionUser;
      if (!user?.id || !user.role) throw new Error('No active session');
      setCurrentUser(user);
      setAdminSubTab(defaultTabByRole[user.role]);
      const campusResponse = await safeFetchJson('/api/admin/campuses');
      const list = Array.isArray(campusResponse) ? campusResponse : campusResponse.campuses ?? [];
      setCampuses(list.map((campus: { id: string; name?: { en?: string } | string }) => ({ id: campus.id, name: typeof campus.name === 'string' ? campus.name : campus.name?.en ?? campus.id })));
    } catch {
      setCurrentUser(null); setCampuses([]);
    } finally { setAuthLoading(false); }
  }, []);

  useEffect(() => { void loadSession(); }, [loadSession]);
  useEffect(() => { const onPopState = () => setActiveTabState(getTabFromPath()); window.addEventListener('popstate', onPopState); return () => window.removeEventListener('popstate', onPopState); }, []);

  const setActiveTab = (tab: PublicTab) => {
    setActiveTabState(tab);
    let path = '/';
    if (tab === 'ADMIN_DASHBOARD') path = '/dashboard';
    else if (tab === 'STUDENT_LOOKUP') path = '/student-lookup';
    else if (tab === 'REGISTER_WEBAPP') path = '/register-webapp';
    else if (tab === 'VERIFY_DOCUMENT') path = '/verify';
    else if (tab === 'ABOUT') path = '/about';
    else if (tab === 'PROGRAMS') path = '/programs';
    else if (tab === 'ADMISSIONS') path = '/admissions';
    else if (tab === 'LIBRARY') path = '/library';
    else if (tab === 'NEWS') path = '/news';
    else if (tab === 'CONTACT') path = '/contact';
    else if (tab === 'PRIVACY') path = '/privacy';
    else if (tab === 'BOT_SIMULATOR') path = '/simulator';

    if (window.location.pathname !== path) window.history.pushState({}, '', path);
  };

  const handleLogout = async () => {
    try { await safeFetchJson('/api/admin/logout', { method: 'POST' }); } finally { localStorage.removeItem('admin_token'); setCurrentUser(null); setCampuses([]); setAdminSubTab('OVERVIEW'); setActiveTab('ADMIN_DASHBOARD'); }
  };

  const allowedTabs = useMemo(() => currentUser ? allowedTabsByRole[currentUser.role] : [], [currentUser]);
  const visibleNavigation = useMemo(() => navigation.filter(item => allowedTabs.includes(item.tab)), [allowedTabs]);
  const selectAdminTab = (tab: AdminTab) => { if (allowedTabs.includes(tab)) setAdminSubTab(tab); };
  const preventRoleChange: React.Dispatch<React.SetStateAction<AdminRole>> = () => undefined;

  useEffect(() => { if (currentUser && !allowedTabs.includes(adminSubTab)) setAdminSubTab(defaultTabByRole[currentUser.role]); }, [adminSubTab, allowedTabs, currentUser]);

  // Handle Full-Page WebApp Application Registration View
  if (activeTab === 'REGISTER_WEBAPP') {
    return (
      <PublicLanguageProvider>
        <TelegramRegistrationApp 
          mode="web"
          onBack={() => setActiveTab('HOME')} 
          onNavigateLookup={(appNum, phone) => {
            const appParam = encodeURIComponent(appNum);
            const phoneParam = phone ? `&phone=${encodeURIComponent(phone)}` : '';
            window.history.pushState({}, '', `/student-lookup?app=${appParam}${phoneParam}`);
            setActiveTab('STUDENT_LOOKUP');
          }} 
        />
        <MobileFloatingActions activeTab={activeTab} onNavigate={setActiveTab} />
      </PublicLanguageProvider>
    );
  }

  // Handle Admin Dashboard View
  if (activeTab === 'ADMIN_DASHBOARD') {
    const placeholderRole: AdminRole = currentUser?.role ?? 'CAMPUS_ADMIN';
    return (
      <PublicLanguageProvider>
        <div className="flex min-h-screen flex-col bg-[#F8FAFC] font-sans text-slate-900">
          <Header activeTab={activeTab} setActiveTab={setActiveTab} adminRole={placeholderRole} setAdminRole={preventRoleChange} />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {authLoading ? (
              <Loading />
            ) : !currentUser ? (
              <AdminLogin onLoginSuccess={() => void loadSession()} />
            ) : (
              <AdminArea 
                currentUser={currentUser} 
                campuses={campuses} 
                adminSubTab={adminSubTab} 
                navigation={visibleNavigation} 
                onSelect={selectAdminTab} 
                onLogout={handleLogout} 
                onNavigate={selectAdminTab} 
              />
            )}
          </main>
          <footer className="mt-auto border-t border-slate-200 bg-[#002244] px-4 py-4 text-center text-xs text-slate-300">
            <p>© 2026 OL-BRIGHT International College. All rights reserved.</p>
            <p className="mt-0.5 text-[11px] text-[#C59B27]">Dire Dawa · Nekemte · Harar · Adama · Dembi Dolo Campuses</p>
          </footer>
          <OlBrightAiAssistant />
        </div>
      </PublicLanguageProvider>
    );
  }

  // Public Institutional Website Views (Home, About, Programs, Admissions, Library, News, Contact, Privacy, Status Lookup)
  return (
    <PublicLanguageProvider>
      <div className="flex min-h-screen flex-col bg-[#F8FAFC] font-sans text-slate-800">
        <PublicHeader activeTab={activeTab} onNavigate={setActiveTab} />
        
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {activeTab === 'HOME' && <HomePage onNavigate={setActiveTab} />}
          {activeTab === 'ABOUT' && <AboutPage onNavigate={setActiveTab} />}
          {activeTab === 'PROGRAMS' && <ProgramsPage onNavigate={setActiveTab} />}
          {activeTab === 'ADMISSIONS' && <AdmissionsPage onNavigate={setActiveTab} />}
          {activeTab === 'LIBRARY' && <LibraryPage onNavigate={setActiveTab} />}
          {activeTab === 'NEWS' && <NewsPage onNavigate={setActiveTab} />}
          {activeTab === 'CONTACT' && <ContactPage onNavigate={setActiveTab} />}
          {activeTab === 'PRIVACY' && <PrivacyPage onNavigate={setActiveTab} />}
          {activeTab === 'STUDENT_LOOKUP' && <StudentStatusPortal />}
          {activeTab === 'BOT_SIMULATOR' && (
            authLoading ? (
              <div className="py-12 text-center text-[#002244] font-bold">Verifying Administrator Credentials...</div>
            ) : !currentUser ? (
              <div className="max-w-md mx-auto my-8">
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs font-bold text-amber-900 mb-4 text-center">
                  🔒 Administrative Authentication Required to Access Bot Simulator.
                </div>
                <AdminLogin onLoginSuccess={() => void loadSession()} />
              </div>
            ) : (
              <TelegramSimulator />
            )
          )}
          {activeTab === 'VERIFY_DOCUMENT' && <VerifyDocumentPage />}
        </main>

        <PublicFooter onNavigate={setActiveTab} />
        <MobileFloatingActions activeTab={activeTab} onNavigate={setActiveTab} />
        <OlBrightAiAssistant />
        <NetworkStatusIndicator />
      </div>
    </PublicLanguageProvider>
  );
}

const AdminArea = ({ currentUser, campuses, adminSubTab, navigation, onSelect, onLogout, onNavigate }: { currentUser: SessionUser; campuses: CampusOption[]; adminSubTab: AdminTab; navigation: NavigationItem[]; onSelect: (tab: AdminTab) => void; onLogout: () => void; onNavigate: (tab: AdminTab) => void }) => <div className="space-y-6">
  <div className="flex justify-end"><div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm shadow-sm"><span className="text-slate-600">Signed in: <b className="text-[#002244]">{currentUser.fullName}</b> ({currentUser.role})</span><button onClick={onLogout} className="border-l border-slate-200 pl-3 text-[#C59B27] hover:text-[#9A771C] font-bold"><LogOut className="mr-1 inline h-3.5 w-3.5" />Logout</button></div></div>
  <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">{navigation.map(item => { const Icon = item.icon; return <button key={item.tab} onClick={() => onSelect(item.tab)} className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${adminSubTab === item.tab ? 'bg-[#C59B27] text-[#002244] shadow' : 'text-slate-600 hover:bg-slate-100 hover:text-[#002244]'}`}><Icon className="h-4 w-4" />{item.label}</button>; })}</nav>
  {adminSubTab === 'OVERVIEW' && <AdminOverview onNavigateTab={onNavigate} currentAdmin={currentUser} />}
  {adminSubTab === 'STUDENTS' && <StudentManagement />}
  {adminSubTab === 'FINANCE' && <FinanceManagementHub campuses={campuses as any} programs={[]} selectedCampusId={currentUser.campusId} />}
  {adminSubTab === 'CAMPUSES' && <CampusManager />}
  {adminSubTab === 'PROGRAMS' && <ProgramFeeManager />}
  {adminSubTab === 'REFERRALS' && <ReferralManager />}
  {adminSubTab === 'SETTINGS' && <SettingsManager />}
  {adminSubTab === 'QUESTIONS' && <AdminQuestionsManager />}
  {adminSubTab === 'ACTIVITY_LOGS' && <ActivityLogsManager />}
  {adminSubTab === 'TELEGRAM_BOT' && <TelegramDashboard currentAdmin={currentUser} campuses={campuses} />}
  {adminSubTab === 'ADMIN_USERS' && <AdminUsersManager currentAdmin={currentUser} />}
  {adminSubTab === 'REGISTRAR_ENGINE' && <RegistrarAcademicEngine />}
  {adminSubTab === 'SIS' && <SISModule />}
  {adminSubTab === 'LMS' && <LMSModule />}
  {adminSubTab === 'LIBRARY' && <DigitalLibraryModule />}
  {adminSubTab === 'ATTENDANCE' && <AttendanceModule />}
  {adminSubTab === 'TIMETABLE' && <TimetableModule />}
  {adminSubTab === 'COMMUNICATION_HUB' && <CommunicationHub adminSession={{ token: (currentUser as any).token || 'SUPER_ADMIN_TOKEN', username: currentUser.username, fullName: currentUser.fullName, role: currentUser.role, campusId: currentUser.campusId }} campuses={campuses} />}
  {adminSubTab === 'WORKSPACE' && <GoogleWorkspaceAdmin />}
  {adminSubTab === 'CONTENT_MANAGEMENT' && <ContentManagement adminName={currentUser.fullName} />}
  {adminSubTab === 'ASSETS' && <AssetManagementHub currentAdmin={currentUser} campuses={campuses} />}
</div>;

const Loading = () => <div className="p-12 text-center text-sm text-slate-600">Checking your secure session…</div>;
