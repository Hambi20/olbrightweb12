import React, { useState } from 'react';
import { 
  CheckSquare, 
  Square, 
  CheckCheck, 
  History, 
  FileText, 
  Filter, 
  Search, 
  ArrowUpDown,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';

export interface ReviewTableRow {
  id: string;
  type: 'DEGREE' | 'TVET';
  studentDbId: string;
  studentId: string;
  studentName: string;
  campusId?: string;
  programId?: string;
  programName?: string;
  courseOrModuleId?: string;
  courseCode: string;
  courseName: string;
  department?: string;
  academicYear: string;
  semester: string;
  yearLevel?: number;
  mark: number;
  grade: string;
  creditsOrHours: number;
  gradePoint: number;
  weightedGradePoint: number;
  status: 'DRAFT' | 'APPROVED';
  updatedAt?: string;
  updatedBy?: string;
}

interface RegistrarReviewTableProps {
  rows: ReviewTableRow[];
  selectedIds: string[];
  onToggleSelectId: (id: string) => void;
  onSelectAll: (allSelected: boolean) => void;
  onApproveSelected: (selectedIds: string[]) => void;
  onApproveSingle: (row: ReviewTableRow) => void;
  onEditResult: (row: ReviewTableRow) => void;
  onViewStudentSlip: (studentId: string) => void;
  isLoading?: boolean;
  brandNavy?: string;
  brandGold?: string;
}

export const RegistrarReviewTable: React.FC<RegistrarReviewTableProps> = ({
  rows,
  selectedIds,
  onToggleSelectId,
  onSelectAll,
  onApproveSelected,
  onApproveSingle,
  onEditResult,
  onViewStudentSlip,
  isLoading = false,
  brandNavy = '#002244',
  brandGold = '#C59B27'
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'DRAFT' | 'APPROVED'>('ALL');
  const [sortField, setSortField] = useState<'studentId' | 'studentName' | 'courseCode' | 'mark' | 'status'>('studentName');
  const [sortAsc, setSortAsc] = useState(true);

  // Filter rows by search and status
  const filteredRows = rows.filter(r => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase().trim();
    return (
      r.studentId.toLowerCase().includes(q) ||
      r.studentName.toLowerCase().includes(q) ||
      r.courseCode.toLowerCase().includes(q) ||
      r.courseName.toLowerCase().includes(q)
    );
  }).sort((a, b) => {
    let valA = a[sortField] ?? '';
    let valB = b[sortField] ?? '';
    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();
    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const allFilteredSelected = filteredRows.length > 0 && filteredRows.every(r => selectedIds.includes(r.id));
  const draftRows = filteredRows.filter(r => r.status === 'DRAFT');
  const selectedDraftIds = selectedIds.filter(id => rows.find(r => r.id === id)?.status === 'DRAFT');

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden space-y-3" id="registrar-review-table-container">
      {/* Table Header & Action Controls */}
      <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-slate-50/50">
        <div>
          <div className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" style={{ color: brandNavy }} />
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 font-serif">
              OFFICIAL ACADEMIC RESULTS LEDGER & PRE-APPROVAL REVIEW
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit raw scores, letter grades, credit hours, grade points, and weighted points before final Senate approval.
          </p>
        </div>

        {/* Quick Batch Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {selectedDraftIds.length > 0 && (
            <button
              id="bulk-approve-selected-btn"
              onClick={() => onApproveSelected(selectedDraftIds)}
              className="px-4 py-2 text-xs font-bold text-white rounded-lg transition flex items-center gap-1.5 shadow-sm animate-pulse"
              style={{ backgroundColor: brandNavy }}
            >
              <CheckCheck className="h-4 w-4 text-emerald-400" />
              Approve Selected Drafts ({selectedDraftIds.length})
            </button>
          )}

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
            {(['ALL', 'DRAFT', 'APPROVED'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab === 'ALL' && `All (${rows.length})`}
                {tab === 'DRAFT' && `Drafts (${rows.filter(r => r.status === 'DRAFT').length})`}
                {tab === 'APPROVED' && `Approved (${rows.filter(r => r.status === 'APPROVED').length})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Student ID, Name, or Course Code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800"
          />
        </div>

        <div className="text-[11px] text-slate-500 font-medium self-end sm:self-center">
          Showing <strong className="text-slate-800 font-mono">{filteredRows.length}</strong> of <strong className="text-slate-800 font-mono">{rows.length}</strong> records
        </div>
      </div>

      {/* Professional Review Table */}
      <div className="overflow-x-auto border-t border-slate-200 max-h-[520px]">
        <table className="w-full text-left text-xs" id="official-review-table">
          <thead className="sticky top-0 bg-slate-100 border-b border-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider z-10 select-none">
            <tr>
              <th className="px-3 py-3 w-10 text-center">
                <button
                  onClick={() => onSelectAll(!allFilteredSelected)}
                  className="text-slate-500 hover:text-slate-800 transition"
                  title="Select / Deselect all"
                >
                  {allFilteredSelected ? (
                    <CheckSquare className="h-4 w-4 text-navy-900" style={{ color: brandNavy }} />
                  ) : (
                    <Square className="h-4 w-4 text-slate-400" />
                  )}
                </button>
              </th>
              <th 
                className="px-3 py-3 cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('studentId')}
              >
                <div className="flex items-center gap-1">
                  Student ID
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="px-3 py-3 cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('studentName')}
              >
                <div className="flex items-center gap-1">
                  Student Name
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="px-3 py-3 cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('courseCode')}
              >
                <div className="flex items-center gap-1">
                  Course / Module
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th 
                className="px-3 py-3 text-center cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('mark')}
              >
                <div className="flex items-center justify-center gap-1">
                  Mark / Result
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th className="px-3 py-3 text-center">Grade</th>
              <th className="px-3 py-3 text-center">Credit / Hours</th>
              <th className="px-3 py-3 text-center">Grade Point</th>
              <th className="px-3 py-3 text-center">Weighted Point</th>
              <th 
                className="px-3 py-3 text-center cursor-pointer hover:bg-slate-200/60 transition"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center justify-center gap-1">
                  Status
                  <ArrowUpDown className="h-3 w-3 text-slate-400" />
                </div>
              </th>
              <th className="px-3 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-12 text-center text-slate-400 text-xs">
                  No academic result records match the selected workflow filters.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => {
                const isSelected = selectedIds.includes(row.id);
                const isDraft = row.status === 'DRAFT';

                return (
                  <tr 
                    key={row.id}
                    className={`hover:bg-slate-50/80 transition ${
                      isSelected ? 'bg-slate-50 ring-1 ring-inset ring-slate-200' : ''
                    } ${isDraft ? 'bg-amber-50/20' : ''}`}
                  >
                    {/* Checkbox */}
                    <td className="px-3 py-2.5 text-center">
                      <button
                        onClick={() => onToggleSelectId(row.id)}
                        className="text-slate-400 hover:text-slate-700"
                      >
                        {isSelected ? (
                          <CheckSquare className="h-4 w-4 text-navy-900" style={{ color: brandNavy }} />
                        ) : (
                          <Square className="h-4 w-4 text-slate-300" />
                        )}
                      </button>
                    </td>

                    {/* Student ID */}
                    <td className="px-3 py-2.5 font-bold font-mono text-slate-900">
                      <button
                        onClick={() => onViewStudentSlip(row.studentId)}
                        className="hover:underline text-left text-navy-900"
                        style={{ color: brandNavy }}
                        title="Click to view full student academic record"
                      >
                        {row.studentId}
                      </button>
                    </td>

                    {/* Student Name */}
                    <td className="px-3 py-2.5 text-slate-800">
                      <div className="font-bold">{row.studentName}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[180px]">{row.programName || row.type}</div>
                    </td>

                    {/* Course / Module */}
                    <td className="px-3 py-2.5 text-slate-700">
                      <span className="font-bold font-mono text-slate-900 mr-1.5">{row.courseCode}</span>
                      <span className="text-[11px] text-slate-500 block truncate max-w-[200px]">{row.courseName}</span>
                    </td>

                    {/* Mark / Result */}
                    <td className="px-3 py-2.5 text-center font-bold font-mono text-slate-900">
                      <span className="px-2 py-0.5 rounded bg-slate-100">
                        {row.mark}%
                      </span>
                    </td>

                    {/* Grade */}
                    <td className="px-3 py-2.5 text-center">
                      <span className={`px-2 py-0.5 rounded font-black font-mono text-[11px] ${
                        row.grade === 'A+' || row.grade === 'A' || row.grade === 'A-' || row.grade === 'COMPETENT'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.grade === 'F' || row.grade === 'NYC' || row.grade === 'NOT_YET_COMPETENT'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-slate-100 text-slate-800'
                      }`}>
                        {row.grade}
                      </span>
                    </td>

                    {/* Credit / Hours */}
                    <td className="px-3 py-2.5 text-center font-bold text-slate-700 font-mono">
                      {row.creditsOrHours} {row.type === 'TVET' ? 'hrs' : 'cr'}
                    </td>

                    {/* Grade Point */}
                    <td className="px-3 py-2.5 text-center font-mono font-bold text-slate-800">
                      {row.gradePoint?.toFixed(2)}
                    </td>

                    {/* Weighted Point */}
                    <td className="px-3 py-2.5 text-center font-mono font-extrabold text-navy-900" style={{ color: brandNavy }}>
                      {row.weightedGradePoint?.toFixed(2)}
                    </td>

                    {/* Status */}
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                        row.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {row.status === 'APPROVED' ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            APPROVED
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3 text-amber-600" />
                            DRAFT
                          </>
                        )}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-3 py-2.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {isDraft ? (
                          <button
                            onClick={() => onApproveSingle(row)}
                            className="px-2 py-1 text-[10px] font-bold text-white rounded bg-emerald-600 hover:bg-emerald-700 transition"
                            title="Approve & promote to Official Ledger"
                          >
                            Approve
                          </button>
                        ) : (
                          <button
                            onClick={() => onEditResult(row)}
                            className="px-2 py-1 text-[10px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition flex items-center gap-1"
                            title="Audited Grade Correction"
                          >
                            <History className="h-3 w-3 text-amber-600" />
                            Correct
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
