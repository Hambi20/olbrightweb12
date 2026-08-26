import React from 'react';
import { StudentRegistration, Campus, Program } from '../types';
import { CollegeLogo } from './CollegeLogo';
import { Printer, X, CheckCircle2, Award, FileCheck, QrCode } from 'lucide-react';
import { renderText } from '../lib/api';

interface AdmissionLetterModalProps {
  student: StudentRegistration;
  campus?: any;
  program?: any;
  onClose: () => void;
}

export const AdmissionLetterModal: React.FC<AdmissionLetterModalProps> = ({
  student,
  campus,
  program,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 space-y-6 shadow-2xl relative text-slate-100 max-h-[92vh] overflow-y-auto">
        
        {/* Modal Controls */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 print:hidden">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
              <FileCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Official Letter of Admission & Enrollment</h3>
              <p className="text-xs text-slate-400">Verified Academic Certificate for Ol-Bright International College</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Official Certificate</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Document Sheet */}
        <div className="bg-white text-slate-900 p-8 sm:p-12 rounded-xl shadow-2xl border border-slate-300 font-serif leading-relaxed space-y-6">
          
          {/* Letterhead Header */}
          <div className="border-b-2 border-[#0A3C4A] pb-6 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-4">
            <div className="flex items-center space-x-4">
              <CollegeLogo size="lg" showText={false} />
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#0A3C4A] tracking-wider uppercase font-serif">
                  OL-BRIGHT INTERNATIONAL COLLEGE
                </h1>
                <p className="text-xs font-bold text-[#C59B27] tracking-widest uppercase font-sans">
                  SECURE YOUR FUTURE
                </p>
                <p className="text-[11px] text-slate-600 font-sans mt-1">
                  Addis Ababa | Dire Dawa | Hawassa | Adama Campus Network
                </p>
              </div>
            </div>

            <div className="text-right font-sans text-xs space-y-1 text-slate-600">
              <p><strong>Ref No:</strong> <span className="font-mono text-[#0A3C4A] font-bold">OLBR-ADM-2026-{student.applicationNumber.split('-').pop()}</span></p>
              <p><strong>Date:</strong> {currentDate}</p>
              <p className="inline-block px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold uppercase text-[10px]">
                Status: ADMITTED & VERIFIED
              </p>
            </div>
          </div>

          {/* Subject Line */}
          <div className="font-sans text-center py-2 bg-slate-100 rounded-lg border border-slate-200">
            <h2 className="font-extrabold text-slate-900 uppercase tracking-wide text-sm sm:text-base">
              OFFICIAL PROVISIONAL LETTER OF ADMISSION & ADMISSION CERTIFICATE
            </h2>
          </div>

          {/* Salutation & Body */}
          <div className="space-y-4 text-sm text-slate-800">
            <p className="font-sans">
              Dear <strong>{student.fullName.toUpperCase()}</strong>,
            </p>

            <p>
              We are pleased to inform you that your application for admission to <strong>Ol-Bright International College</strong> has been formally accepted and verified by the Office of the Registrar.
            </p>

            <p>
              Based on your academic profile and credentials, you have been admitted into the program outlined below for the upcoming academic session:
            </p>

            {/* Program Details Table */}
            <div className="font-sans text-xs bg-slate-50 border border-slate-300 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[10px]">Student ID / App No:</span>
                <span className="font-mono text-sm font-bold text-[#0A3C4A]">{student.applicationNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[10px]">Assigned Campus:</span>
                <span className="text-sm font-bold text-slate-900">{renderText(campus?.name || campus || student.campusId)}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[10px]">Academic Program:</span>
                <span className="text-sm font-bold text-slate-900">{renderText(program?.name || program || student.programId)}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase font-bold text-[10px]">Study Level & Shift:</span>
                <span className="text-sm font-bold text-slate-900">{student.studyLevel} ({student.shift || 'REGULAR'})</span>
              </div>
            </div>

            {/* Tuition Status */}
            <div className="font-sans text-xs bg-emerald-50/60 border border-emerald-200 rounded-lg p-3 flex items-center justify-between">
              <div>
                <span className="text-emerald-900 font-bold block">Tuition & Financial Verification:</span>
                <span className="text-emerald-700">All required registration fees and initial tuition payments have been verified.</span>
              </div>
              <span className="font-mono text-base font-extrabold text-emerald-800">{student.feeBreakdown?.finalTotal || 0} ETB</span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              Please present this letter alongside your official Student ID Card at your designated campus registrar office during orientation week to obtain your official course schedules and lecture materials.
            </p>
          </div>

          {/* Footer Signatures & Official Stamp */}
          <div className="font-sans pt-6 border-t border-slate-300 flex items-end justify-between text-xs">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 bg-slate-100 rounded border border-slate-300">
                <QrCode className="w-12 h-12 text-slate-900" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono block">Scan Certificate QR</span>
                <span className="font-bold text-[#0A3C4A] text-[10px]">{student.applicationNumber}</span>
              </div>
            </div>

            {/* Official Stamp Motif */}
            <div className="text-center relative">
              <div className="w-24 h-24 rounded-full border-4 border-dashed border-[#0A3C4A]/40 absolute -top-8 -right-4 flex items-center justify-center rotate-12 pointer-events-none opacity-80">
                <span className="text-[9px] font-bold text-[#0A3C4A] uppercase text-center leading-tight">
                  OFFICIAL SEAL<br />OL-BRIGHT<br />REGISTRAR
                </span>
              </div>
              <div className="w-36 border-b border-slate-900 mb-1"></div>
              <p className="font-bold text-slate-900">Dr. Solomon Tsegaye</p>
              <p className="text-[10px] text-slate-500">Director of Academic Affairs & Admissions</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
