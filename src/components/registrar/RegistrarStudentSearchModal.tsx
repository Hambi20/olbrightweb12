import React, { useState, useEffect } from 'react';
import { 
  Search, 
  X, 
  Award, 
  GraduationCap, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  BookOpen, 
  User, 
  Building2,
  Printer
} from 'lucide-react';
import { safeFetchJson } from '../../lib/api';
import { CollegeLogo } from '../CollegeLogo';

interface RegistrarStudentSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSearchQuery?: string;
  onSelectGenerateReport?: (studentId: string, academicYear: string, semester: string) => void;
  brandNavy?: string;
  brandGold?: string;
}

export const RegistrarStudentSearchModal: React.FC<RegistrarStudentSearchModalProps> = ({
  isOpen,
  onClose,
  initialSearchQuery = '',
  onSelectGenerateReport,
  brandNavy = '#002244',
  brandGold = '#C59B27'
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [studentData, setStudentData] = useState<any | null>(null);

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
      void handleSearch(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  if (!isOpen) return null;

  const handleSearch = async (queryToUse?: string) => {
    const q = (queryToUse !== undefined ? queryToUse : searchQuery).trim();
    if (!q) return;

    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await safeFetchJson(`/api/admin/academic/student-record/${encodeURIComponent(q)}`);
      if (res.ok && res.student) {
        setStudentData(res);
      } else {
        setErrorMsg(res.error || 'Student academic record not found.');
        setStudentData(null);
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to lookup student record.');
      setStudentData(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto" id="student-search-modal">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header with College Logo */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CollegeLogo size="sm" showText={false} />
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 font-serif">
                OFFICIAL STUDENT ACADEMIC RECORD LOOKUP
              </h3>
              <p className="text-[11px] text-slate-500">
                Audit cumulative transcripts, semester GPA histories, and course ledgers
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search input bar */}
        <div className="p-5 border-b border-slate-100 bg-white">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              void handleSearch();
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Enter Student ID, Application Number, or Student Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 text-xs font-bold text-white rounded-lg transition flex items-center gap-1.5 shrink-0 shadow-sm"
              style={{ backgroundColor: brandNavy }}
            >
              {isLoading ? 'Searching...' : 'Search Record'}
            </button>
          </form>

          {errorMsg && (
            <div className="mt-3 p-3 bg-red-50 text-red-800 text-xs rounded-lg border border-red-200">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Student Record Content */}
        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-6">
          {studentData ? (
            <>
              {/* Profile Card */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</span>
                  <strong className="text-sm text-slate-900">{studentData.student.fullName}</strong>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student ID</span>
                  <strong className="text-sm font-mono text-slate-900">{studentData.student.studentId || studentData.student.applicationNumber}</strong>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Program / Stream</span>
                  <strong className="text-slate-800">{studentData.program?.name?.en || studentData.student.programId} ({studentData.student.studyLevel})</strong>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Campus</span>
                  <strong className="text-slate-800">{typeof studentData.campus?.name === 'object' ? ((studentData.campus?.name as any)?.en || (studentData.campus?.name as any)?.om || (studentData.campus?.name as any)?.am || 'Main Campus') : (studentData.campus?.name || 'Main Campus')}</strong>
                </div>
              </div>

              {/* Cumulative Metrics Bar */}
              {studentData.cumulativeRecord && (
                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                  <div className="flex gap-6">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Accumulated Credits</span>
                      <strong className="text-lg font-mono text-slate-900">{studentData.cumulativeRecord.totalAccumulatedCredits}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Weighted Points</span>
                      <strong className="text-lg font-mono text-slate-900">{studentData.cumulativeRecord.totalAccumulatedWeightedPoints?.toFixed(2)}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black uppercase text-slate-500">Cumulative CGPA:</span>
                    <span 
                      className="px-3 py-1 rounded-lg text-white font-mono font-black text-base shadow-2xs"
                      style={{ backgroundColor: brandNavy }}
                    >
                      {studentData.cumulativeRecord.cgpa?.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              {/* Degree Course Results Table */}
              {studentData.degreeResults && studentData.degreeResults.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5 font-serif">
                    <BookOpen className="h-4 w-4" style={{ color: brandGold }} />
                    Degree Course Results Ledger ({studentData.degreeResults.length} Courses)
                  </h4>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[10px] font-bold uppercase">
                        <tr>
                          <th className="px-3 py-2">Code</th>
                          <th className="px-3 py-2">Course Title</th>
                          <th className="px-3 py-2 text-center">Credit Hours</th>
                          <th className="px-3 py-2 text-center">Raw Mark</th>
                          <th className="px-3 py-2 text-center">Letter Grade</th>
                          <th className="px-3 py-2 text-center">Grade Point</th>
                          <th className="px-3 py-2 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {studentData.degreeResults.map((r: any) => (
                          <tr key={r.id} className="hover:bg-slate-50/60">
                            <td className="px-3 py-2 font-bold font-mono text-slate-900">{r.courseCode}</td>
                            <td className="px-3 py-2 text-slate-700">{r.courseName}</td>
                            <td className="px-3 py-2 text-center font-bold font-mono">{r.creditHours}</td>
                            <td className="px-3 py-2 text-center font-bold font-mono">{r.mark}%</td>
                            <td className="px-3 py-2 text-center">
                              <span className="px-2 py-0.5 rounded font-black font-mono bg-slate-100">
                                {r.letterGrade}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center font-mono font-bold">{r.gradePoint?.toFixed(2)}</td>
                            <td className="px-3 py-2 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TVET Modules Table */}
              {studentData.tvetResults && studentData.tvetResults.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5 font-serif">
                    <BookOpen className="h-4 w-4" style={{ color: brandGold }} />
                    TVET Competency Modules Ledger ({studentData.tvetResults.length} Modules)
                  </h4>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[10px] font-bold uppercase">
                        <tr>
                          <th className="px-3 py-2">Code</th>
                          <th className="px-3 py-2">Module Title</th>
                          <th className="px-3 py-2 text-center">Total Hours</th>
                          <th className="px-3 py-2 text-center">Competency Score</th>
                          <th className="px-3 py-2 text-center">Result Status</th>
                          <th className="px-3 py-2 text-center">Ledger Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {studentData.tvetResults.map((r: any) => (
                          <tr key={r.id} className="hover:bg-slate-50/60">
                            <td className="px-3 py-2 font-bold font-mono text-slate-900">{r.moduleCode}</td>
                            <td className="px-3 py-2 text-slate-700">{r.moduleName}</td>
                            <td className="px-3 py-2 text-center font-bold font-mono">{r.totalHours} hrs</td>
                            <td className="px-3 py-2 text-center font-bold font-mono">{r.competencyScore}%</td>
                            <td className="px-3 py-2 text-center">
                              <span className={`px-2 py-0.5 rounded font-black font-mono text-[10px] ${
                                r.resultStatus === 'COMPETENT' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {r.resultStatus}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Semester Summaries & Reports */}
              {studentData.semesterRecords && studentData.semesterRecords.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5 font-serif">
                    <GraduationCap className="h-4 w-4" style={{ color: brandGold }} />
                    Official Semester Records & Reports ({studentData.semesterRecords.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {studentData.semesterRecords.map((s: any) => (
                      <div key={s.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900">{s.academicYear} — Semester {s.semester}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              {s.academicStatus || 'PASS'}
                            </span>
                          </div>
                          <div className="flex gap-4 mt-2 text-xs text-slate-600 font-mono">
                            <span>SGPA: <strong className="text-slate-900">{s.gpa?.toFixed(2)}</strong></span>
                            <span>CGPA: <strong className="text-slate-900">{s.cgpa?.toFixed(2)}</strong></span>
                            <span>Credits: <strong className="text-slate-900">{s.totalCredits}</strong></span>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-200 flex justify-end">
                          <button
                            onClick={() => onSelectGenerateReport?.(studentData.student.id, s.academicYear, s.semester)}
                            className="px-2.5 py-1 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-100 transition flex items-center gap-1"
                          >
                            <Printer className="h-3 w-3" />
                            View Grade Report
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              Search by Student ID, Application Number, or Student Name to inspect their official academic record.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
