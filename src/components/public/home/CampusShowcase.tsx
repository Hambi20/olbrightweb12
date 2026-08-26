import React from 'react';
import { Building2, Phone, MapPin } from 'lucide-react';

interface CampusShowcaseProps {
  campusesData: any[];
  selectedCampus: 'dire_dawa' | 'nekemte' | 'harar';
  setSelectedCampus: (c: 'dire_dawa' | 'nekemte' | 'harar') => void;
  onNavigate: (tab: any) => void;
}

function getText(val: any, fallback: string = ''): string {
  if (!val) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    return val.en || val.am || val.om || fallback;
  }
  return String(val);
}

export const CampusShowcase: React.FC<CampusShowcaseProps> = ({ campusesData, selectedCampus, setSelectedCampus, onNavigate }) => {
  // Use real data if available, otherwise static
  const campuses = campusesData.length > 0 ? campusesData : [
    { id: 'dire_dawa', name: 'Dire Dawa Main Campus', address: 'Ozzie Plaza, Dire Dawa', phone: '+251 91 578 3741' },
    { id: 'nekemte', name: 'Nekemte Campus', address: 'Near Bus Station, Nekemte', phone: '0911 29 78 81' },
    { id: 'harar', name: 'Harar Campus', address: 'Center, Harar', phone: '+251 25 666 7788' },
  ];

  const currentCampus = campuses.find(c => c.id === selectedCampus) || campuses[0];

  return (
    <div className="py-12 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-[#002244] text-center font-serif">Our Campuses</h2>
        
        <div className="flex flex-wrap justify-center gap-2">
          {campuses.map(c => {
            const name = getText(c.name, c.id);
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCampus(c.id as any)}
                className={`rounded-full px-5 py-2 text-xs font-bold transition-all border ${
                  selectedCampus === c.id ? 'bg-[#002244] text-white border-[#002244]' : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>

        {currentCampus && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#002244] text-[#C59B27] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-[#002244] text-base font-serif">{getText(currentCampus.name, 'Campus')}</h3>
            <div className="text-xs text-slate-600 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C59B27] shrink-0" />
              <span>{getText(currentCampus.address || currentCampus.location, 'Location')}</span>
            </div>
            {currentCampus.phone && (
              <div className="text-xs text-slate-600 flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>{currentCampus.phone}</span>
              </div>
            )}
            <div className="pt-2">
              <button onClick={() => onNavigate('REGISTER_WEBAPP')} className="text-[#C59B27] font-bold text-xs uppercase hover:underline flex items-center gap-1 min-h-[44px]">
                Apply Now →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
