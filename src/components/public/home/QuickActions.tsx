import React from 'react';
import { Send, UserCheck, ShieldCheck, MessageSquare } from 'lucide-react';

interface QuickActionsProps {
  onNavigate: (tab: any) => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onNavigate }) => {
  const actions = [
    { label: 'Apply Now', icon: Send, tab: 'APPLY' },
    { label: 'Status Lookup', icon: UserCheck, tab: 'SIS' },
    { label: 'Student Portal', icon: ShieldCheck, tab: 'SIS' },
    { label: 'Telegram Bot', icon: MessageSquare, tab: 'APPLY' },
  ];

  return (
    <div className="bg-white py-6 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {actions.map((action, i) => (
          <button
            key={i}
            onClick={() => onNavigate(action.tab)}
            className="flex flex-col items-center justify-center p-3 bg-slate-50 hover:bg-[#002244]/5 rounded-lg transition-all border border-slate-100 hover:border-[#C59B27]/30"
          >
            <action.icon className="w-5 h-5 text-[#C59B27] mb-1" />
            <span className="text-[10px] font-bold text-[#002244] uppercase">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
