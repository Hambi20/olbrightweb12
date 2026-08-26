import React from 'react';
import { 
  Users, 
  BookOpen, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Copy, 
  AlertOctagon, 
  Clock,
  ShieldCheck,
  Award
} from 'lucide-react';

export interface ExcelImportSummaryData {
  totalStudents: number;
  totalCoursesOrModules: number;
  validRecords: number;
  warnings: number;
  errors: number;
  duplicates: number;
  conflicts: number;
  draftRecords: number;
}

interface RegistrarExcelImportSummaryProps {
  summary: ExcelImportSummaryData;
  filename?: string;
  structureType?: string;
  brandNavy?: string;
  brandGold?: string;
}

export const RegistrarExcelImportSummary: React.FC<RegistrarExcelImportSummaryProps> = ({
  summary,
  filename,
  structureType = 'INSTITUTIONAL_BLOCKS',
  brandNavy = '#002244',
  brandGold = '#C59B27'
}) => {
  const metrics = [
    {
      id: 'metric-total-students',
      label: 'TOTAL STUDENTS',
      value: summary.totalStudents,
      icon: Users,
      bgClass: 'bg-slate-50 border-slate-200',
      textClass: 'text-slate-900',
      desc: 'Extracted student records'
    },
    {
      id: 'metric-total-courses',
      label: 'TOTAL COURSES/MODULES',
      value: summary.totalCoursesOrModules,
      icon: BookOpen,
      bgClass: 'bg-slate-50 border-slate-200',
      textClass: 'text-slate-900',
      desc: 'Unique course codes'
    },
    {
      id: 'metric-valid-records',
      label: 'VALID RECORDS',
      value: summary.validRecords,
      icon: CheckCircle2,
      bgClass: 'bg-emerald-50 border-emerald-200',
      textClass: 'text-emerald-800',
      desc: 'Passed calculation safety'
    },
    {
      id: 'metric-warnings',
      label: 'WARNINGS',
      value: summary.warnings,
      icon: AlertTriangle,
      bgClass: summary.warnings > 0 ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200',
      textClass: summary.warnings > 0 ? 'text-amber-800' : 'text-slate-600',
      desc: 'Minor non-blocking issues'
    },
    {
      id: 'metric-errors',
      label: 'ERRORS',
      value: summary.errors,
      icon: XCircle,
      bgClass: summary.errors > 0 ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200',
      textClass: summary.errors > 0 ? 'text-red-800' : 'text-slate-600',
      desc: 'Invalid format / out of bounds'
    },
    {
      id: 'metric-duplicates',
      label: 'DUPLICATES',
      value: summary.duplicates,
      icon: Copy,
      bgClass: summary.duplicates > 0 ? 'bg-orange-50 border-orange-200' : 'bg-slate-50 border-slate-200',
      textClass: summary.duplicates > 0 ? 'text-orange-800' : 'text-slate-600',
      desc: 'Identical rows detected'
    },
    {
      id: 'metric-conflicts',
      label: 'CONFLICTS',
      value: summary.conflicts,
      icon: AlertOctagon,
      bgClass: summary.conflicts > 0 ? 'bg-rose-100 border-rose-300 ring-1 ring-rose-400' : 'bg-slate-50 border-slate-200',
      textClass: summary.conflicts > 0 ? 'text-rose-900 font-extrabold' : 'text-slate-600',
      desc: 'Overwrites approved DB marks'
    },
    {
      id: 'metric-draft-records',
      label: 'DRAFT RECORDS',
      value: summary.draftRecords,
      icon: Clock,
      bgClass: 'bg-indigo-50 border-indigo-200',
      textClass: 'text-indigo-800',
      desc: 'Staged for Registrar review'
    }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-4" id="excel-import-summary-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-serif">
              EXCEL IMPORT SAFETY & VERIFICATION SUMMARY
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Comprehensive 8-metric pre-flight validation by OL-BRIGHT Registrar Engine
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {structureType && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-mono">
              Structure: {structureType}
            </span>
          )}
          {filename && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-navy-50 text-navy-900 border border-navy-200 font-mono" style={{ color: brandNavy }}>
              File: {filename}
            </span>
          )}
        </div>
      </div>

      {/* 8-Metric Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {metrics.map(m => {
          const Icon = m.icon;
          return (
            <div 
              key={m.id}
              id={m.id}
              className={`p-3 rounded-lg border text-center transition ${m.bgClass}`}
            >
              <div className="flex items-center justify-center mb-1 text-slate-400">
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-[9px] font-black uppercase tracking-wider text-slate-500 leading-tight">
                {m.label}
              </p>
              <p className={`text-xl font-black mt-1 font-mono ${m.textClass}`}>
                {m.value}
              </p>
              <p className="text-[8px] text-slate-400 font-medium mt-1 truncate">
                {m.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
