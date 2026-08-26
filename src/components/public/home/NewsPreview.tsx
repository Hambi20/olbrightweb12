import React from 'react';
import { Newspaper } from 'lucide-react';

export const NewsPreview: React.FC = () => {
  return (
    <div className="py-12 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-[#002244] text-center flex items-center justify-center gap-2">
          <Newspaper className="text-[#C59B27]" />
          Latest News
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map(i => (
            <div key={i} className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm space-y-1">
              <span className="text-[9px] font-bold text-[#C59B27] uppercase">August 2026</span>
              <h3 className="font-bold text-[#002244] text-xs">Important Announcement Title {i}</h3>
              <p className="text-[10px] text-slate-600 line-clamp-2">Short preview of the news content...</p>
              <button className="text-[#002244] font-bold text-[9px] uppercase underline">Read More</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
