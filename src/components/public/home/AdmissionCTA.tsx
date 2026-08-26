import React from 'react';

export const AdmissionCTA: React.FC = () => {
  return (
    <div className="py-16 px-6 bg-[#002244] text-white text-center">
      <div className="max-w-2xl mx-auto space-y-6">
        <h2 className="text-3xl font-bold">Ready to Start Your Journey?</h2>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button className="bg-[#C59B27] text-[#002244] font-bold px-8 py-4 rounded-xl text-sm uppercase tracking-wider">
            Apply Online Now
          </button>
          <button className="bg-white text-[#002244] font-bold px-8 py-4 rounded-xl text-sm uppercase tracking-wider">
            Apply via Telegram
          </button>
        </div>
      </div>
    </div>
  );
};
