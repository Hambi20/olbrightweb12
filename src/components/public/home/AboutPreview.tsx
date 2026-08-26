import React from 'react';
import { BookOpen } from 'lucide-react';

export const AboutPreview: React.FC = () => {
  return (
    <div className="bg-slate-50 py-12 px-6">
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-8 items-center">
        <div className="flex-1 space-y-4">
          <h2 className="text-2xl font-bold text-[#002244] flex items-center gap-2">
            <BookOpen className="text-[#C59B27]" />
            About OL-BRIGHT
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            OL-BRIGHT International College is dedicated to providing high-quality educational experiences 
            through practical training and accredited programs. With campuses in Dire Dawa, Nekemte, and Harar, 
            we empower students with skills for the future.
          </p>
          <button className="text-[#C59B27] font-bold text-xs uppercase hover:underline">
            Learn More About OL-BRIGHT →
          </button>
        </div>
        <div className="w-full md:w-1/3 aspect-video bg-slate-200 rounded-2xl flex items-center justify-center text-slate-400">
          [ College Visual Placeholder ]
        </div>
      </div>
    </div>
  );
};
