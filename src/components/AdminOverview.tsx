import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle, ArrowRight, Banknote, Bot, Building2, Calendar, CheckCircle, Clock, FileText, Loader2, Printer, RefreshCw, Sparkles, Tag, TrendingUp, Users } from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import type { AdminUser, PaymentStatus } from '../types';

interface DailyTrend { date: string; displayDate: string; registrations: number; verified: number; }
interface Breakdown { id: string; name: string; count: number; status?: 'ACTIVE' | 'COMING_SOON'; }
interface RecentStudent { id: string; applicationNumber: string; fullName: string; phone: string; campusName: string; finalTotal: number; paymentStatus: PaymentStatus; }
interface OverviewData {
  totalApplicants: number; paidStudents: number; pendingPayments: number; rejectedPayments: number;
  totalRevenue: number; totalDiscounts: number; byCampus: Breakdown[]; byProgram: Breakdown[];
  recentStudents: RecentStudent[]; dailyTrends: DailyTrend[]; scopeLabel?: string;
}

interface Props {
  onNavigateTab: (tab: string) => void;
  /** Taken from the authenticated server session. The API must independently enforce this role/scope. */
  currentAdmin: Pick<AdminUser, 'role' | 'campusId'>;
}

const etb = new Intl.NumberFormat('en-ET', { maximumFractionDigits: 0 });

export const AdminOverview: React.FC<Props> = ({ onNavigateTab, currentAdmin }) => {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOutput, setAiOutput] = useState<string | null>(null);

  const isSuperAdmin = currentAdmin.role === 'SUPER_ADMIN';
  const canSeeFinance = currentAdmin.role === 'SUPER_ADMIN' || currentAdmin.role === 'FINANCE_ADMIN';
  const canSeeRegistrations = currentAdmin.role === 'SUPER_ADMIN' || currentAdmin.role === 'REGISTRATION_ADMIN';

  const loadOverview = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      // The server must filter this response by req.session.admin.role and campusId.
      const response = await safeFetchJson('/api/admin/overview');
      setData(response as OverviewData);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load the overview. Please try again.');
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  useEffect(() => { void loadOverview(); }, [loadOverview]);

  const runAiReport = async (action: 'GENERATE_SUMMARY' | 'DAILY_REPORT' | 'STUDENT_STATS_INSIGHTS') => {
    setAiLoading(true); setAiOutput(null);
    try {
      const result = await safeFetchJson('/api/ai/admin-assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }),
      });
      if (!result.ok || typeof result.output !== 'string') throw new Error(result.error ?? 'Unable to generate the report.');
      setAiOutput(result.output);
    } catch (cause) { setAiOutput(`Error: ${cause instanceof Error ? cause.message : 'Unable to generate the report.'}`); }
    finally { setAiLoading(false); }
  };

  const metrics = useMemo(() => {
    if (!data) return [];
    return [
      ...(canSeeRegistrations ? [{ label: 'Applicants', value: String(data.totalApplicants), note: 'Submitted applications', icon: <Users />, tone: 'blue' }] : []),
      ...(canSeeRegistrations ? [{ label: 'Pending approval', value: String(data.pendingPayments), note: 'Receipts awaiting verification', icon: <Clock />, tone: 'amber' }] : []),
      ...(canSeeFinance ? [{ label: 'Verified revenue', value: `${etb.format(data.totalRevenue)} ETB`, note: 'Verified payments only', icon: <Banknote />, tone: 'orange' }, { label: 'Discounts', value: `${etb.format(data.totalDiscounts)} ETB`, note: 'Approved campaign discounts', icon: <Tag />, tone: 'purple' }] : []),
      { label: 'Confirmed', value: String(data.paidStudents), note: 'Verified paid admissions', icon: <CheckCircle />, tone: 'green' },
    ];
  }, [canSeeFinance, canSeeRegistrations, data]);

  if (loading) return <Loading />;
  if (!data) return <ErrorState message={error || 'No overview data is available.'} onRetry={() => void loadOverview()} />;

  return <div className="space-y-6">
    <style>{`@media print { .print-hidden { display: none !important; } .print-white { background: white !important; color: #0f172a !important; box-shadow: none !important; } }`}</style>
    <header className="print-white rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-black text-[#002244]">OL-BRIGHT Executive Dashboard</h1><p className="mt-1 text-xs text-slate-600">{data.scopeLabel ?? (currentAdmin.campusId ? 'Campus-scoped dashboard' : 'All-campus dashboard')} · Live admissions and verified-payment metrics.</p></div><div className="print-hidden flex gap-2"><button onClick={() => window.print()} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"><Printer className="mr-1 inline h-4 w-4" />Print</button><button onClick={() => void loadOverview(true)} disabled={refreshing} className="rounded-xl bg-[#C59B27] px-3.5 py-2 text-xs font-extrabold text-[#002244] hover:bg-[#b08820] disabled:opacity-50"><RefreshCw className={`mr-1 inline h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />Refresh</button></div></div>
      {error && <div className="mt-4"><ErrorNotice text={error} /></div>}
    </header>
    <section className={`grid gap-4 sm:grid-cols-2 ${metrics.length > 4 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>{metrics.map(metric => <MetricCard key={metric.label} {...metric} />)}</section>
    {canSeeRegistrations && <section className="print-white rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><SectionTitle icon={<TrendingUp />} title="Registration trend" description="Applications and verified admissions over the past 30 days" action={<span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600"><Calendar className="mr-1 inline h-3.5 w-3.5" />Past 30 days</span>} /><div className="mt-4 h-72">{data.dailyTrends.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={data.dailyTrends} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}><defs><linearGradient id="registrationsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#C59B27" stopOpacity={0.3} /><stop offset="95%" stopColor="#C59B27" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="displayDate" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} /><Tooltip /><Legend /><Area type="monotone" name="Applications" dataKey="registrations" stroke="#002244" fill="url(#registrationsFill)" strokeWidth={2.5} /><Area type="monotone" name="Verified" dataKey="verified" stroke="#10b981" fill="transparent" strokeWidth={2.5} /></AreaChart></ResponsiveContainer> : <Empty text="No trend data has been recorded yet." />}</div></section>}
    <section className="grid gap-6 lg:grid-cols-2"><BreakdownCard title="Campus distribution" icon={<Building2 />} rows={data.byCampus} total={data.totalApplicants} onManage={isSuperAdmin ? () => onNavigateTab('CAMPUSES') : undefined} /><BreakdownCard title="Enrollment by program" icon={<FileText />} rows={data.byProgram} total={data.totalApplicants} onManage={isSuperAdmin ? () => onNavigateTab('PROGRAMS') : undefined} /></section>
    {isSuperAdmin && <AiReport onRun={runAiReport} loading={aiLoading} output={aiOutput} />}
    <section className="print-white rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><SectionTitle title="Recent registrations" action={<button onClick={() => onNavigateTab('STUDENTS')} className="print-hidden text-xs font-bold text-[#002244] hover:text-[#C59B27]">View applicants <ArrowRight className="inline h-3.5 w-3.5" /></button>} /><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-xs"><thead className="border-b border-slate-200 bg-slate-50 text-slate-700"><tr><th className="p-3">Application</th><th className="p-3">Student</th><th className="p-3">Campus</th><th className="p-3">Amount</th><th className="p-3">Payment</th></tr></thead><tbody className="divide-y divide-slate-100">{data.recentStudents.length ? data.recentStudents.map(student => <tr key={student.id} className="text-slate-800 hover:bg-slate-50"><td className="p-3 font-mono font-bold text-[#002244]">{student.applicationNumber}</td><td className="p-3"><b className="text-[#002244]">{student.fullName}</b><div className="text-slate-500">{student.phone}</div></td><td className="p-3">{student.campusName}</td><td className="p-3 font-semibold">{etb.format(student.finalTotal)} ETB</td><td className="p-3"><PaymentBadge status={student.paymentStatus} /></td></tr>) : <tr><td colSpan={5}><Empty text="No registrations to display." /></td></tr>}</tbody></table></div></section>
  </div>;
};

const Loading = () => <div className="p-12 text-center text-slate-600"><Loader2 className="mx-auto h-7 w-7 animate-spin text-[#002244]" /><p className="mt-2 text-sm">Loading dashboard…</p></div>;
const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-700"><AlertCircle className="mx-auto h-6 w-6" /><p className="mt-2 text-sm">{message}</p><button onClick={onRetry} className="mt-4 rounded-xl bg-[#002244] px-4 py-2 text-xs font-bold text-white">Try again</button></div>;
const ErrorNotice = ({ text }: { text: string }) => <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700"><AlertCircle className="mr-2 inline h-4 w-4" />{text}</div>;
const Empty = ({ text }: { text: string }) => <div className="p-8 text-center text-xs text-slate-500">{text}</div>;
const metricToneClass: Record<string, string> = { blue: 'text-blue-600', amber: 'text-amber-600', orange: 'text-[#C59B27]', purple: 'text-purple-600', green: 'text-emerald-600' };
const MetricCard = ({ label, value, note, icon, tone }: { label: string; value: string; note: string; icon: React.ReactNode; tone: string }) => <div className="print-white rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between text-slate-500"><span className="text-xs font-bold uppercase tracking-wider">{label}</span><span className={metricToneClass[tone] ?? 'text-slate-500'}>{icon}</span></div><div className="mt-2 text-2xl font-extrabold text-[#002244]">{value}</div><p className="mt-1 text-[11px] text-slate-500">{note}</p></div>;
const SectionTitle = ({ title, description, icon, action }: { title: string; description?: string; icon?: React.ReactNode; action?: React.ReactNode }) => <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3"><div className="flex items-center gap-2 text-[#002244]">{icon}<div><h3 className="font-bold text-[#002244]">{title}</h3>{description && <p className="text-xs text-slate-500">{description}</p>}</div></div>{action}</div>;
const BreakdownCard = ({ title, icon, rows, total, onManage }: { title: string; icon: React.ReactNode; rows: Breakdown[]; total: number; onManage?: () => void }) => <section className="print-white rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><SectionTitle title={title} icon={icon} action={onManage && <button onClick={onManage} className="print-hidden text-xs font-bold text-[#002244] hover:text-[#C59B27]">Manage <ArrowRight className="inline h-3.5 w-3.5" /></button>} /><div className="mt-4 space-y-3">{rows.length ? rows.map((row, idx) => { const percentage = total ? Math.round(row.count / total * 100) : 0; const rowKey = row.id || (row as any).campusId || (row as any).programId || `row-${idx}`; const displayName = typeof row.name === 'object' ? ((row.name as any)?.en || (row.name as any)?.om || (row.name as any)?.am || 'N/A') : String(row.name || ''); return <div key={rowKey}><div className="flex justify-between gap-3 text-xs"><span className="truncate text-slate-700 font-medium">{displayName}</span><span className="shrink-0 text-slate-500 font-semibold">{row.count} ({percentage}%)</span></div><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#002244]" style={{ width: `${percentage}%` }} /></div></div>; }) : <Empty text="No breakdown data available." />}</div></section>;
const PaymentBadge = ({ status }: { status: PaymentStatus }) => <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${status === 'VERIFIED' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : status === 'REJECTED' ? 'border-red-200 bg-red-50 text-red-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>{status}</span>;
const AiReport = ({ onRun, loading, output }: { onRun: (action: 'GENERATE_SUMMARY' | 'DAILY_REPORT' | 'STUDENT_STATS_INSIGHTS') => void; loading: boolean; output: string | null }) => <section className="print-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><SectionTitle title="Executive AI reports" description="Generated reports are drafts. Review them before sharing." icon={<Bot />} /><div className="mt-4 grid gap-3 sm:grid-cols-3">{([['GENERATE_SUMMARY', 'Board summary'], ['DAILY_REPORT', 'Daily report'], ['STUDENT_STATS_INSIGHTS', 'Admission insights']] as const).map(([action, label]) => <button key={action} onClick={() => onRun(action)} disabled={loading} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs font-bold text-slate-700 hover:border-[#002244] disabled:opacity-50"><Sparkles className="mr-1 inline h-4 w-4 text-[#C59B27]" />{label}</button>)}</div>{loading && <div className="mt-4 text-xs text-[#002244]"><Loader2 className="mr-1 inline h-4 w-4 animate-spin" />Creating report…</div>}{output && <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-800">{output}</pre>}</section>;
