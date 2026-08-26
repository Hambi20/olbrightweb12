import React from 'react';
import { ChevronRight } from 'lucide-react';

interface JourneyStagesProps {
  studentJourneyStages: any[];
  onNavigate: (tab: any) => void;
}

export const JourneyStages: React.FC<JourneyStagesProps> = ({ studentJourneyStages, onNavigate }) => {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold font-serif text-[#002244] tracking-tight">
          YOUR JOURNEY WITH OL-BRIGHT
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Explore your educational journey from discovery to graduation.
        </p>
      </div>

      {/* Horizontal Scroll for Mobile, Grid for Desktop */}
      <div className="flex gap-4 overflow-x-auto pb-4 sm:grid sm:grid-cols-4 lg:grid-cols-7 sm:gap-3">
        {studentJourneyStages.map((stage) => {
          const Icon = stage.icon;
          return (
            <div 
              key={stage.step}
              className="flex-shrink-0 w-48 sm:w-auto rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col justify-between space-y-3 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black font-mono text-[#C59B27] bg-[#C59B27]/10 px-2 py-0.5 rounded-md">
                    {stage.step}
                  </span>
                  <Icon className="h-4 w-4 text-[#002244]" />
                </div>
                <h3 className="text-xs font-bold text-[#002244] font-serif leading-tight">
                  {stage.title}
                </h3>
              </div>
              <button
                onClick={() => onNavigate(stage.actionTab)}
                className="text-[10px] font-bold text-[#C59B27] hover:underline"
              >
                View Details →
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
