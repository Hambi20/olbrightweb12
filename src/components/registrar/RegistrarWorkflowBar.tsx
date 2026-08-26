import React from 'react';
import { 
  Building2, 
  GraduationCap, 
  Layers, 
  Calendar, 
  Clock, 
  Users, 
  FileText,
  ChevronRight,
  Filter
} from 'lucide-react';

export interface WorkflowFilters {
  campusId: string;
  department: string;
  programId: string;
  academicYear: string;
  semester: string;
  yearLevel: string;
}

interface RegistrarWorkflowBarProps {
  filters: WorkflowFilters;
  onChangeFilters: (filters: WorkflowFilters) => void;
  campuses: any[];
  programs: any[];
  courses: any[];
  tvetModules: any[];
  matchingStudentsCount: number;
  matchingResultsCount: number;
  draftResultsCount: number;
  brandNavy?: string;
  brandGold?: string;
}

export const RegistrarWorkflowBar: React.FC<RegistrarWorkflowBarProps> = ({
  filters,
  onChangeFilters,
  campuses,
  programs,
  courses,
  tvetModules,
  matchingStudentsCount,
  matchingResultsCount,
  draftResultsCount,
  brandNavy = '#002244',
  brandGold = '#C59B27'
}) => {
  // Extract unique departments from courses and programs
  const departments = Array.from(new Set([
    'All Departments',
    ...courses.map(c => c.department).filter(Boolean),
    'Accounting & Finance',
    'Computer Science & IT',
    'Business Management',
    'Health & Nursing Sciences',
    'TVET Occupational Training'
  ]));

  const filteredPrograms = programs.filter(p => {
    if (!filters.department || filters.department === 'All Departments') return true;
    return p.department === filters.department || p.name?.en?.toLowerCase().includes(filters.department.toLowerCase());
  });

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden" id="registrar-linear-workflow-bar">
      {/* Top Banner: Workflow Header */}
      <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: brandGold }} />
          <span className="text-xs font-black uppercase tracking-wider text-slate-800 font-serif">
            REGISTRAR DAILY WORKFLOW PIPELINE
          </span>
          <span className="hidden sm:inline-block text-[11px] text-slate-400 font-medium">
            (Select Campus → Department → Program → Academic Year → Semester → Year/Level → Students → Results)
          </span>
        </div>

        {/* Live matching counts */}
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white border border-slate-200 text-slate-700 flex items-center gap-1.5 shadow-2xs">
            <Users className="h-3.5 w-3.5 text-slate-500" />
            Students: <strong className="text-slate-900 font-mono">{matchingStudentsCount}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white border border-slate-200 text-slate-700 flex items-center gap-1.5 shadow-2xs">
            <FileText className="h-3.5 w-3.5 text-slate-500" />
            Total Results: <strong className="text-slate-900 font-mono">{matchingResultsCount}</strong>
          </span>
          {draftResultsCount > 0 && (
            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-1.5 animate-pulse">
              Pending Draft: <strong className="font-mono">{draftResultsCount}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Interactive Step-by-Step Selectors */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Step 1: Campus */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
            <Building2 className="h-3 w-3" style={{ color: brandGold }} />
            1. Campus
          </label>
          <select
            id="workflow-select-campus"
            value={filters.campusId}
            onChange={(e) => onChangeFilters({ ...filters, campusId: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800 transition"
          >
            <option value="ALL">All Campuses</option>
            {campuses.map(c => (
              <option key={c.id} value={c.id}>{typeof c.name === 'object' ? ((c.name as any)?.en || (c.name as any)?.om || (c.name as any)?.am || c.id) : c.name}</option>
            ))}
          </select>
        </div>

        {/* Step 2: Department */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
            <Layers className="h-3 w-3" style={{ color: brandGold }} />
            2. Department
          </label>
          <select
            id="workflow-select-department"
            value={filters.department}
            onChange={(e) => onChangeFilters({ ...filters, department: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800 transition"
          >
            {departments.map((d, i) => (
              <option key={i} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Step 3: Program */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
            <GraduationCap className="h-3 w-3" style={{ color: brandGold }} />
            3. Program
          </label>
          <select
            id="workflow-select-program"
            value={filters.programId}
            onChange={(e) => onChangeFilters({ ...filters, programId: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800 transition"
          >
            <option value="ALL">All Programs</option>
            {filteredPrograms.map(p => (
              <option key={p.id} value={p.id}>
                {typeof p.name === 'object' ? ((p.name as any)?.en || (p.name as any)?.om || (p.name as any)?.am || p.id) : p.name} ({p.studyLevel === 'DEGREE' ? 'Degree' : 'TVET'})
              </option>
            ))}
          </select>
        </div>

        {/* Step 4: Academic Year */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
            <Calendar className="h-3 w-3" style={{ color: brandGold }} />
            4. Academic Year
          </label>
          <select
            id="workflow-select-academicyear"
            value={filters.academicYear}
            onChange={(e) => onChangeFilters({ ...filters, academicYear: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800 transition"
          >
            <option value="ALL">All Years</option>
            <option value="2025/2026">2025/2026</option>
            <option value="2026/2027">2026/2027</option>
            <option value="2024/2025">2024/2025</option>
          </select>
        </div>

        {/* Step 5: Semester */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
            <Clock className="h-3 w-3" style={{ color: brandGold }} />
            5. Semester
          </label>
          <select
            id="workflow-select-semester"
            value={filters.semester}
            onChange={(e) => onChangeFilters({ ...filters, semester: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800 transition"
          >
            <option value="ALL">All Semesters</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
            <option value="3">Semester 3 (Kiremt)</option>
          </select>
        </div>

        {/* Step 6: Year / Level */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
            <Filter className="h-3 w-3" style={{ color: brandGold }} />
            6. Year / Level
          </label>
          <select
            id="workflow-select-yearlevel"
            value={filters.yearLevel}
            onChange={(e) => onChangeFilters({ ...filters, yearLevel: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800 transition"
          >
            <option value="ALL">All Levels / Years</option>
            <option value="1">Year 1 / Level I-II</option>
            <option value="2">Year 2 / Level III</option>
            <option value="3">Year 3 / Level IV</option>
            <option value="4">Year 4 / Level V</option>
          </select>
        </div>
      </div>
    </div>
  );
};
