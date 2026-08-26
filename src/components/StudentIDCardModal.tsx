import React, { useState, useEffect } from 'react';
import { StudentRegistration, Campus, Program, CollegeInfoSettings, StudyShift } from '../types';
import { CollegeLogo } from './CollegeLogo';
import { Download, Printer, ShieldCheck, X, QrCode, Upload, RefreshCw, CheckCircle2, User, Stamp, FileCheck, AlertCircle } from 'lucide-react';
import { safeFetchJson, renderText } from '../lib/api';
import { compressImage } from '../lib/imageUtils';

interface StudentIDCardModalProps {
  student: StudentRegistration;
  campus?: any;
  program?: any;
  onClose: () => void;
  onUpdateStudent?: (updated: StudentRegistration) => void;
}

export const StudentIDCardModal: React.FC<StudentIDCardModalProps> = ({
  student: initialStudent,
  campus,
  program,
  onClose,
  onUpdateStudent
}) => {
  const [student, setStudent] = useState<StudentRegistration>(initialStudent);
  const [settings, setSettings] = useState<CollegeInfoSettings | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  
  // Edit mode for Photo & Shift
  const [isEditing, setIsEditing] = useState(false);
  const [shift, setShift] = useState<StudyShift>(student.shift || 'REGULAR');
  const [photoPreview, setPhotoPreview] = useState<string | null>(student.studentPhotoUrl || student.documents?.photoUrl || null);
  const [uploading, setUploading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    setStudent(initialStudent);
    setShift(initialStudent.shift || 'REGULAR');
    setPhotoPreview(initialStudent.studentPhotoUrl || initialStudent.documents?.photoUrl || null);
  }, [initialStudent]);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await safeFetchJson('/api/admin/settings');
        if (data) setSettings(data);
      } catch (err) {
        console.error('Failed to load college settings for ID card:', err);
      } finally {
        setLoadingSettings(false);
      }
    };
    fetchSettings();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Compress image client-side for fast 2G/3G network transmission
      const compressedDataUrl = await compressImage(file, {
        maxWidth: 600,
        maxHeight: 600,
        quality: 0.85
      });
      setPhotoPreview(compressedDataUrl);
    } catch (err) {
      alert('Failed to process selected image. Please try another file.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveStudentChanges = async () => {
    setUploading(true);
    setSaveStatus(null);
    try {
      const payload: any = {
        shift,
        studentPhotoUrl: photoPreview
      };

      const res = await safeFetchJson(`/api/admin/students/${student.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res && res.student) {
        setStudent(res.student);
        if (onUpdateStudent) onUpdateStudent(res.student);
        setSaveStatus('✓ Student photo & shift saved!');
        setIsEditing(false);
        setTimeout(() => setSaveStatus(null), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update student details.');
    } finally {
      setUploading(false);
    }
  };

  const regYear = student.createdAt ? new Date(student.createdAt).getFullYear() : new Date().getFullYear();
  const validityYears = settings?.idValidityYears || 2;
  const expiryYear = regYear + validityYears;

  const verificationUrl = `${window.location.origin}/verify?id=${encodeURIComponent(student.studentId || student.applicationNumber)}`;

  // Generate QR code URL using standard public Google Charts API or fallback QR
  const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(verificationUrl)}`;

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      
      {/* Print Stylesheet */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-id-card-area, #printable-id-card-area * {
            visibility: visible;
          }
          #printable-id-card-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            padding: 0 !important;
            border: none !important;
          }
        }
      `}</style>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 space-y-6 shadow-2xl relative text-slate-100 my-8">
        
        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#C59B27]/10 border border-[#C59B27]/30 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-[#C59B27]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-serif">Official Student ID Card</h3>
              <p className="text-xs text-slate-400">Institutional Credential • Verified Identity</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 border border-slate-700"
            >
              <Upload className="w-3.5 h-3.5 text-[#C59B27]" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit Photo / Shift'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#002244] hover:bg-[#001830] text-white font-bold text-xs rounded-xl transition shadow-md flex items-center space-x-1.5 border border-[#C59B27]/40"
            >
              <Printer className="w-4 h-4 text-[#C59B27]" />
              <span>Print / Save ID</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {saveStatus && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{saveStatus}</span>
          </div>
        )}

        {/* Quick Edit Panel */}
        {isEditing && (
          <div className="bg-slate-800/90 border border-slate-700 p-4 rounded-xl space-y-4 text-xs animate-fade-in">
            <h4 className="font-bold text-[#C59B27] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Upload className="w-4 h-4" />
              <span>Update Student Photo & Study Shift</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Photo Upload */}
              <div className="space-y-2">
                <label className="text-slate-300 font-semibold block">Student Photograph:</label>
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-slate-600" />
                    )}
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C59B27] hover:bg-[#9A771C] text-[#002244] font-bold rounded-lg cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose New Photo</span>
                      <input type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
                    </label>
                    {photoPreview && (
                      <button
                        type="button"
                        onClick={() => setPhotoPreview(null)}
                        className="block text-[11px] text-rose-400 hover:underline"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Study Shift */}
              <div className="space-y-2">
                <label className="text-slate-300 font-semibold block">Study Shift:</label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value as StudyShift)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-2.5 text-xs font-bold"
                >
                  <option value="REGULAR">REGULAR (Day Program)</option>
                  <option value="EXTENSION">EXTENSION (Evening / Weekend Program)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveStudentChanges}
                disabled={uploading}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>{uploading ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Printable Container Area */}
        <div id="printable-id-card-area" className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-slate-950 rounded-2xl border border-slate-800">
          
          {/* FRONT OF ID CARD */}
          <div className="w-full h-80 bg-gradient-to-br from-[#002244] via-[#0B2347] to-[#00152B] rounded-2xl border-2 border-[#C59B27] p-4 shadow-2xl relative overflow-hidden flex flex-col justify-between text-white select-none">
            
            {/* Background Watermark Crest */}
            <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
              <img src={settings?.officialLogoUrl || '/logo.png'} alt="Watermark" className="w-48 h-48 object-contain" />
            </div>

            {/* Top Header */}
            <div className="flex items-center justify-between border-b border-[#C59B27]/40 pb-2">
              <div className="flex items-center space-x-2.5">
                <img
                  src={settings?.officialLogoUrl || '/logo.png'}
                  alt="College Logo"
                  className="w-9 h-9 object-contain shrink-0"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/logo.png'; }}
                />
                <div>
                  <h4 className="font-black text-xs tracking-wider text-white font-serif uppercase leading-tight">
                    {renderText(settings?.collegeName, 'OL-BRIGHT INTERNATIONAL COLLEGE')}
                  </h4>
                  <p className="text-[8px] font-bold text-[#C59B27] tracking-widest uppercase">
                    EXCELLENCE IN HIGHER EDUCATION
                  </p>
                </div>
              </div>
              <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-[#C59B27] text-[#002244] rounded font-mono shadow-sm">
                STUDENT ID
              </span>
            </div>

            {/* Main Body Details */}
            <div className="flex items-center space-x-3 my-auto z-10">
              {/* Photo Frame */}
              <div className="w-24 h-32 rounded-xl bg-slate-800 border-2 border-[#C59B27] overflow-hidden shrink-0 shadow-lg relative bg-slate-900 flex items-center justify-center">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt={student.fullName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="text-center p-2 text-slate-400">
                    <User className="w-10 h-10 mx-auto text-[#C59B27] opacity-60" />
                    <span className="text-[8px] uppercase tracking-wider block mt-1 font-bold">No Photo</span>
                  </div>
                )}
              </div>

              {/* Text Meta */}
              <div className="space-y-1.5 text-xs overflow-hidden flex-1">
                <div>
                  <span className="text-[8px] text-[#C59B27] font-extrabold uppercase tracking-widest block">STUDENT NAME</span>
                  <h5 className="font-black text-white text-sm truncate uppercase tracking-tight font-serif">{student.fullName}</h5>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <div>
                    <span className="text-[8px] text-slate-400 block font-bold uppercase">STUDENT ID</span>
                    <span className="font-mono font-extrabold text-[#C59B27] text-xs block">{student.studentId || student.applicationNumber}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-400 block font-bold uppercase">SHIFT</span>
                    <span className="font-extrabold text-sky-300 text-xs block uppercase">{student.shift || 'REGULAR'}</span>
                  </div>
                </div>

                <div className="pt-0.5">
                  <span className="text-[8px] text-slate-400 block font-bold uppercase">PROGRAM & LEVEL</span>
                  <p className="text-[11px] font-bold text-slate-100 truncate">
                    {renderText(program?.name || program || student.programId)} ({student.studyLevel || 'DEGREE'})
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Strip */}
            <div className="flex items-center justify-between border-t border-[#C59B27]/40 pt-1.5 text-[9px] text-slate-300 font-semibold z-10">
              <span>CAMPUS: <strong className="text-white uppercase">{renderText(campus?.name || campus || student.campusId)}</strong></span>
              <span>VALID UNTIL: <strong className="text-[#C59B27]">AUG {expiryYear}</strong></span>
            </div>
          </div>

          {/* BACK OF ID CARD */}
          <div className="w-full h-80 bg-gradient-to-br from-[#0B2347] via-[#001D3A] to-[#001224] rounded-2xl border-2 border-slate-700 p-4 shadow-2xl relative flex flex-col justify-between text-xs text-slate-300 select-none">
            
            {/* Top Bar */}
            <div className="border-b border-slate-700 pb-2 flex items-center justify-between">
              <span className="font-bold text-[#C59B27] text-[10px] uppercase tracking-wider font-serif">
                INSTITUTIONAL CARD POLICY
              </span>
              <span className="text-[9px] text-emerald-400 font-mono font-bold bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
                VERIFIED LEDGER
              </span>
            </div>

            {/* Policy & Emergency Text */}
            <div className="space-y-1.5 text-[9.5px] leading-relaxed text-slate-300 my-auto">
              <p className="text-slate-200 font-medium">
                • This identification card is the property of OL-BRIGHT International College. If found, please return it to the nearest OL-BRIGHT International College campus office.
              </p>
              <p>• Loss or theft must be reported immediately to the Office of the Registrar.</p>
              <p>• Student Contact: <strong className="text-white">{student.phone}</strong></p>
              <p>• Institutional Hotline: <strong className="text-[#C59B27]">{settings?.mainPhone || '+251 91 578 3741'}</strong></p>
              <p>• Official Email: <strong className="text-white">{settings?.mainEmail || 'olbrightcollege@gmail.com'}</strong></p>
            </div>

            {/* Official Stamp, Signatures & QR Code */}
            <div className="pt-2 border-t border-slate-700 flex items-center justify-between gap-2">
              {/* QR Verification */}
              <div className="flex items-center space-x-2 shrink-0">
                <div className="p-1 bg-white rounded-lg shadow-md border border-slate-200">
                  <img src={qrCodeImageUrl} alt="QR Verification" className="w-12 h-12" />
                </div>
                <div>
                  <span className="text-[7.5px] text-[#C59B27] font-bold uppercase tracking-wider block font-mono">SCAN TO VERIFY</span>
                  <span className="font-mono text-[9px] text-white font-bold">{student.studentId || student.applicationNumber}</span>
                </div>
              </div>

              {/* Stamp & Signatures */}
              <div className="flex items-center space-x-3 text-right">
                {/* Official Stamp */}
                {settings?.officialStampUrl && (
                  <div className="w-12 h-12 opacity-80 shrink-0">
                    <img src={settings.officialStampUrl} alt="Official Stamp" className="w-full h-full object-contain" />
                  </div>
                )}

                {/* Registrar Signature */}
                <div className="flex flex-col items-center">
                  {settings?.registrarSignatureUrl ? (
                    <img src={settings.registrarSignatureUrl} alt="Registrar Signature" className="h-7 object-contain max-w-[80px]" />
                  ) : (
                    <div className="h-6 w-16 border-b border-dashed border-slate-400"></div>
                  )}
                  <span className="text-[7.5px] text-slate-400 uppercase font-serif tracking-tight mt-0.5 block">Registrar Signature</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
