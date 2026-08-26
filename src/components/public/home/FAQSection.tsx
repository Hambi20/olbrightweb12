import React, { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

export const FAQSection: React.FC = () => {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="py-12 px-6 bg-white">
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-[#002244] text-center flex items-center justify-center gap-2">
          <HelpCircle className="text-[#C59B27]" />
          Frequently Asked Questions
        </h2>
        {[1, 2, 3].map(i => (
          <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
            <button 
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full p-4 text-left font-bold text-xs text-[#002244] flex justify-between items-center bg-slate-50"
            >
              Question {i} placeholder?
              <ChevronDown className={`w-4 h-4 transition-transform ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <div className="p-4 text-xs text-slate-600 bg-white">Answer placeholder content...</div>}
          </div>
        ))}
      </div>
    </div>
  );
};
