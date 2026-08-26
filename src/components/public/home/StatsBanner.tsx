import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface StatsBannerProps {
  liveStats: any[];
}

export const StatsBanner: React.FC<StatsBannerProps> = ({ liveStats }) => {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {liveStats.map((stat: any, idx: number) => {
          const Icon = stat.icon;
          return (
            <div 
              key={idx}
              className="rounded-lg bg-white border border-slate-100 p-3 text-center shadow-sm"
            >
              <Icon className="mx-auto h-4 w-4 text-[#C59B27] mb-1" />
              <div className="text-xl font-extrabold text-[#002244] font-serif">{stat.value}</div>
              <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
