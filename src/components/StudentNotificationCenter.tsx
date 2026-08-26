import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Megaphone,
  CheckCheck,
  RefreshCw,
  Info,
  Layers,
  Sparkles
} from 'lucide-react';
import { InstitutionalNotification } from '../types';

interface StudentNotificationCenterProps {
  studentId: string;
  phone: string;
  studentName: string;
}

interface StudentNotificationItem extends InstitutionalNotification {
  readStatus: 'UNREAD' | 'READ';
  readAt?: string;
}

export const StudentNotificationCenter: React.FC<StudentNotificationCenterProps> = ({
  studentId,
  phone,
  studentName
}) => {
  const [notifications, setNotifications] = useState<StudentNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'UNREAD'>('ALL');

  const fetchStudentNotifications = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/student/notifications?studentId=${encodeURIComponent(studentId)}&phone=${encodeURIComponent(phone)}`);
      const data = await res.json();
      if (res.ok) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
        setError(null);
      } else {
        setError(data.error || 'Failed to fetch student notifications');
      }
    } catch (err) {
      setError('Network connection error fetching notifications.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStudentNotifications();
  }, [studentId, phone]);

  const handleMarkAsRead = async (notifId: string) => {
    try {
      const res = await fetch(`/api/student/notifications/${notifId}/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, phone })
      });
      if (res.ok) {
        setNotifications(prev =>
          prev.map(n => (n.id === notifId ? { ...n, readStatus: 'READ', readAt: new Date().toISOString() } : n))
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      // Ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch('/api/student/notifications/read-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, phone })
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, readStatus: 'READ', readAt: new Date().toISOString() })));
        setUnreadCount(0);
      }
    } catch (err) {
      // Ignore
    }
  };

  const filtered = notifications.filter(n => (filterMode === 'UNREAD' ? n.readStatus === 'UNREAD' : true));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Bell className="w-4 h-4 text-[#C59B27]" />
            <span>Official Student Announcements & Notifications</span>
            {unreadCount > 0 && (
              <span className="bg-[#C59B27] text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                {unreadCount} UNREAD
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Official college announcements, academic updates, fee notices, and timetable schedules for {studentName}.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition flex items-center space-x-1"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Mark All Read</span>
            </button>
          )}

          <button
            onClick={fetchStudentNotifications}
            disabled={refreshing}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition disabled:opacity-50"
            title="Refresh notifications"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#C59B27]' : ''}`} />
          </button>
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setFilterMode('ALL')}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
            filterMode === 'ALL'
              ? 'bg-[#C59B27]/20 text-[#C59B27] border border-[#C59B27]/30'
              : 'bg-slate-950 text-slate-400 hover:text-white'
          }`}
        >
          All Notifications ({notifications.length})
        </button>

        <button
          onClick={() => setFilterMode('UNREAD')}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
            filterMode === 'UNREAD'
              ? 'bg-[#C59B27]/20 text-[#C59B27] border border-[#C59B27]/30'
              : 'bg-slate-950 text-slate-400 hover:text-white'
          }`}
        >
          Unread Only ({unreadCount})
        </button>
      </div>

      {/* NOTIFICATIONS LIST */}
      {loading ? (
        <div className="p-8 text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#C59B27] border-t-transparent mx-auto" />
          <p className="text-xs text-slate-400">Fetching official notifications...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center border border-dashed border-slate-800 rounded-2xl space-y-2">
          <Bell className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm font-bold text-slate-300">No Notifications</p>
          <p className="text-xs text-slate-500">
            {filterMode === 'UNREAD' ? 'You have read all notifications!' : 'No institutional notifications issued yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(notif => (
            <div
              key={notif.id}
              className={`p-4 rounded-xl border transition space-y-2 ${
                notif.readStatus === 'UNREAD'
                  ? 'bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-[#C59B27]/40 shadow-md'
                  : 'bg-slate-950/80 border-slate-800/80 opacity-90'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  {notif.readStatus === 'UNREAD' && (
                    <span className="w-2 h-2 rounded-full bg-[#C59B27] animate-ping shrink-0" />
                  )}

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      notif.priority === 'URGENT'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        : notif.priority === 'HIGH'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                    }`}
                  >
                    {notif.priority}
                  </span>

                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                    {notif.type}
                  </span>

                  <h4 className="text-sm font-bold text-white">{notif.title}</h4>
                </div>

                {notif.readStatus === 'UNREAD' && (
                  <button
                    onClick={() => handleMarkAsRead(notif.id)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold rounded-lg transition shrink-0"
                  >
                    Mark as Read
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed font-normal whitespace-pre-line pt-1">
                {notif.message}
              </p>

              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
                <span>Issued by: <strong className="text-slate-400">{notif.createdByName || 'OL-BRIGHT Administration'}</strong></span>
                <span>{new Date(notif.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
