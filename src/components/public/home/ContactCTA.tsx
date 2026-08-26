import React from 'react';
import { Phone, Mail } from 'lucide-react';

export const ContactCTA: React.FC = () => {
  return (
    <div className="py-12 px-6 bg-slate-900 text-white text-center">
      <div className="max-w-xl mx-auto space-y-4">
        <h2 className="text-xl font-bold">Have Questions?</h2>
        <div className="flex justify-center gap-6">
          <div className="flex items-center gap-2 text-xs"><Phone className="w-4 h-4 text-[#C59B27]" /> +251 25 111 2233</div>
          <div className="flex items-center gap-2 text-xs"><Mail className="w-4 h-4 text-[#C59B27]" /> info@ol-bright.edu</div>
        </div>
        <button className="bg-[#C59B27] text-[#002244] font-bold px-6 py-3 rounded-xl text-xs uppercase">
          Contact Us
        </button>
      </div>
    </div>
  );
};
