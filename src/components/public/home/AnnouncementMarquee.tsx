import React from 'react';

export const AnnouncementMarquee: React.FC = () => {
  const content = "🎓 ADMISSIONS OPEN FOR 2026/27 ACADEMIC YEAR • DEGREE • TVET DIPLOMA • SHORT-TERM TRAINING • APPLY ONLINE OR VIA TELEGRAM BOT • REGISTRATION ACTIVE • ";
  
  return (
    <div className="w-full bg-[#002244] text-[#C59B27] py-2 overflow-hidden border-b border-[#C59B27]/30">
      <div className="mask-linear-edges">
        <div className="animate-marquee whitespace-nowrap text-xs font-bold uppercase tracking-wider">
          {content.repeat(4)}
        </div>
      </div>
    </div>
  );
};
