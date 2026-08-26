import React from 'react';
import {
  PlusCircle,
  FileSpreadsheet,
  Eye,
  AlertOctagon,
  Clock,
  CheckSquare,
  CheckCheck,
  History,
  FileText,
  Search
} from 'lucide-react';

export type RegistrarActionId = 
  | 'MANUAL_ENTRY'
  | 'IMPORT_EXCEL'
  | 'PREVIEW_IMPORT'
  | 'VALIDATION_ERRORS'
  | 'DRAFT_RESULTS'
  | 'REVIEW_RESULTS'
  | 'APPROVE_RESULTS'
  | 'CORRECT_APPROVED'
  | 'GENERATE_GRADE_REPORT'
  | 'SEARCH_STUDENT';

interface ActionItem {
  id: RegistrarActionId;
  label: string;
  number: number;
  icon: React.ElementType;
  badge?: string | number;
  badgeColor?: string;
  description: string;
}

interface RegistrarActionToolbarProps {
  activeAction: RegistrarActionId;
  onSelectAction: (actionId: RegistrarActionId) => void;
  draftCount: number;
  errorCount: number;
  hasActiveImport: boolean;
  brandNavy?: string;
  brandGold?: string;
}

export const RegistrarActionToolbar: React.FC<RegistrarActionToolbarProps> = ({
  activeAction,
  onSelectAction,
  draftCount,
  errorCount,
  hasActiveImport,
  brandNavy = '#002244',
  brandGold = '#C59B27'
}) => {
  const actions: ActionItem[] = [
    {
      id: 'MANUAL_ENTRY',
      number: 1,
      label: 'Enter Result Manually',
      icon: PlusCircle,
      description: 'Record single student course/module grade'
    },
    {
      id: 'IMPORT_EXCEL',
      number: 2,
      label: 'Import Excel',
      icon: FileSpreadsheet,
      badge: 'Degree & TVET',
      badgeColor: 'bg-emerald-100 text-emerald-800',
      description: 'Upload institutional slips or score sheets'
    },
    {
      id: 'PREVIEW_IMPORT',
      number: 3,
      label: 'Preview Import',
      icon: Eye,
      badge: hasActiveImport ? 'Ready' : undefined,
      badgeColor: 'bg-indigo-100 text-indigo-800',
      description: 'Dry-run verification & sample student slips'
    },
    {
      id: 'VALIDATION_ERRORS',
      number: 4,
      label: 'Validation Errors',
      icon: AlertOctagon,
      badge: errorCount > 0 ? `${errorCount} Issues` : '0 Errors',
      badgeColor: errorCount > 0 ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-600',
      description: 'Inspect formatting, conflict, and credit errors'
    },
    {
      id: 'DRAFT_RESULTS',
      number: 5,
      label: 'Draft Results',
      icon: Clock,
      badge: draftCount > 0 ? `${draftCount} Drafts` : undefined,
      badgeColor: 'bg-amber-100 text-amber-800',
      description: 'Unapproved marks staged for audit'
    },
    {
      id: 'REVIEW_RESULTS',
      number: 6,
      label: 'Review Results',
      icon: CheckSquare,
      description: 'Professional review table with weighted points'
    },
    {
      id: 'APPROVE_RESULTS',
      number: 7,
      label: 'Approve Results',
      icon: CheckCheck,
      badge: draftCount > 0 ? 'Action Req.' : undefined,
      badgeColor: 'bg-emerald-100 text-emerald-800',
      description: 'Promote to permanent ledger & trigger SGPA'
    },
    {
      id: 'CORRECT_APPROVED',
      number: 8,
      label: 'Correct Approved Result',
      icon: History,
      description: 'Audited post-approval override with reason'
    },
    {
      id: 'GENERATE_GRADE_REPORT',
      number: 9,
      label: 'Generate Grade Report',
      icon: FileText,
      description: 'Official verified Semester Grade Reports'
    },
    {
      id: 'SEARCH_STUDENT',
      number: 10,
      label: 'Search Academic Record',
      icon: Search,
      description: 'Student transcript lookup by ID or Name'
    }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4" id="registrar-action-toolbar">
      <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 font-serif">
            REGISTRAR ACTION HUB (10 Standard Actions)
          </span>
        </div>
        <span className="text-[10px] text-slate-400 font-medium hidden sm:inline-block">
          Select an action to execute registrar tasks
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {actions.map((act) => {
          const Icon = act.icon;
          const isActive = activeAction === act.id;

          return (
            <button
              key={act.id}
              id={`registrar-action-btn-${act.id.toLowerCase()}`}
              onClick={() => onSelectAction(act.id)}
              className={`p-3 rounded-lg border text-left transition relative flex flex-col justify-between group ${
                isActive
                  ? 'border-slate-900 shadow-sm ring-1 ring-slate-900 bg-slate-50/90'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-black font-mono text-slate-400">
                    #{act.number}
                  </span>
                  {act.badge && (
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${act.badgeColor || 'bg-slate-100 text-slate-600'}`}>
                      {act.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div 
                    className={`p-1.5 rounded-md shrink-0 transition ${
                      isActive ? 'text-white' : 'text-slate-700 bg-slate-100 group-hover:bg-slate-200'
                    }`}
                    style={{ backgroundColor: isActive ? brandNavy : undefined }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-900 leading-tight">
                    {act.label}
                  </span>
                </div>
              </div>

              <p className="text-[10px] text-slate-500 mt-2 line-clamp-1">
                {act.description}
              </p>

              {isActive && (
                <div 
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-lg"
                  style={{ backgroundColor: brandGold }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
