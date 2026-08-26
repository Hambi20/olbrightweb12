import React, { useState, useEffect } from 'react';
import { CollegeInfoSettings } from '../types';
import { Settings, Save, RefreshCw, Landmark, PhoneCall, Info, Megaphone, Radio, Sparkles, Send, CheckCircle2, Loader2, Cloud, Globe, Bot, Stamp, FileCheck, Shield, Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import { compressImage } from '../lib/imageUtils';

export const SettingsManager: React.FC = () => {
  const [settings, setSettings] = useState<CollegeInfoSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [broadcastLoading, setBroadcastLoading] = useState(false);
  const [broadcastStatus, setBroadcastStatus] = useState<string | null>(null);

  // Cloudinary State
  const [cloudinaryStatus, setCloudinaryStatus] = useState<any>(null);
  const [cUploadLoading, setCUploadLoading] = useState(false);
  const [cUploadResult, setCUploadResult] = useState<any>(null);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const data = await safeFetchJson('/api/admin/settings').catch(() => null);
      if (data) setSettings(data);

      const cData = await safeFetchJson('/api/cloudinary/status').catch(() => null);
      if (cData) setCloudinaryStatus(cData);
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    try {
      const updated = await safeFetchJson('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings, adminName: 'Super Admin' })
      });

      if (updated) {
        setSettings(updated);
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error('Failed to save settings:', err);
      alert(err.message || 'Network or server error while saving settings');
    }
  };

  const handlePublishAndBroadcast = async () => {
    if (!settings) return;
    setBroadcastLoading(true);
    setBroadcastStatus(null);
    try {
      const updated = await safeFetchJson('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings, adminName: 'Super Admin' })
      });

      if (updated) {
        setSettings(updated);
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);

      const msgToBroadcast = settings.announcement?.en || settings.announcement?.om || settings.announcement?.am || '';
      if (msgToBroadcast) {
        const bcRes = await safeFetchJson('/api/admin/broadcast-telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: msgToBroadcast,
            campusId: 'ALL',
            targetAudience: 'ALL'
          })
        }).catch((err) => ({ error: err.message }));

        if (bcRes && bcRes.successCount !== undefined) {
          setBroadcastStatus(`✅ Announcement Published System-Wide & Broadcast to ${bcRes.successCount} student(s) on Telegram!`);
        } else if (bcRes?.error) {
          setBroadcastStatus(`✅ Announcement Banner Published System-Wide! (Telegram Note: ${bcRes.error})`);
        } else {
          setBroadcastStatus('✅ Announcement Banner Published System-Wide Across Student Portals!');
        }
      } else {
        setBroadcastStatus('✅ Announcement Banner Updated System-Wide!');
      }
    } catch (err: any) {
      setBroadcastStatus(`Error: ${err.message || 'Failed to publish'}`);
    } finally {
      setBroadcastLoading(false);
    }
  };

  const applyPresetAnnouncement = (type: 'INTAKE' | 'PAYMENT' | 'ORIENTATION') => {
    if (!settings) return;
    if (type === 'INTAKE') {
      setSettings({
        ...settings,
        announcement: {
          om: "📢 Galmeen BARA 2026/27 Banameera! Barattoonni Haaraa Bot yokaan Portal kanaan galmaa'uu ni danda'u.",
          am: "📢 የ2026/27 ትምህርት ዘመን ምዝገባ ተጀምሯል! አዲስ ተማሪዎች በቴሌግራም ቦት ወይም ፖርታል መመዝገብ ይችላሉ።",
          en: "📢 2026/27 Academic Year Registration is OPEN! Apply now via Telegram Bot or Portal."
        }
      });
    } else if (type === 'PAYMENT') {
      setSettings({
        ...settings,
        announcement: {
          om: "⚠️ Yaadachiisa: Kafaltiibhagummaa ji'a jalqabaa kaffaltanii waraqaa kaffaltii erguu hin dagatinaa.",
          am: "⚠️ ማሳሰቢያ፡ የመጀመሪያ ወር የትምህርት ክፍያ በመክፈል ደረሰኝ መስቀልዎን ያረጋግጡ።",
          en: "⚠️ Payment Notice: Please upload your tuition payment bank receipt to finalize registration."
        }
      });
    } else if (type === 'ORIENTATION') {
      setSettings({
        ...settings,
        announcement: {
          om: "🎉 Baga nagaamaan dhuftan! Simannaan barattoota haaraa torban kana Dameewwan hunda irratti ni ta'a.",
          am: "🎉 እንኳን ደስ አለዎት! የአዲስ ተማሪዎች የትውውቅ መርሃ-ግብር በዚህ ሳምንት በሁሉም ግቢዎች ይካሄዳል።",
          en: "🎉 Orientation Notice: Student orientation for Intake 2026 starts this week across all campuses."
        }
      });
    }
  };

  const handleResetDefaultData = async () => {
    if (confirm('Are you sure you want to reset all configurations to the default state?')) {
      try {
        await safeFetchJson('/api/admin/seed/reset', { method: 'POST' });
        fetchSettings();
        alert('Database successfully reset to default state.');
      } catch (err: any) {
        console.error('Failed to reset DB:', err);
        alert(err.message || 'Failed to reset database');
      }
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#002244] mb-2" />
        <span className="text-xs font-semibold tracking-wide uppercase">Loading settings profile...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-2xl font-bold text-[#002244] tracking-tight font-serif flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#C59B27]" />
            <span>College Identity & System Configuration</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure central college credentials, payment accounts, public announcement banners, and contact information.
          </p>
        </div>

        {savedSuccess && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-lg animate-fade-in">
            ✓ Settings Saved Successfully
          </span>
        )}
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-8">
        
        {/* Payment Account Numbers */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-[#002244] text-sm flex items-center gap-2 font-serif">
            <Landmark className="w-4 h-4 text-[#C59B27]" />
            <span>Bank & Mobile Wallet Accounts for Student Payments</span>
          </h3>
          <p className="text-xs text-slate-500">
            These credentials are shown dynamically to applicants when they submit payment receipts in the registration flow.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            {/* Telebirr */}
            <div className="bg-[#F8FAFC] p-4 rounded-lg border border-slate-200 space-y-3">
              <span className="font-extrabold text-[#002244] tracking-wider uppercase text-[10px] block">Telebirr Account</span>
              <div>
                <label className="text-slate-600 block mb-1 font-medium">Account Number</label>
                <input
                  type="text"
                  value={settings.paymentAccounts.telebirr.accountNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentAccounts: {
                        ...settings.paymentAccounts,
                        telebirr: { ...settings.paymentAccounts.telebirr, accountNumber: e.target.value }
                      }
                    })
                  }
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 font-mono focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
                />
              </div>
            </div>

            {/* CBE */}
            <div className="bg-[#F8FAFC] p-4 rounded-lg border border-slate-200 space-y-3">
              <span className="font-extrabold text-[#002244] tracking-wider uppercase text-[10px] block">CBE Account</span>
              <div>
                <label className="text-slate-600 block mb-1 font-medium">Account Number</label>
                <input
                  type="text"
                  value={settings.paymentAccounts.cbe.accountNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentAccounts: {
                        ...settings.paymentAccounts,
                        cbe: { ...settings.paymentAccounts.cbe, accountNumber: e.target.value }
                      }
                    })
                  }
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 font-mono focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
                />
              </div>
            </div>

            {/* Awash */}
            <div className="bg-[#F8FAFC] p-4 rounded-lg border border-slate-200 space-y-3">
              <span className="font-extrabold text-[#002244] tracking-wider uppercase text-[10px] block">Awash Bank Account</span>
              <div>
                <label className="text-slate-600 block mb-1 font-medium">Account Number</label>
                <input
                  type="text"
                  value={settings.paymentAccounts.awash.accountNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      paymentAccounts: {
                        ...settings.paymentAccounts,
                        awash: { ...settings.paymentAccounts.awash, accountNumber: e.target.value }
                      }
                    })
                  }
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 font-mono focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* OFFICIAL INSTITUTIONAL ASSETS & AUTHORIZATIONS */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <h3 className="font-bold text-[#002244] text-sm flex items-center gap-2 font-serif">
            <Stamp className="w-4 h-4 text-[#C59B27]" />
            <span>Official Institutional Assets, Stamp & Signatures</span>
          </h3>
          <p className="text-xs text-slate-500">
            Upload authorized images for the college logo, official stamp/seal, and registrar signatures. These appear dynamically on generated Student IDs and verification documents.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
            {/* Official Logo */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block mb-1">Official College Logo</span>
                <p className="text-[10px] text-slate-500 mb-2">Used on Student IDs, headers, and credentials.</p>
                
                <div className="w-full h-28 bg-white border border-dashed border-slate-300 rounded-lg flex items-center justify-center overflow-hidden p-2 relative group">
                  {settings.officialLogoUrl ? (
                    <img src={settings.officialLogoUrl} alt="College Logo" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <div className="text-center text-slate-400">
                      <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                      <span className="text-[10px]">Default Logo Active</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <label className="flex-1 bg-[#002244] hover:bg-[#001830] text-white py-1.5 px-2 rounded-lg text-center font-bold text-[10px] cursor-pointer flex items-center justify-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const compressed = await compressImage(file, { maxWidth: 600, maxHeight: 600, quality: 0.9 });
                        setSettings({ ...settings, officialLogoUrl: compressed });
                      } catch (err) {
                        alert('Failed to process logo image.');
                      }
                    }}
                  />
                </label>
                {settings.officialLogoUrl && (
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, officialLogoUrl: undefined })}
                    className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg"
                    title="Reset to default logo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Official Stamp / Seal */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block mb-1">Official Stamp / Seal</span>
                <p className="text-[10px] text-slate-500 mb-2">Appears on the back of official Student IDs.</p>
                
                <div className="w-full h-28 bg-white border border-dashed border-slate-300 rounded-lg flex items-center justify-center overflow-hidden p-2 relative group">
                  {settings.officialStampUrl ? (
                    <img src={settings.officialStampUrl} alt="Official Stamp" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <div className="text-center text-slate-400">
                      <Stamp className="w-8 h-8 mx-auto mb-1 opacity-50 text-sky-600" />
                      <span className="text-[10px]">No Stamp Uploaded</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <label className="flex-1 bg-[#002244] hover:bg-[#001830] text-white py-1.5 px-2 rounded-lg text-center font-bold text-[10px] cursor-pointer flex items-center justify-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Upload Stamp</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const compressed = await compressImage(file, { maxWidth: 600, maxHeight: 600, quality: 0.9 });
                        setSettings({ ...settings, officialStampUrl: compressed });
                      } catch (err) {
                        alert('Failed to process stamp image.');
                      }
                    }}
                  />
                </label>
                {settings.officialStampUrl && (
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, officialStampUrl: undefined })}
                    className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg"
                    title="Remove stamp"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Registrar Signature */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block mb-1">Registrar Signature</span>
                <p className="text-[10px] text-slate-500 mb-2">Authenticates issued IDs and certificates.</p>
                
                <div className="w-full h-28 bg-white border border-dashed border-slate-300 rounded-lg flex items-center justify-center overflow-hidden p-2 relative group">
                  {settings.registrarSignatureUrl ? (
                    <img src={settings.registrarSignatureUrl} alt="Registrar Signature" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <div className="text-center text-slate-400">
                      <FileCheck className="w-8 h-8 mx-auto mb-1 opacity-50 text-amber-600" />
                      <span className="text-[10px]">No Signature Uploaded</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <label className="flex-1 bg-[#002244] hover:bg-[#001830] text-white py-1.5 px-2 rounded-lg text-center font-bold text-[10px] cursor-pointer flex items-center justify-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Upload Signature</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const compressed = await compressImage(file, { maxWidth: 600, maxHeight: 600, quality: 0.9 });
                        setSettings({ ...settings, registrarSignatureUrl: compressed });
                      } catch (err) {
                        alert('Failed to process signature image.');
                      }
                    }}
                  />
                </label>
                {settings.registrarSignatureUrl && (
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, registrarSignatureUrl: undefined })}
                    className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg"
                    title="Remove signature"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Authorized Official Signature */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block mb-1">Authorized Seal Signature</span>
                <p className="text-[10px] text-slate-500 mb-2">Secondary authorized officer signature.</p>
                
                <div className="w-full h-28 bg-white border border-dashed border-slate-300 rounded-lg flex items-center justify-center overflow-hidden p-2 relative group">
                  {settings.authorizedSignatureUrl ? (
                    <img src={settings.authorizedSignatureUrl} alt="Authorized Signature" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <div className="text-center text-slate-400">
                      <Shield className="w-8 h-8 mx-auto mb-1 opacity-50 text-emerald-600" />
                      <span className="text-[10px]">Optional Signature</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <label className="flex-1 bg-[#002244] hover:bg-[#001830] text-white py-1.5 px-2 rounded-lg text-center font-bold text-[10px] cursor-pointer flex items-center justify-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>Upload Signature</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const compressed = await compressImage(file, { maxWidth: 600, maxHeight: 600, quality: 0.9 });
                        setSettings({ ...settings, authorizedSignatureUrl: compressed });
                      } catch (err) {
                        alert('Failed to process signature image.');
                      }
                    }}
                  />
                </label>
                {settings.authorizedSignatureUrl && (
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, authorizedSignatureUrl: undefined })}
                    className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg"
                    title="Remove signature"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Telegram Mini App & Bot Broadcast Announcement Banner */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-[#002244] text-sm flex items-center gap-2 font-serif">
                <Megaphone className="w-4 h-4 text-[#C59B27]" />
                <span>College Announcement Banner & Telegram Broadcast</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Publish trilingual announcements visible to students in the Student Portal, Telegram Bot, and Mini App.
              </p>
            </div>
            <button
              type="button"
              onClick={handlePublishAndBroadcast}
              disabled={broadcastLoading}
              className="px-4 py-2 bg-[#002244] hover:bg-[#003366] disabled:opacity-50 text-white font-bold text-xs rounded-lg transition-all shadow-sm flex items-center justify-center space-x-2 shrink-0"
            >
              {broadcastLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Radio className="w-3.5 h-3.5" />
              )}
              <span>{broadcastLoading ? 'Publishing...' : '📢 Publish & Broadcast'}</span>
            </button>
          </div>

          {/* Quick Preset Templates */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-bold text-[11px] uppercase tracking-wider">Presets:</span>
            <button
              type="button"
              onClick={() => applyPresetAnnouncement('INTAKE')}
              className="px-3 py-1 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 rounded text-[#002244] font-medium text-[11px] transition flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3 text-[#C59B27]" />
              <span>Intake 2026 Open</span>
            </button>
            <button
              type="button"
              onClick={() => applyPresetAnnouncement('PAYMENT')}
              className="px-3 py-1 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 rounded text-[#002244] font-medium text-[11px] transition flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3 text-[#C59B27]" />
              <span>Tuition Payment Notice</span>
            </button>
            <button
              type="button"
              onClick={() => applyPresetAnnouncement('ORIENTATION')}
              className="px-3 py-1 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 rounded text-[#002244] font-medium text-[11px] transition flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3 text-[#C59B27]" />
              <span>Orientation Notice</span>
            </button>
          </div>

          {/* Trilingual Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            <div>
              <label className="text-slate-700 block mb-1.5 font-bold uppercase tracking-wider text-[10px]">Afaan Oromoo</label>
              <textarea
                rows={3}
                value={settings.announcement?.om || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    announcement: {
                      om: e.target.value,
                      am: settings.announcement?.am || '',
                      en: settings.announcement?.en || ''
                    }
                  })
                }
                className="w-full bg-white border border-slate-300 rounded-lg p-3 text-slate-800 focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
                placeholder="Ergaa beeksisaa Afaan Oromoo..."
              />
            </div>

            <div>
              <label className="text-slate-700 block mb-1.5 font-bold uppercase tracking-wider text-[10px]">አማርኛ (Amharic)</label>
              <textarea
                rows={3}
                value={settings.announcement?.am || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    announcement: {
                      om: settings.announcement?.om || '',
                      am: e.target.value,
                      en: settings.announcement?.en || ''
                    }
                  })
                }
                className="w-full bg-white border border-slate-300 rounded-lg p-3 text-slate-800 focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
                placeholder="የማስታወቂያ መልዕክት በአማርኛ..."
              />
            </div>

            <div>
              <label className="text-slate-700 block mb-1.5 font-bold uppercase tracking-wider text-[10px]">English</label>
              <textarea
                rows={3}
                value={settings.announcement?.en || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    announcement: {
                      om: settings.announcement?.om || '',
                      am: settings.announcement?.am || '',
                      en: e.target.value
                    }
                  })
                }
                className="w-full bg-white border border-slate-300 rounded-lg p-3 text-slate-800 focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
                placeholder="Announcement banner text in English..."
              />
            </div>
          </div>

          {/* Status Feedback */}
          {broadcastStatus && (
            <div className={`p-3 rounded-lg border text-xs flex items-center space-x-2 ${
              broadcastStatus.startsWith('Error') 
                ? 'bg-rose-50 border-rose-200 text-rose-800' 
                : 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium'
            }`}>
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{broadcastStatus}</span>
            </div>
          )}

          {/* Live Student Portal Preview Banner */}
          <div className="bg-[#F8FAFC] p-4 rounded-lg border border-[#C59B27]/30 space-y-2">
            <span className="text-[10px] font-bold tracking-wider uppercase text-[#C59B27] block">
              👀 Live Student Portal Announcement Preview:
            </span>
            <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-700 flex items-start gap-2.5 shadow-sm">
              <Megaphone className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
              <p className="font-serif italic text-[#002244] leading-relaxed">
                {settings.announcement?.en || settings.announcement?.om || settings.announcement?.am || 'No active announcement banner.'}
              </p>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <h3 className="font-bold text-[#002244] text-sm flex items-center gap-2 font-serif">
            <PhoneCall className="w-4 h-4 text-[#C59B27]" />
            <span>Main Contact Numbers & Official Platforms</span>
          </h3>
          <p className="text-xs text-slate-500">
            Define official email, phone numbers, and community groups used dynamically throughout the website.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            <div>
              <label className="text-slate-600 block mb-1 font-medium">Main Phone Number</label>
              <input
                type="text"
                value={settings.mainPhone}
                onChange={(e) => setSettings({ ...settings, mainPhone: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1 font-medium">Main Email</label>
              <input
                type="text"
                value={settings.mainEmail}
                onChange={(e) => setSettings({ ...settings, mainEmail: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1 font-medium">Official Website Domain</label>
              <input
                type="text"
                value={settings.website || ''}
                onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 font-mono focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1 font-medium">Telegram Discussion Group Link</label>
              <input
                type="text"
                value={settings.telegramGroup || ''}
                onChange={(e) => setSettings({ ...settings, telegramGroup: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 font-mono focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1 font-medium">Telegram Bot Username</label>
              <input
                type="text"
                value={settings.telegramBotUsername}
                onChange={(e) => setSettings({ ...settings, telegramBotUsername: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800 font-bold focus:border-[#002244] focus:ring-1 focus:ring-[#002244]"
              />
            </div>
          </div>
        </div>

        {/* Telegram Webhook & Integration Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-[#002244] text-sm flex items-center gap-2 font-serif">
                <Bot className="w-4 h-4 text-[#C59B27]" />
                <span>Live Telegram Bot API Webhook Status</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Establish direct web socket triggers with Telegram Servers for real-time push notifications.
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  const data = await safeFetchJson('/api/telegram/set-webhook');
                  if (data.ok) {
                    alert(`✅ Telegram Webhook successfully connected!\nWebhook URL: ${data.webhookUrl}`);
                  } else {
                    alert(`❌ Failed to set webhook: ${data.error}`);
                  }
                } catch (err: any) {
                  alert(`Error connecting webhook: ${err.message}`);
                }
              }}
              className="px-4 py-2 bg-[#F8FAFC] hover:bg-slate-100 text-[#002244] border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
            >
              <span>Connect Live Telegram Webhook</span>
            </button>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed bg-[#F8FAFC] p-3 rounded-lg border border-slate-200">
            When you configure <code className="text-[#002244] font-mono font-bold bg-slate-100 px-1 rounded">TELEGRAM_BOT_TOKEN</code> in your environment settings, click <strong className="text-[#002244]">Connect Live Telegram Webhook</strong>. Telegram will instantly forward all chat registrations and receipts directly to your container!
          </p>
        </div>

        {/* Cloudinary Integration Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-[#002244] text-sm flex items-center gap-2 font-serif">
                <Cloud className="w-4 h-4 text-[#C59B27]" />
                <span>Cloudinary Cloud CDN Integration</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Store and fetch student receipts, national IDs, and credentials dynamically on global cloud infrastructure.
              </p>
            </div>
            <span className={`px-2.5 py-1 text-[10px] font-bold rounded border uppercase tracking-wider ${
              cloudinaryStatus?.configured
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}>
              {cloudinaryStatus?.configured ? 'Connected (Cloud Storage Active)' : 'Configuration Required'}
            </span>
          </div>

          <div className="p-4 bg-[#F8FAFC] rounded-lg border border-slate-200 text-xs text-slate-700 space-y-2">
            <p className="leading-relaxed">
              <strong>Status:</strong> {cloudinaryStatus?.message || 'Checking connection...'}
            </p>
            <div className="text-[11px] text-slate-500 space-y-1">
              <p>• <strong>Provider:</strong> <code className="text-[#002244] font-bold">Cloudinary</code></p>
              <p>• <strong>Upload Capability:</strong> <code className="text-[#002244] font-bold">{cloudinaryStatus?.uploadCapability || (cloudinaryStatus?.configured ? 'configured' : 'not_configured')}</code></p>
              <p>• <strong>Configuration Variable:</strong> <code className="text-slate-600 font-mono">CLOUDINARY_URL</code> or <code className="text-slate-600 font-mono">CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET</code></p>
            </div>
          </div>

          {/* Cloudinary Upload Tester */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500 text-[11px]">Test Cloudinary CDN Upload Pipeline:</span>
            <label className="cursor-pointer px-4 py-2 bg-[#F8FAFC] hover:bg-slate-100 text-[#002244] font-bold border border-slate-200 text-xs rounded-lg transition flex items-center space-x-1.5 shadow-sm">
              <span>{cUploadLoading ? 'Uploading to CDN...' : '📤 Test Sample Upload'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={cUploadLoading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setCUploadLoading(true);
                  setCUploadResult(null);
                  const reader = new FileReader();
                  reader.onload = async () => {
                    try {
                      const data = await safeFetchJson('/api/cloudinary/upload', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ file: reader.result, folder: 'test_uploads' })
                      });
                      setCUploadResult(data);
                    } catch (err: any) {
                      alert('Upload error: ' + err.message);
                    } finally {
                      setCUploadLoading(false);
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>

          {cUploadResult && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs space-y-1">
              <p className="font-bold text-emerald-800">
                {cUploadResult.cloudinaryUsed ? '✅ Uploaded directly to Cloudinary CDN!' : 'ℹ️ Saved to local uploads fallback (Cloudinary keys missing in .env)'}
              </p>
              {cUploadResult.url && (
                <p className="text-[11px] text-slate-600 truncate">
                  URL: <a href={cUploadResult.url} target="_blank" rel="noreferrer" className="text-sky-700 underline font-mono">{cUploadResult.url}</a>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-5 border-t border-slate-200">
          <button
            type="button"
            onClick={handleResetDefaultData}
            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset System Configuration</span>
          </button>

          <button
            type="submit"
            className="px-6 py-3 bg-[#002244] hover:bg-[#003366] text-white font-bold text-xs rounded-lg transition shadow-md flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save System Configurations</span>
          </button>
        </div>

      </form>

    </div>
  );
};
