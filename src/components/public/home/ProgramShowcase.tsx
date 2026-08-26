import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface ProgramShowcaseProps {
  onNavigate: (tab: any) => void;
}

export const ProgramShowcase: React.FC<ProgramShowcaseProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'DEGREE' | 'TVET' | 'SHORT'>('DEGREE');

  // ... (use existing data from HomePage.tsx here or pass as props)
  
  return (
    <div className="py-12 px-6 bg-white">
      <div className="max-w-7xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-[#002244] text-center flex items-center justify-center gap-2">
          <GraduationCap className="text-[#C59B27]" />
          Our Programs
        </h2>
        
        <div className="flex justify-center gap-2 border-b border-slate-200">
          {(['DEGREE', 'TVET', 'SHORT'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs font-bold uppercase transition-all ${activeTab === tab ? 'text-[#C59B27] border-b-2 border-[#C59B27]' : 'text-slate-500'}`}
            >
              {tab === 'DEGREE' ? 'Degree' : tab === 'TVET' ? 'TVET' : 'Short-Term'}
            </button>
          ))}
        </div>
        
        {/* ... render based on activeTab */}
        
        <div className="text-center pt-4">
          <button onClick={() => onNavigate('PROGRAMS')} className="bg-[#002244] text-white px-6 py-3 rounded-xl font-bold text-xs uppercase">
            View All Programs →
          </button>
        </div>
      </div>
    </div>
  );
};
