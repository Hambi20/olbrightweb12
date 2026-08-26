import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Key, Lock, Trash2, UserPlus, Users, X, Loader2 } from 'lucide-react';
import type { AdminRole, AdminUser } from '../types';
import { visibleAreas } from './access-control';
import { safeFetchJson } from '../lib/api';

interface Props {
  /** Must come from the authenticated server session, never from editable browser storage. */
  currentAdmin: Pick<AdminUser, 'id' | 'role' | 'campusId'>;
}

const roleLabel: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  REGISTRATION_ADMIN: 'Registration Admin',
  FINANCE_ADMIN: 'Finance Admin',
  CAMPUS_ADMIN: 'Campus Admin',
  CONTENT_MANAGER: 'Content Manager',
  REGISTRAR_ADMIN: 'Registrar Admin',
  INSTRUCTOR: 'Faculty Instructor',
};

export const AdminUsersManager: React.FC<Props> = ({ currentAdmin }) => {
  const isSuperAdmin = currentAdmin.role === 'SUPER_ADMIN';
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(isSuperAdmin);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [targetAdminId, setTargetAdminId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ username: '', fullName: '', role: 'CAMPUS_ADMIN' as AdminRole, campusId: '', email: '', telegramUserId: '', password: '' });
  const [passwords, setPasswords] = useState({ current: '', next: '' });

  const fetchUsers = async () => {
    if (!isSuperAdmin) return;
    setLoading(true);
    setError('');
    try {
      setUsers(await safeFetchJson('/api/admin/users'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load administrators.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchUsers(); }, [isSuperAdmin]);

  const createAdmin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    // Every non-super role must be tied to one campus.
    if (form.role !== 'SUPER_ADMIN' && !form.campusId.trim()) {
      setError('Select a campus for this administrator.');
      return;
    }
    try {
      await safeFetchJson('/api/admin/users', {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, campusId: form.role === 'SUPER_ADMIN' ? undefined : form.campusId.trim(), telegramUserId: form.telegramUserId || undefined }),
      });
      setSuccess('Administrator created successfully.');
      setShowAddModal(false);
      setForm({ username: '', fullName: '', role: 'CAMPUS_ADMIN', campusId: '', email: '', telegramUserId: '', password: '' });
      await fetchUsers();
    } catch (err: any) { setError(err.message || 'Unable to create administrator.'); }
  };

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const url = targetAdminId ? `/api/admin/users/${targetAdminId}` : '/api/admin/change-password';
    const body = targetAdminId ? { password: passwords.next } : { currentPassword: passwords.current, newPassword: passwords.next };
    try {
      await safeFetchJson(url, { method: targetAdminId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      setSuccess('Password updated successfully.');
      setPasswords({ current: '', next: '' }); setTargetAdminId(null); setShowPasswordModal(false);
    } catch (err: any) { setError(err.message || 'Unable to update password.'); }
  };

  if (!isSuperAdmin) {
    return (
      <section className="max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-300">
        <Lock className="mb-3 h-6 w-6 text-amber-400" />
        <h2 className="text-lg font-bold text-white">Administrator management is restricted</h2>
        <p className="mt-2 text-sm">Your role gives access to: {visibleAreas(currentAdmin.role).join(', ')}. Only a Super Admin can create, delete, or reset other administrator accounts.</p>
        <button onClick={() => { setTargetAdminId(null); setShowPasswordModal(true); }} className="mt-4 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-amber-400">Change my password</button>
        {error && <div className="mt-4"><Notice type="error" text={error} /></div>}
        {success && <div className="mt-4"><Notice type="success" text={success} /></div>}
        {showPasswordModal && <Modal title="Change my password" onClose={() => setShowPasswordModal(false)}><form onSubmit={changePassword} className="space-y-3"><Field label="Current password" type="password" value={passwords.current} onChange={current => setPasswords({ ...passwords, current })} required /><Field label="New password" type="password" value={passwords.next} onChange={next => setPasswords({ ...passwords, next })} required /><button className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-slate-950">Update password</button></form></Modal>}
      </section>
    );
  }

  if (loading) return <div className="p-12 text-center text-slate-400"><Loader2 className="mx-auto h-7 w-7 animate-spin text-orange-500" /><p className="mt-2 text-sm">Loading administrators…</p></div>;
  if (error && !users.length) return <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-300"><AlertCircle className="mx-auto h-6 w-6" /><p className="mt-2 text-sm">{error}</p><button onClick={fetchUsers} className="mt-4 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white">Try again</button></div>;

  return <div className="max-w-6xl space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
      <div><h2 className="flex items-center gap-2 text-xl font-bold text-white"><Users className="h-5 w-5 text-orange-500" />Administrators</h2><p className="mt-1 text-xs text-slate-400">Assign every non-super administrator to one campus.</p></div>
      <div className="flex gap-3"><button onClick={() => { setTargetAdminId(null); setShowPasswordModal(true); }} className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200"><Key className="mr-1 inline h-4 w-4 text-amber-400" />My password</button><button onClick={() => setShowAddModal(true)} className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-extrabold text-slate-950"><UserPlus className="mr-1 inline h-4 w-4" />Add administrator</button></div>
    </header>
    {error && <Notice type="error" text={error} />} {success && <Notice type="success" text={success} />}
    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900"><table className="w-full text-left text-xs"><thead className="bg-slate-950 text-slate-400"><tr><th className="p-4">Administrator</th><th className="p-4">Role</th><th className="p-4">Campus scope</th><th className="p-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-800 text-slate-300">{users.length > 0 ? users.map((admin) => <tr key={admin.id}><td className="p-4"><strong className="text-white">{admin.fullName}</strong><div className="text-slate-400">@{admin.username}</div></td><td className="p-4">{roleLabel[admin.role]}</td><td className="p-4">{admin.role === 'SUPER_ADMIN' ? 'All campuses' : admin.campusId}</td><td className="p-4 text-right"><button onClick={() => { setTargetAdminId(admin.id); setShowPasswordModal(true); }} className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-amber-400">Reset password</button>{users.length > 1 && <button onClick={async () => { if (!confirm(`Delete ${admin.username}?`)) return; try { await safeFetchJson(`/api/admin/users/${admin.id}`, { method: 'DELETE' }); void fetchUsers(); } catch (err: any) { setError(err.message || 'Unable to delete administrator.'); } }} className="ml-2 rounded-lg bg-red-500/10 px-2.5 py-1.5 text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>}</td></tr>) : <tr><td colSpan={4} className="p-8 text-center text-slate-500">No administrators found.</td></tr>}</tbody></table></div>
    {showAddModal && <Modal title="Create administrator" onClose={() => setShowAddModal(false)}><form onSubmit={createAdmin} className="space-y-3"><Field label="Username" value={form.username} onChange={username => setForm({ ...form, username })} required /><Field label="Full name" value={form.fullName} onChange={fullName => setForm({ ...form, fullName })} required /><label className="block text-xs text-slate-400">Role<select value={form.role} onChange={event => setForm({ ...form, role: event.target.value as AdminRole })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white">{Object.entries(roleLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>{form.role !== 'SUPER_ADMIN' && <Field label="Campus ID" value={form.campusId} onChange={campusId => setForm({ ...form, campusId })} required />}<Field label="Email" type="email" value={form.email} onChange={email => setForm({ ...form, email })} required /><Field label="Telegram user ID" value={form.telegramUserId} onChange={telegramUserId => setForm({ ...form, telegramUserId })} /><Field label="Temporary password" type="password" value={form.password} onChange={password => setForm({ ...form, password })} required /><button className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-slate-950">Create account</button></form></Modal>}
    {showPasswordModal && <Modal title={targetAdminId ? 'Reset administrator password' : 'Change my password'} onClose={() => setShowPasswordModal(false)}><form onSubmit={changePassword} className="space-y-3">{!targetAdminId && <Field label="Current password" type="password" value={passwords.current} onChange={current => setPasswords({ ...passwords, current })} required />}<Field label="New password" type="password" value={passwords.next} onChange={next => setPasswords({ ...passwords, next })} required /><button className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-slate-950">Update password</button></form></Modal>}
  </div>;
};

const Notice = ({ type, text }: { type: 'error' | 'success'; text: string }) => <div className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${type === 'error' ? 'border-red-500/50 bg-red-500/10 text-red-400' : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'}`}>{type === 'error' ? <AlertCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}{text}</div>;
const Field = ({ label, value, onChange, type = 'text', required = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean }) => <label className="block text-xs text-slate-400">{label}<input type={type} value={value} onChange={event => onChange(event.target.value)} required={required} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white" /></label>;
const Modal = ({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) => <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"><div className="w-full max-w-lg space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6"><div className="flex items-center justify-between border-b border-slate-800 pb-3"><h3 className="text-lg font-bold text-white">{title}</h3><button onClick={onClose} className="text-slate-400"><X className="h-5 w-5" /></button></div>{children}</div></div>;
