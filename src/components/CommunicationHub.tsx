import React, { useState, useEffect } from 'react';
import {
  Send,
  Bell,
  Megaphone,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Users,
  Search,
  Filter,
  Calendar,
  Layers,
  Building2,
  BookOpen,
  UserCheck,
  Smartphone,
  Mail,
  MessageSquare,
  ShieldAlert,
  Trash2,
  RefreshCw,
  Eye,
  Plus,
  Sparkles,
  Info
} from 'lucide-react';
import { InstitutionalNotification, NotificationChannel, NotificationPriority, NotificationType, NotificationAudienceType, AdminRole } from '../types';

interface CommunicationHubProps {
  adminSession: {
    token: string;
    username: string;
    fullName: string;
    role: AdminRole;
    campusId?: string;
  };
  campuses: { id: string; name: { en: string } | string }[];
  programs?: { id: string; name: { en: string } | string }[];
}

export const CommunicationHub: React.FC<CommunicationHubProps> = ({
  adminSession,
  campuses,
  programs
}) => {
  const [notifications, setNotifications] = useState<InstitutionalNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCampus, setSelectedCampus] = useState<string>(adminSession.role === 'CAMPUS_ADMIN' ? (adminSession.campusId || 'dire_dawa') : 'ALL');
  const [selectedAudience, setSelectedAudience] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Modal State
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [selectedNotifDetails, setSelectedNotifDetails] = useState<InstitutionalNotification | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<NotificationType>('GENERAL_ANNOUNCEMENT');
  const [priority, setPriority] = useState<NotificationPriority>('NORMAL');
  const [audienceType, setAudienceType] = useState<NotificationAudienceType>('ALL_STUDENTS');
  const [formCampusId, setFormCampusId] = useState<string>(adminSession.role === 'CAMPUS_ADMIN' ? (adminSession.campusId || 'dire_dawa') : 'ALL');
  const [formProgramId, setFormProgramId] = useState<string>('');
  const [formSectionId, setFormSectionId] = useState<string>('');
  const [formStudentId, setFormStudentId] = useState<string>('');
  const [formInstructorId, setFormInstructorId] = useState<string>('');
  const [formTargetRole, setFormTargetRole] = useState<string>('STUDENT');
  const [selectedChannels, setSelectedChannels] = useState<NotificationChannel[]>(['IN_APP', 'TELEGRAM']);
  const [action, setAction] = useState<'SEND_NOW' | 'SCHEDULE' | 'SAVE_DRAFT'>('SEND_NOW');
  const [scheduledAt, setScheduledAt] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live Recipient Preview State
  const [recipientPreview, setRecipientPreview] = useState<{
    totalRecipients: number;
    breakdown: { students: number; instructors: number; admins: number; telegramLinked: number };
  } | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Fetch Notifications List
  const fetchNotifications = async () => {
    setRefreshing(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchTerm) queryParams.append('search', searchTerm);
      if (selectedCampus !== 'ALL') queryParams.append('campusId', selectedCampus);
      if (selectedAudience !== 'ALL') queryParams.append('audienceType', selectedAudience);
      if (selectedType !== 'ALL') queryParams.append('type', selectedType);
      if (selectedPriority !== 'ALL') queryParams.append('priority', selectedPriority);
      if (selectedStatus !== 'ALL') queryParams.append('status', selectedStatus);

      const res = await fetch(`/api/admin/notifications?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${adminSession.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setNotifications(data.notifications || []);
        setError(null);
      } else {
        setError(data.error || 'Failed to load notifications');
      }
    } catch (err: any) {
      setError('Network error loading notifications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [searchTerm, selectedCampus, selectedAudience, selectedType, selectedPriority, selectedStatus]);

  // Live Recipient Preview Query
  useEffect(() => {
    if (!showComposeModal) return;

    const fetchPreview = async () => {
      setLoadingPreview(true);
      try {
        const queryParams = new URLSearchParams({
          audienceType,
          campusId: formCampusId,
          programId: formProgramId,
          sectionId: formSectionId,
          studentId: formStudentId,
          instructorId: formInstructorId,
          targetRole: formTargetRole
        });

        const res = await fetch(`/api/admin/notifications/preview-recipients?${queryParams.toString()}`, {
          headers: { Authorization: `Bearer ${adminSession.token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setRecipientPreview({
            totalRecipients: data.totalRecipients || 0,
            breakdown: data.breakdown || { students: 0, instructors: 0, admins: 0, telegramLinked: 0 }
          });
        }
      } catch (err) {
        // Ignore preview errors
      } finally {
        setLoadingPreview(false);
      }
    };

    const timer = setTimeout(fetchPreview, 300);
    return () => clearTimeout(timer);
  }, [showComposeModal, audienceType, formCampusId, formProgramId, formSectionId, formStudentId, formInstructorId, formTargetRole]);

  // Handle Channel Checkbox Toggle
  const toggleChannel = (channel: NotificationChannel) => {
    if (selectedChannels.includes(channel)) {
      if (selectedChannels.length === 1) return; // Must have at least 1 channel
      setSelectedChannels(selectedChannels.filter(c => c !== channel));
    } else {
      setSelectedChannels([...selectedChannels, channel]);
    }
  };

  // Submit Notification Form
  const handleSubmitNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError('Title and message content are required.');
      return;
    }

    if (action === 'SCHEDULE' && !scheduledAt) {
      setError('Please select a valid scheduled date and time.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSession.token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          type,
          priority,
          audienceType,
          campusId: formCampusId,
          programId: formProgramId,
          sectionId: formSectionId,
          studentId: formStudentId,
          instructorId: formInstructorId,
          targetRole: formTargetRole,
          channels: selectedChannels,
          scheduledAt: action === 'SCHEDULE' ? new Date(scheduledAt).toISOString() : undefined,
          action
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(
          action === 'SEND_NOW'
            ? 'Institutional broadcast dispatched successfully!'
            : action === 'SCHEDULE'
            ? 'Notification scheduled for future dispatch!'
            : 'Notification saved as draft.'
        );
        setShowComposeModal(false);
        // Reset Form
        setTitle('');
        setMessage('');
        setType('GENERAL_ANNOUNCEMENT');
        setPriority('NORMAL');
        setAudienceType('ALL_STUDENTS');
        fetchNotifications();
      } else {
        setError(data.error || 'Failed to dispatch notification.');
      }
    } catch (err: any) {
      setError('Network error sending notification.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Send Now for Draft / Scheduled
  const handleSendImmediately = async (notifId: string) => {
    try {
      const res = await fetch(`/api/admin/notifications/${notifId}/send`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSession.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg('Notification dispatched immediately!');
        fetchNotifications();
      } else {
        setError(data.error || 'Failed to send notification.');
      }
    } catch (err) {
      setError('Error dispatching notification.');
    }
  };

  // Cancel Scheduled
  const handleCancelSchedule = async (notifId: string) => {
    try {
      const res = await fetch(`/api/admin/notifications/${notifId}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSession.token}` }
      });
      if (res.ok) {
        setSuccessMsg('Scheduled notification cancelled.');
        fetchNotifications();
      }
    } catch (err) {
      setError('Error cancelling scheduled notification.');
    }
  };

  // Delete Draft
  const handleDeleteNotif = async (notifId: string) => {
    if (!window.confirm('Are you sure you want to delete this notification record?')) return;
    try {
      const res = await fetch(`/api/admin/notifications/${notifId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminSession.token}` }
      });
      if (res.ok) {
        setSuccessMsg('Notification deleted.');
        fetchNotifications();
      }
    } catch (err) {
      setError('Error deleting notification.');
    }
  };

  // Stats
  const totalSent = notifications.filter(n => n.status === 'SENT' || n.status === 'PARTIALLY_SENT').length;
  const totalRecipientsDispatched = notifications.reduce((sum, n) => sum + (n.sentCount || 0), 0);
  const totalScheduled = notifications.filter(n => n.status === 'SCHEDULED').length;
  const totalDrafts = notifications.filter(n => n.status === 'DRAFT').length;

  return (
    <div className="space-y-6">
      
      {/* HEADER BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-[#C59B27]/10 text-[#C59B27] border border-[#C59B27]/30 rounded-xl">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-tight flex items-center space-x-2">
                <span>Institutional Communication Center</span>
                <span className="text-[10px] bg-[#C59B27]/20 text-[#C59B27] border border-[#C59B27]/30 px-2 py-0.5 rounded font-mono">
                  Phase 4C
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-channel broadcast engine for student alerts, academic notices, timetable changes, and system announcements.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchNotifications}
            disabled={refreshing}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition flex items-center space-x-2 text-xs font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#C59B27]' : ''}`} />
            <span>Sync</span>
          </button>

          <button
            onClick={() => {
              setShowComposeModal(true);
              setError(null);
              setSuccessMsg(null);
            }}
            className="px-4 py-2.5 bg-[#C59B27] hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Institutional Broadcast</span>
          </button>
        </div>
      </div>

      {/* FEEDBACK MESSAGES */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 text-xs text-rose-300 font-semibold flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 text-xs text-emerald-300 font-semibold flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
            <span>Total Broadcasts</span>
            <Bell className="w-4 h-4 text-[#C59B27]" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{notifications.length}</p>
          <p className="text-[10px] text-slate-500">{totalSent} dispatched successfully</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
            <span>Recipients Dispatched</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400 font-mono">{totalRecipientsDispatched}</p>
          <p className="text-[10px] text-slate-500">Across active campuses & channels</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
            <span>Scheduled Dispatches</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400 font-mono">{totalScheduled}</p>
          <p className="text-[10px] text-slate-500">Auto-evaluating on server queue</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
            <span>Draft Notifications</span>
            <Layers className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-black text-sky-400 font-mono">{totalDrafts}</p>
          <p className="text-[10px] text-slate-500">Ready for registrar review & release</p>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
          
          {/* SEARCH */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search title, message, author..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white placeholder-slate-500 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
            />
          </div>

          {/* CAMPUS */}
          <div>
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              disabled={adminSession.role === 'CAMPUS_ADMIN'}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27] disabled:opacity-50"
            >
              <option value="ALL">All Campuses</option>
              {campuses.map(c => (
                <option key={c.id} value={c.id}>{typeof c.name === 'string' ? c.name : c.name.en}</option>
              ))}
            </select>
          </div>

          {/* AUDIENCE */}
          <div>
            <select
              value={selectedAudience}
              onChange={(e) => setSelectedAudience(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
            >
              <option value="ALL">All Audiences</option>
              <option value="ALL_STUDENTS">Students Only</option>
              <option value="ALL_INSTRUCTORS">Instructors Only</option>
              <option value="CAMPUS">Campus Wide</option>
              <option value="PROGRAM">Program Specific</option>
              <option value="SECTION">Section Specific</option>
              <option value="INDIVIDUAL_STUDENT">Individual Student</option>
              <option value="INDIVIDUAL_INSTRUCTOR">Individual Instructor</option>
            </select>
          </div>

          {/* PRIORITY */}
          <div>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
            >
              <option value="ALL">All Priorities</option>
              <option value="URGENT">🚨 URGENT</option>
              <option value="HIGH">⚠️ HIGH</option>
              <option value="NORMAL">ℹ️ NORMAL</option>
              <option value="LOW">🔹 LOW</option>
            </select>
          </div>

          {/* STATUS */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
            >
              <option value="ALL">All Statuses</option>
              <option value="SENT">Sent</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="DRAFT">Draft</option>
              <option value="PARTIALLY_SENT">Partially Sent</option>
              <option value="PROVIDER_NOT_CONFIGURED">Provider Not Configured</option>
            </select>
          </div>

        </div>
      </div>

      {/* NOTIFICATIONS TABLE / LIST */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-slate-800 pb-3">
          <span className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-[#C59B27]" />
            <span>Broadcast History & Delivery Log</span>
          </span>
          <span className="text-xs text-slate-400 font-normal">
            Showing {notifications.length} records
          </span>
        </h3>

        {loading ? (
          <div className="p-8 text-center space-y-2">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#C59B27] border-t-transparent mx-auto" />
            <p className="text-xs text-slate-400">Loading institutional notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-slate-800 rounded-2xl space-y-2">
            <Bell className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-300">No Notifications Found</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No broadcast records match the selected filters. Click 'New Institutional Broadcast' to create one.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      {/* Priority Badge */}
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

                      {/* Type Badge */}
                      <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                        {notif.type}
                      </span>

                      {/* Audience Badge */}
                      <span className="text-[10px] bg-[#C59B27]/10 text-[#C59B27] border border-[#C59B27]/30 px-2 py-0.5 rounded font-semibold">
                        🎯 {notif.audienceType}
                      </span>

                      {/* Title */}
                      <h4 className="text-sm font-bold text-white">{notif.title}</h4>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {/* Status Badge */}
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full border flex items-center space-x-1 ${
                        notif.status === 'SENT'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : notif.status === 'SCHEDULED'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          : notif.status === 'DRAFT'
                          ? 'bg-sky-500/10 text-sky-300 border-sky-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {notif.status === 'SENT' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      <span>{notif.status}</span>
                    </span>

                    {/* Actions */}
                    {notif.status === 'DRAFT' && (
                      <button
                        onClick={() => handleSendImmediately(notif.id)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition"
                      >
                        Send Now
                      </button>
                    )}

                    {notif.status === 'SCHEDULED' && (
                      <button
                        onClick={() => handleCancelSchedule(notif.id)}
                        className="px-2.5 py-1 bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 font-bold text-xs rounded-lg border border-amber-500/40 transition"
                      >
                        Cancel
                      </button>
                    )}

                    <button
                      onClick={() => handleDeleteNotif(notif.id)}
                      className="p-1.5 bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 rounded-lg transition"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Message Body */}
                <p className="text-xs text-slate-300 leading-relaxed font-normal bg-slate-900/60 p-3 rounded-lg border border-slate-800/60 whitespace-pre-line">
                  {notif.message}
                </p>

                {/* Footer Info & Channels Breakdown */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-2">
                  <div className="flex items-center space-x-3">
                    <span>By: <strong className="text-slate-300">{notif.createdByName || notif.createdBy}</strong></span>
                    <span>•</span>
                    <span>Recipients: <strong className="text-white font-mono">{notif.targetCount}</strong></span>
                    <span>•</span>
                    <span>Date: {new Date(notif.createdAt).toLocaleString()}</span>
                  </div>

                  {/* Channels Badges */}
                  <div className="flex items-center space-x-1.5">
                    {(notif.channels || []).map(ch => (
                      <span
                        key={ch}
                        className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-mono"
                      >
                        {ch === 'IN_APP' && '📱 IN_APP'}
                        {ch === 'TELEGRAM' && '✈️ TELEGRAM'}
                        {ch === 'EMAIL' && '✉️ EMAIL'}
                        {ch === 'SMS' && '💬 SMS'}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Channel Delivery Detail Box (If available) */}
                {notif.deliveryDetails && notif.deliveryDetails.length > 0 && (
                  <div className="bg-slate-900 border border-slate-800/80 rounded-lg p-2.5 space-y-1.5 text-[11px]">
                    <span className="font-bold text-slate-400 block text-[10px] uppercase tracking-wider">Channel Delivery Report:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {notif.deliveryDetails.map((detail, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800/60">
                          <span className="font-mono font-bold text-slate-300">{detail.channel}</span>
                          <span className={`text-[10px] font-semibold ${
                            detail.status === 'SENT'
                              ? 'text-emerald-400'
                              : detail.status === 'PROVIDER_NOT_CONFIGURED'
                              ? 'text-amber-400'
                              : 'text-rose-400'
                          }`}>
                            {detail.detail || detail.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            ))}
          </div>
        )}
      </div>

      {/* COMPOSE INSTITUTIONAL BROADCAST MODAL */}
      {showComposeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-6 max-w-2xl w-full space-y-5 shadow-2xl relative my-8">
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Megaphone className="w-5 h-5 text-[#C59B27]" />
                <h3 className="text-base font-black tracking-tight">Draft Institutional Broadcast</h3>
              </div>
              <button
                onClick={() => setShowComposeModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitNotification} className="space-y-4">
              
              {/* Title & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 block">Notification Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. End of Semester Exam Schedule / Fee Reminder"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 block">Category / Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as NotificationType)}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
                  >
                    <option value="GENERAL_ANNOUNCEMENT">General Announcement</option>
                    <option value="CLASS_SCHEDULE">Class Schedule</option>
                    <option value="TIMETABLE_CHANGE">Timetable Change</option>
                    <option value="PAYMENT_REMINDER">Payment Reminder</option>
                    <option value="REGISTRAR_NOTICE">Registrar Notice</option>
                    <option value="ATTENDANCE_WARNING">Attendance Warning</option>
                    <option value="GRADE_PUBLISHED">Grade Published</option>
                    <option value="EXAM_ANNOUNCEMENT">Exam Announcement</option>
                    <option value="SYSTEM_NOTICE">System Notice</option>
                  </select>
                </div>
              </div>

              {/* Priority & Audience */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 block">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as NotificationPriority)}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
                  >
                    <option value="NORMAL">ℹ️ Normal</option>
                    <option value="HIGH">⚠️ High</option>
                    <option value="URGENT">🚨 Urgent</option>
                    <option value="LOW">🔹 Low</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 block">Target Audience Scope *</label>
                  <select
                    value={audienceType}
                    onChange={(e) => setAudienceType(e.target.value as NotificationAudienceType)}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
                  >
                    <option value="ALL_STUDENTS">All Registered Students</option>
                    <option value="ALL_INSTRUCTORS">All Active Instructors</option>
                    <option value="CAMPUS">Specific Campus (Students + Instructors)</option>
                    <option value="PROGRAM">Specific Academic Program</option>
                    <option value="SECTION">Specific Class Section</option>
                    <option value="INDIVIDUAL_STUDENT">Individual Student</option>
                    <option value="INDIVIDUAL_INSTRUCTOR">Individual Instructor</option>
                    <option value="ADMIN_USERS">Administrative Staff Users</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Target Selectors */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-3">
                <span className="text-[11px] font-bold text-amber-400 block flex items-center space-x-1">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Audience Targeting Parameters</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Campus Selection */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block">Campus</label>
                    <select
                      value={formCampusId}
                      onChange={(e) => setFormCampusId(e.target.value)}
                      disabled={adminSession.role === 'CAMPUS_ADMIN'}
                      className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#C59B27] disabled:opacity-50"
                    >
                      <option value="ALL">All Campuses</option>
                      {campuses.map(c => (
                        <option key={c.id} value={c.id}>{typeof c.name === 'string' ? c.name : c.name.en}</option>
                      ))}
                    </select>
                  </div>

                  {/* Program Selection */}
                  {audienceType === 'PROGRAM' && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">Program</label>
                      <select
                        value={formProgramId}
                        onChange={(e) => setFormProgramId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#C59B27]"
                      >
                        <option value="">Select Program...</option>
                        {(programs || []).map(p => (
                          <option key={p.id} value={p.id}>{typeof p.name === 'string' ? p.name : p.name.en}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Individual Student Selection */}
                  {audienceType === 'INDIVIDUAL_STUDENT' && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">Student ID / Application Number</label>
                      <input
                        type="text"
                        placeholder="e.g. OLB-2026-001 or ID number"
                        value={formStudentId}
                        onChange={(e) => setFormStudentId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#C59B27] font-mono"
                      />
                    </div>
                  )}

                  {/* Individual Instructor Selection */}
                  {audienceType === 'INDIVIDUAL_INSTRUCTOR' && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block">Instructor ID / Staff ID</label>
                      <input
                        type="text"
                        placeholder="e.g. INST-DD-001"
                        value={formInstructorId}
                        onChange={(e) => setFormInstructorId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#C59B27] font-mono"
                      />
                    </div>
                  )}
                </div>

                {/* Live Recipient Preview Box */}
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-[#C59B27]" />
                    <span className="text-slate-300 font-semibold">Calculated Recipient Audience:</span>
                  </div>
                  <div>
                    {loadingPreview ? (
                      <span className="text-slate-500 animate-pulse">Calculating...</span>
                    ) : recipientPreview ? (
                      <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                        {recipientPreview.totalRecipients} Recipients ({recipientPreview.breakdown.telegramLinked} Telegram linked)
                      </span>
                    ) : (
                      <span className="text-slate-500">0</span>
                    )}
                  </div>
                </div>

              </div>

              {/* Message Content */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 block">Notification Content / Message *</label>
                <textarea
                  rows={4}
                  placeholder="Enter detailed notification body text..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white placeholder-slate-500 rounded-xl p-3 text-xs focus:outline-none focus:border-[#C59B27] font-normal leading-relaxed"
                  required
                />
              </div>

              {/* Channels Checkboxes */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 block">Target Delivery Channels</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleChannel('IN_APP')}
                    className={`p-2 rounded-xl text-xs font-bold border transition flex items-center space-x-1.5 justify-center ${
                      selectedChannels.includes('IN_APP')
                        ? 'bg-[#C59B27]/20 border-[#C59B27] text-[#C59B27]'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span>📱 Student/Instructor Portal</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleChannel('TELEGRAM')}
                    className={`p-2 rounded-xl text-xs font-bold border transition flex items-center space-x-1.5 justify-center ${
                      selectedChannels.includes('TELEGRAM')
                        ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span>✈️ Telegram Bot</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleChannel('EMAIL')}
                    className={`p-2 rounded-xl text-xs font-bold border transition flex items-center space-x-1.5 justify-center ${
                      selectedChannels.includes('EMAIL')
                        ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span>✉️ Email Notice</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleChannel('SMS')}
                    className={`p-2 rounded-xl text-xs font-bold border transition flex items-center space-x-1.5 justify-center ${
                      selectedChannels.includes('SMS')
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span>💬 Mobile SMS</span>
                  </button>
                </div>
              </div>

              {/* Action Mode & Schedule Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-800 pt-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 block">Dispatch Action</label>
                  <select
                    value={action}
                    onChange={(e) => setAction(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
                  >
                    <option value="SEND_NOW">🚀 Dispatch Immediately</option>
                    <option value="SCHEDULE">⏰ Schedule for Later Date/Time</option>
                    <option value="SAVE_DRAFT">💾 Save as Draft</option>
                  </select>
                </div>

                {action === 'SCHEDULE' && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 block">Schedule Date & Time *</label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
                      required
                    />
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowComposeModal(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-[#C59B27] hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-950 border-t-transparent" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>{action === 'SEND_NOW' ? 'Send Broadcast Now' : action === 'SCHEDULE' ? 'Confirm Schedule' : 'Save Draft'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
