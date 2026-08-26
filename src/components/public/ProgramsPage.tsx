import React, { useState, useEffect } from 'react';
import { safeFetchJson, renderText } from '../../lib/api';
import { 
  BookOpen, 
  Clock, 
  GraduationCap, 
  CheckCircle, 
  Filter, 
  Building2, 
  ArrowRight, 
  Award, 
  Search
} from 'lucide-react';

interface ProgramsPageProps {
  onNavigate: (tab: any) => void;
}

interface ProgramItem {
  id: string;
  name: { en?: string; am?: string; om?: string } | string;
  campusIds: string[];
  studyLevel: string;
  duration: { en?: string } | string;
  entryRequirements: { en?: string } | string;
  tuitionFee: number;
  registrationFee: number;
  campusFees?: Record<string, { registrationFee: number; tuitionFee: number }>;
}

export const ProgramsPage: React.FC<ProgramsPageProps> = ({ onNavigate }) => {
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [campuses, setCampuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampus, setSelectedCampus] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await safeFetchJson('/api/public-data');
        if (data) {
          if (Array.isArray(data.programs)) {
            setPrograms(data.programs);
          }
          if (Array.isArray(data.campuses)) {
            setCampuses(data.campuses.filter((c: any) => c.status === 'ACTIVE'));
          }
        }
      } catch (err) {
        console.error('Error loading public programs & campuses:', err);
      } finally {
        setLoading(false);
      }
    }
    void loadData();
  }, []);

  const getProgramTitle = (prog: ProgramItem): string => {
    if (typeof prog.name === 'string') return prog.name;
    return prog.name?.en || prog.id;
  };

  const getDurationText = (prog: ProgramItem): string => {
    if (typeof prog.duration === 'string') return prog.duration;
    return prog.duration?.en || 'Flexible Duration';
  };

  const getEntryRequirements = (prog: ProgramItem): string => {
    if (typeof prog.entryRequirements === 'string') return prog.entryRequirements;
    return prog.entryRequirements?.en || 'Standard Criteria';
  };

  const filteredPrograms = programs.filter((p) => {
    if (selectedCampus !== 'ALL' && !p.campusIds?.includes(selectedCampus)) {
      return false;
    }
    if (selectedLevel !== 'ALL') {
      if (selectedLevel === 'DEGREE' && p.studyLevel !== 'DEGREE') return false;
      if (selectedLevel === 'DIPLOMA' && p.studyLevel !== 'DIPLOMA' && p.studyLevel !== 'TVET') return false;
      if (selectedLevel === 'SHORT_TRAINING' && p.studyLevel !== 'SHORT_TRAINING') return false;
    }
    if (searchQuery.trim()) {
      const title = getProgramTitle(p).toLowerCase();
      if (!title.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="space-y-12 pb-12 bg-[#F8FAFC]">
      
      {/* HEADER BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-[#002244] border-b-4 border-[#C59B27] p-8 sm:p-14 text-white shadow-xl">
        <div className="relative z-10 space-y-4 max-w-3xl">
          <span className="inline-block rounded bg-[#C59B27] px-3 py-1 text-[10px] font-black uppercase text-[#002244]">
            Academic Catalog 2026/27
          </span>
          <h1 className="text-3xl sm:text-5xl font-black font-serif">
            Accredited Academic Programs
          </h1>
          <p className="text-sm sm:text-base text-slate-200 font-normal leading-relaxed">
            Discover our industry-aligned Bachelor Degree, TVET Level 1-4 Diplomas, and practical Short-term ICT Certificates in Dire Dawa &amp; Nekemte.
          </p>
        </div>
      </section>

      {/* FILTER & SEARCH CONTROL BAR */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Search Box */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search program title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-[#002244] focus:outline-none"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              
              {/* Level Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-[#002244]" />
                <span className="text-xs font-bold text-slate-600">Level:</span>
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#002244] focus:outline-none"
                >
                  <option value="ALL">All Levels</option>
                  <option value="DEGREE">Undergraduate Degree</option>
                  <option value="DIPLOMA">TVET Diploma</option>
                  <option value="SHORT_TRAINING">Short Courses</option>
                </select>
              </div>

              {/* Campus Filter */}
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#002244]" />
                <span className="text-xs font-bold text-slate-600">Campus:</span>
                <select
                  value={selectedCampus}
                  onChange={(e) => setSelectedCampus(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#002244] focus:outline-none"
                >
                  <option value="ALL">All Campuses</option>
                  {campuses.map(c => (
                    <option key={c.id} value={c.id}>
                      {renderText(c.name, c.id)}
                    </option>
                  ))}
                  {campuses.length === 0 && (
                    <>
                      <option value="dire_dawa">Dire Dawa Main</option>
                      <option value="nekemte">Nekemte Campus</option>
                    </>
                  )}
                </select>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* PROGRAM CARDS LIST */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading academic catalog...</div>
        ) : filteredPrograms.length === 0 ? (
          <div className="p-12 text-center rounded-xl border border-slate-200 bg-white text-xs text-slate-500">
            No programs match the selected filter criteria. Try clearing search or switching campus.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((prog) => {
              const title = getProgramTitle(prog);
              const duration = getDurationText(prog);
              const entryReq = getEntryRequirements(prog);

              const isDegree = prog.studyLevel === 'DEGREE';
              const isDiploma = prog.studyLevel === 'DIPLOMA' || prog.studyLevel === 'TVET';

              const effectiveTuition = (selectedCampus !== 'ALL' && prog.campusFees?.[selectedCampus]?.tuitionFee)
                ? prog.campusFees[selectedCampus].tuitionFee
                : prog.tuitionFee;

              const effectiveRegFee = (selectedCampus !== 'ALL' && prog.campusFees?.[selectedCampus]?.registrationFee)
                ? prog.campusFees[selectedCampus].registrationFee
                : prog.registrationFee;

              return (
                <div 
                  key={prog.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="space-y-3">
                    
                    {/* Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-block rounded px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        isDegree 
                          ? 'bg-amber-100 text-amber-900 border border-amber-200' 
                          : isDiploma
                          ? 'bg-blue-100 text-blue-900 border border-blue-200'
                          : 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                      }`}>
                        {isDegree ? 'Bachelor Degree' : isDiploma ? 'TVET Diploma' : 'Short Certificate'}
                      </span>

                      <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#C59B27]" />
                        {duration}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-[#002244] font-serif">{title}</h3>

                    {/* Entry Requirements */}
                    <div className="space-y-1 pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-[#002244] block">Requirements:</span>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {entryReq}
                      </p>
                    </div>

                    {/* Fee Info */}
                    <div className="rounded-md bg-slate-50 p-3 text-xs space-y-1 border border-slate-200">
                      <div className="flex justify-between items-center text-slate-700">
                        <span>Monthly Tuition:</span>
                        <strong className="text-[#002244] font-serif">
                          {effectiveTuition > 0 ? `${effectiveTuition} ETB` : 'Contact Admissions'}
                        </strong>
                      </div>
                      {effectiveRegFee > 0 && (
                        <div className="flex justify-between items-center text-slate-500 text-[11px]">
                          <span>Registration Fee:</span>
                          <span>{effectiveRegFee} ETB</span>
                        </div>
                      )}
                    </div>

                  </div>

                  <button
                    onClick={() => onNavigate('REGISTER_WEBAPP')}
                    className="w-full rounded-md bg-[#002244] hover:bg-[#003366] text-white py-2.5 text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Apply for {title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* APPLICATION ASSISTANCE CALLOUT */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-[#002244] p-8 text-white text-center space-y-4 shadow-xl border-b-4 border-[#C59B27]">
          <GraduationCap className="mx-auto h-10 w-10 text-[#C59B27]" />
          <h3 className="text-2xl font-bold font-serif">Need Assistance Selecting a Program?</h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
            Our advisors at Dire Dawa &amp; Nekemte campuses provide direct guidance for Degree &amp; TVET requirements.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('CONTACT')}
              className="rounded-md bg-white/10 hover:bg-white/20 border border-white/30 text-white px-6 py-2.5 text-xs font-bold"
            >
              Contact Admissions
            </button>
            <button
              onClick={() => onNavigate('REGISTER_WEBAPP')}
              className="rounded-md bg-[#C59B27] hover:bg-amber-400 text-[#002244] px-6 py-2.5 text-xs font-black uppercase"
            >
              Start Application
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
