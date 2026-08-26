import React from 'react';
import { UserCheck, ShieldCheck, FileCheck, MessageSquare } from 'lucide-react';

export const StudentServices: React.FC = () => {
  const services = [
    { label: 'Portal Login', icon: ShieldCheck },
    { label: 'Check Status', icon: UserCheck },
    { label: 'Verify Docs', icon: FileCheck },
    { label: 'Telegram Bot', icon: MessageSquare },
  ];

  return (
    <div className="py-12 px-6 bg-white">
      <div className="max-w-7xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-[#002244] text-center">Student Services</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {services.map((s, i) => (
            <div key={i} className="bg-slate-50 p-4 rounded-lg flex flex-col items-center text-center gap-2 border border-slate-100 hover:border-[#C59B27]/30 transition-all">
              <s.icon className="w-6 h-6 text-[#C59B27]" />
              <span className="text-[10px] font-bold text-[#002244] uppercase">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
