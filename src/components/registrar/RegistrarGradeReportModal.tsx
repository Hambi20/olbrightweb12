import React, { useRef } from 'react';
import { 
  X, 
  Printer, 
  Award, 
  ShieldCheck, 
  QrCode, 
  FileText, 
  CheckCircle2,
  Calendar,
  Building2
} from 'lucide-react';
import { CollegeLogo } from '../CollegeLogo';

interface RegistrarGradeReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any;
  program: any;
  campus: any;
  academicYear: string;
  semester: string;
  coursesOrModules: any[];
  sgpa: number;
  cgpa: number;
  totalCredits: number;
  academicStatus: string;
  verificationCode?: string;
  issuedDate?: string;
  approvedBy?: string;
  brandNavy?: string;
  brandGold?: string;
}

export const RegistrarGradeReportModal: React.FC<RegistrarGradeReportModalProps> = ({
  isOpen,
  onClose,
  student,
  program,
  campus,
  academicYear,
  semester,
  coursesOrModules,
  sgpa,
  cgpa,
  totalCredits,
  academicStatus = 'PASS',
  verificationCode = 'VRF-OLB-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
  issuedDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  approvedBy = 'Registrar General, Academic Commission',
  brandNavy = '#002244',
  brandGold = '#C59B27'
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !student) return null;

  const handlePrint = () => {
    window.print();
  };

  const isTVET = student.studyLevel === 'DIPLOMA';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto" id="grade-report-modal">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Top Control Bar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-slate-700" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-800 font-serif">
              OFFICIAL SEMESTER GRADE REPORT ISSUANCE
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 text-xs font-bold text-white rounded-lg transition flex items-center gap-1.5 shadow-sm"
              style={{ backgroundColor: brandNavy }}
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Grade Report Card */}
        <div ref={printRef} className="p-8 sm:p-12 bg-white text-slate-900 space-y-6 max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible" id="printable-grade-report">
          {/* Official Letterhead */}
          <div className="border-b-2 pb-6 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: brandGold }}>
            <div className="flex items-center gap-4">
              <CollegeLogo size="lg" showText={true} />
            </div>

            <div className="text-center sm:text-right">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">OFFICE OF THE REGISTRAR</div>
              <h2 className="text-lg font-black uppercase text-slate-900 font-serif tracking-tight mt-0.5">
                OFFICIAL SEMESTER GRADE REPORT
              </h2>
              <div className="text-[10px] text-slate-500 font-mono mt-1">
                Issued: {issuedDate} • Academic Ledger Verification
              </div>
            </div>
          </div>

          {/* Student Demographics Banner */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student Name:</span>
              <strong className="text-slate-900 text-sm">{student.fullName}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student ID / App No:</span>
              <strong className="text-slate-900 font-mono text-sm">{student.studentId || student.applicationNumber}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Program of Study:</span>
              <strong className="text-slate-800">{program?.name?.en || student.programId}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Campus & Term:</span>
              <strong className="text-slate-800">{typeof campus?.name === 'object' ? ((campus?.name as any)?.en || (campus?.name as any)?.om || (campus?.name as any)?.am || 'Main Campus') : (campus?.name || 'Main Campus')} • {academicYear} Sem {semester}</strong>
            </div>
          </div>

          {/* Courses / Modules Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">{isTVET ? 'Module Code' : 'Course Code'}</th>
                  <th className="px-4 py-3">{isTVET ? 'Competency Module Title' : 'Course Title'}</th>
                  <th className="px-4 py-3 text-center">{isTVET ? 'Total Hours' : 'Credit Hours'}</th>
                  <th className="px-4 py-3 text-center">Score / Mark</th>
                  <th className="px-4 py-3 text-center">{isTVET ? 'Result' : 'Letter Grade'}</th>
                  {!isTVET && <th className="px-4 py-3 text-center">Grade Point</th>}
                  {!isTVET && <th className="px-4 py-3 text-center">Weighted Point</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {coursesOrModules.map((item, idx) => {
                  const credits = item.creditsOrHours || item.creditHours || item.totalHours || 3;
                  const gp = item.gradePoint !== undefined ? item.gradePoint : 0;
                  const weighted = item.weightedGradePoint !== undefined ? item.weightedGradePoint : (gp * credits);

                  return (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 text-slate-400 font-mono">{idx + 1}</td>
                      <td className="px-4 py-2.5 font-bold font-mono text-slate-900">{item.courseCode || item.code}</td>
                      <td className="px-4 py-2.5 text-slate-800">{item.courseName || item.name}</td>
                      <td className="px-4 py-2.5 text-center font-mono font-bold">{credits}</td>
                      <td className="px-4 py-2.5 text-center font-mono font-bold">{item.mark !== undefined ? item.mark : item.competencyScore}%</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className="px-2 py-0.5 rounded font-black font-mono bg-slate-100 text-slate-900">
                          {item.grade || item.letterGrade || item.resultStatus}
                        </span>
                      </td>
                      {!isTVET && (
                        <td className="px-4 py-2.5 text-center font-mono font-bold">{gp.toFixed(2)}</td>
                      )}
                      {!isTVET && (
                        <td className="px-4 py-2.5 text-center font-mono font-bold text-navy-900" style={{ color: brandNavy }}>
                          {weighted.toFixed(2)}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Academic Calculation Summary Matrix */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-6 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Credits / Hours</span>
                <strong className="text-base font-mono text-slate-900">{totalCredits}</strong>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Semester SGPA</span>
                <strong className="text-base font-mono text-slate-900">{sgpa ? sgpa.toFixed(2) : '0.00'}</strong>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cumulative CGPA</span>
                <strong className="text-base font-mono text-slate-900">{cgpa ? cgpa.toFixed(2) : '0.00'}</strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500">Academic Standing:</span>
              <span className="px-3 py-1 rounded-lg text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                {academicStatus || 'PASS / CLEAR'}
              </span>
            </div>
          </div>

          {/* Institutional Stamp & Verification Footer */}
          <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end text-xs text-slate-600">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Security & Verification</p>
              <p className="font-mono font-bold text-slate-800 mt-0.5">{verificationCode}</p>
              <p className="text-[9px] text-slate-400 mt-1">Official Ethiopian MoE & HERQA Compliant Transcript Ledger</p>
            </div>

            <div className="text-center">
              <div className="inline-block p-2 border-2 border-dashed border-slate-300 rounded-lg text-[9px] font-bold uppercase text-slate-400">
                [ OFFICIAL REGISTRAR EMBOSSED SEAL ]
              </div>
            </div>

            <div className="text-right">
              <div className="h-10 border-b border-slate-400 w-48 ml-auto flex items-end justify-center pb-1">
                <span className="font-serif italic text-xs text-slate-800">Registrar General</span>
              </div>
              <p className="text-[10px] font-bold text-slate-600 uppercase mt-1">Authorized Academic Registrar</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
