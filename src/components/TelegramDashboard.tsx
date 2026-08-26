import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, Bot, CheckCircle2, Eye, EyeOff, Globe, Radio, RefreshCw, Search, Send, Settings, Terminal, Users, Loader2 } from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import type { AdminUser, TelegramBotLog, TelegramHealthMetrics } from '../types';

type Tab = 'SETTINGS' | 'LOGS' | 'MESSAGES';
type LogLevelFilter = 'ALL' | TelegramBotLog['level'];

interface TelegramStatus {
  configured: boolean;
  bot?: { id: string; username?: string; firstName?: string };
  webhook?: { url?: string; pendingUpdateCount?: number; lastErrorMessage?: string };
  health?: TelegramHealthMetrics;
}

interface CampusOption { id: string; name: string; }

interface Props {
  /** Populate from the authenticated server session, not local storage. */
  currentAdmin: Pick<AdminUser, 'role' | 'campusId'>;
  campuses: CampusOption[];
}

/**
 * Telegram credentials and bulk messaging are Super Admin operations.
 * The API must enforce the same authorization; this UI check is not security.
 */
export const TelegramDashboard: React.FC<Props> = ({ currentAdmin, campuses }) => {
  const [tab, setTab] = useState<Tab>('SETTINGS');
  const [status, setStatus] = useState<TelegramStatus | null>(null);
  const [logs, setLogs] = useState<TelegramBotLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [webAppUrl, setWebAppUrl] = useState('');
  const [menuLabel, setMenuLabel] = useState('📝 Apply / Register');
  const [newToken, setNewToken] = useState('');
  const [showNewToken, setShowNewToken] = useState(false);
  const [logFilter, setLogFilter] = useState<LogLevelFilter>('ALL');
  const [logSearch, setLogSearch] = useState('');
  const [test, setTest] = useState({ userId: '', message: '' });
  const [broadcast, setBroadcast] = useState({ campusId: 'ALL', studyLevel: 'ALL', message: '' });

  const isSuperAdmin = currentAdmin.role === 'SUPER_ADMIN';

  const loadDashboard = useCallback(async () => {
    setLoading(true); setError('');
    try {
      // This endpoint must never return telegramBotToken or another secret.
      const [nextStatus, nextLogs] = await Promise.all([
        safeFetchJson('/api/admin/telegram/status'),
        safeFetchJson('/api/admin/telegram/logs?limit=200'),
      ]);
      setStatus(nextStatus);
      setLogs(Array.isArray(nextLogs) ? nextLogs : []);
      setWebAppUrl(nextStatus.settings?.webAppUrl ?? '');
      setMenuLabel(nextStatus.settings?.menuLabel ?? '📝 Apply / Register');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load Telegram information.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { if (isSuperAdmin) void loadDashboard(); }, [isSuperAdmin, loadDashboard]);

  const runAction = async (message: string, action: () => Promise<void>) => {
    setError(''); setNotice(''); setActionLoading(true);
    try { await action(); setNotice(message); await loadDashboard(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'The request could not be completed.'); }
    finally { setActionLoading(false); }
  };

  const saveSettings = (event: React.FormEvent) => {
    event.preventDefault();
    void runAction('Telegram settings saved.', async () => {
      if (webAppUrl && !webAppUrl.startsWith('https://')) throw new Error('The WebApp URL must use HTTPS.');
      await safeFetchJson('/api/admin/telegram/settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        // Send a token only when it is deliberately changed; never prefill it from the API.
        body: JSON.stringify({ webAppUrl: webAppUrl.trim(), menuLabel: menuLabel.trim(), ...(newToken.trim() ? { botToken: newToken.trim() } : {}) }),
      });
      setNewToken('');
    });
  };

  const setWebhook = () => void runAction('Webhook connected.', async () => {
    await safeFetchJson('/api/admin/telegram/webhook', { method: 'PUT' });
  });

  const deleteWebhook = () => {
    if (!window.confirm('Disconnect the Telegram webhook? Incoming updates will stop.')) return;
    void runAction('Webhook disconnected.', async () => {
      await safeFetchJson('/api/admin/telegram/webhook', { method: 'DELETE' });
    });
  };

  const sendTest = (event: React.FormEvent) => {
    event.preventDefault();
    void runAction('Test message sent.', async () => {
      await safeFetchJson('/api/admin/telegram/test-message', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(test) });
    });
  };

  const sendBroadcast = (event: React.FormEvent) => {
    event.preventDefault();
    if (!window.confirm('Send this message to every matching registered student?')) return;
    void runAction('Broadcast queued successfully.', async () => {
      await safeFetchJson('/api/admin/telegram/broadcast', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(broadcast) });
    });
  };

  const filteredLogs = useMemo(() => {
    const query = logSearch.trim().toLowerCase();
    return logs.filter(log => (logFilter === 'ALL' || log.level === logFilter) && (!query || `${log.event} ${log.details} ${log.userId ?? ''}`.toLowerCase().includes(query)));
  }, [logs, logFilter, logSearch]);

  if (!isSuperAdmin) return <AccessDenied />;
  if (loading) return <div className="p-12 text-center text-slate-400"><Loader2 className="mx-auto h-7 w-7 animate-spin text-orange-500" /><p className="mt-2 text-sm">Loading Telegram dashboard…</p></div>;
  if (error && !status) return <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-300"><AlertCircle className="mx-auto h-6 w-6" /><p className="mt-2 text-sm">{error}</p><button onClick={() => void loadDashboard()} className="mt-4 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white">Try again</button></div>;

  const connected = Boolean(status?.webhook?.url);
  return <main className="space-y-6">
    <header className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3"><div className="rounded-2xl border border-sky-500/20 bg-sky-500/10 p-3 text-sky-400"><Bot /></div><div><h2 className="text-xl font-bold text-white">Telegram control centre</h2><p className="text-xs text-slate-400">Credentials, webhook, messages, and delivery logs.</p></div></div>
        <button onClick={() => void loadDashboard()} disabled={loading || actionLoading} className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200"><RefreshCw className="mr-1 inline h-3.5 w-3.5" />Refresh</button>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3"><Metric label="Bot" value={status?.configured ? `@${status.bot?.username ?? 'configured'}` : 'Not configured'} icon={<Bot />} /><Metric label="Webhook" value={connected ? 'Connected' : 'Disconnected'} icon={<Globe />} /><Metric label="Pending updates" value={String(status?.webhook?.pendingUpdateCount ?? 0)} icon={<Activity />} /></div>
      <nav className="mt-5 flex flex-wrap gap-2">{([['SETTINGS', Settings, 'Settings'], ['LOGS', Terminal, `Logs (${logs.length})`], ['MESSAGES', Send, 'Test & broadcast']] as const).map(([value, Icon, label]) => <button key={value} onClick={() => setTab(value)} className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === value ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}><Icon className="mr-1 inline h-4 w-4" />{label}</button>)}</nav>
    </header>
    {error && <Notice error text={error} />} {notice && <Notice text={notice} />}
    {tab === 'SETTINGS' && <div className="grid gap-6 lg:grid-cols-2"><form onSubmit={saveSettings} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"><h3 className="font-bold text-white">Bot configuration</h3><Field label="New bot token (leave blank to keep current token)" type={showNewToken ? 'text' : 'password'} value={newToken} onChange={setNewToken} action={<button type="button" onClick={() => setShowNewToken(!showNewToken)}>{showNewToken ? <EyeOff /> : <Eye />}</button>} /><Field label="WebApp URL" type="url" value={webAppUrl} onChange={setWebAppUrl} placeholder="https://college.example" /><Field label="Menu button label" value={menuLabel} onChange={setMenuLabel} /><Submit loading={actionLoading} label="Save settings" /></form><section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"><h3 className="font-bold text-white">Webhook</h3><p className="break-all text-xs text-slate-400">{status?.webhook?.url ?? 'No webhook configured.'}</p>{status?.webhook?.lastErrorMessage && <Notice error text={status.webhook.lastErrorMessage} />}<button onClick={setWebhook} disabled={actionLoading || !status?.configured} className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white disabled:opacity-50">{connected ? 'Reconnect webhook' : 'Connect webhook'}</button>{connected && <button onClick={deleteWebhook} disabled={actionLoading} className="w-full rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-xs font-bold text-red-400">Disconnect webhook</button>}</section></div>}
    {tab === 'LOGS' && <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6"><div className="mb-4 flex flex-wrap gap-3"><label className="relative"><Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" /><input value={logSearch} onChange={e => setLogSearch(e.target.value)} placeholder="Search logs" className="rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white" /></label><select value={logFilter} onChange={e => setLogFilter(e.target.value as LogLevelFilter)} className="rounded-xl border border-slate-800 bg-slate-950 p-2 text-xs text-white"><option>ALL</option><option>INFO</option><option>WARNING</option><option>ERROR</option></select></div><div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-950">{filteredLogs.length ? filteredLogs.map(log => <div key={log.id} className="flex justify-between gap-4 p-3 text-xs"><div><b className="text-white">{log.event}</b><p className="text-slate-400">{log.details}</p></div><time className="shrink-0 text-slate-500">{new Date(log.timestamp).toLocaleString()}</time></div>) : <p className="p-8 text-center text-xs text-slate-500">No matching logs.</p>}</div></section>}
    {tab === 'MESSAGES' && <div className="grid gap-6 lg:grid-cols-2"><form onSubmit={sendTest} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"><h3 className="font-bold text-white">Test message</h3><Field label="Telegram user ID" value={test.userId} onChange={userId => setTest({ ...test, userId })} required /><TextArea label="Message" value={test.message} onChange={message => setTest({ ...test, message })} required /><Submit loading={actionLoading} label="Send test" /></form><form onSubmit={sendBroadcast} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"><h3 className="font-bold text-white">Broadcast</h3><label className="block text-xs text-slate-400">Campus<select value={broadcast.campusId} onChange={e => setBroadcast({ ...broadcast, campusId: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-white"><option value="ALL">All campuses</option>{campuses.map(c => <option key={c.id} value={c.id}>{c.name || c.id}</option>)}</select></label><label className="block text-xs text-slate-400">Study level<select value={broadcast.studyLevel} onChange={e => setBroadcast({ ...broadcast, studyLevel: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-white"><option value="ALL">All levels</option><option value="DEGREE">Degree</option><option value="DIPLOMA">Diploma</option><option value="SHORT_TRAINING">Short training</option></select></label><TextArea label="Message" value={broadcast.message} onChange={message => setBroadcast({ ...broadcast, message })} required /><Submit loading={actionLoading} label="Send broadcast" /></form></div>}
  </main>;
};

const AccessDenied = () => <div className="max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-300"><AlertCircle className="mb-3 text-amber-400" /><h2 className="font-bold text-white">Telegram management is restricted</h2><p className="mt-2 text-sm">Only a Super Admin can manage bot credentials, webhooks, logs, and broadcasts.</p></div>;
const Metric = ({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) => <div className="rounded-xl border border-slate-800 bg-slate-950 p-4"><div className="flex justify-between text-xs text-slate-400"><span>{label}</span>{icon}</div><p className="mt-1 truncate text-sm font-bold text-white">{value}</p></div>;
const Notice = ({ text, error = false }: { text: string; error?: boolean }) => <div className={`flex gap-2 rounded-xl border p-3 text-xs ${error ? 'border-red-500/30 bg-red-500/10 text-red-400' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'}`}>{error ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}{text}</div>;
const Field = ({ label, value, onChange, type = 'text', placeholder, required, action }: { label: string; value: string; onChange: (value: string) => void; type?: string; placeholder?: string; required?: boolean; action?: React.ReactNode }) => <label className="block text-xs text-slate-400">{label}<span className="relative mt-1 block"><input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required={required} className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 pr-10 text-white" />{action && <span className="absolute right-2 top-2 text-slate-400">{action}</span>}</span></label>;
const TextArea = ({ label, value, onChange, required }: { label: string; value: string; onChange: (value: string) => void; required?: boolean }) => <label className="block text-xs text-slate-400">{label}<textarea value={value} onChange={e => onChange(e.target.value)} required={required} rows={4} className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-white" /></label>;
const Submit = ({ loading, label }: { loading: boolean; label: string }) => <button disabled={loading} className="w-full rounded-xl bg-sky-500 py-2.5 text-xs font-extrabold text-slate-950 disabled:opacity-50">{loading ? 'Working…' : label}</button>;
