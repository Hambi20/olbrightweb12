import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  Award, 
  Users, 
  Building2, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Clock, 
  Laptop, 
  ChevronRight, 
  BellRing, 
  Newspaper, 
  Compass, 
  FileText, 
  FileCheck,
  UserCheck, 
  Check, 
  Briefcase, 
  TrendingUp, 
  Send, 
  QrCode, 
  Shield, 
  Lock, 
  MessageSquare,
  HelpCircle,
  Layers,
  HeartHandshake,
  ChevronDown
} from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';
import { renderText } from '../../lib/api';
import { HeroSection } from './home/HeroSection';
import { QuickActions } from './home/QuickActions';
import { AboutPreview } from './home/AboutPreview';
import { ProgramShowcase } from './home/ProgramShowcase';
import { CampusShowcase } from './home/CampusShowcase';
import { AdmissionCTA } from './home/AdmissionCTA';
import { StudentServices } from './home/StudentServices';
import { NewsPreview } from './home/NewsPreview';
import { FAQSection } from './home/FAQSection';
import { ContactCTA } from './home/ContactCTA';
import { StatsBanner } from './home/StatsBanner';
import { JourneyStages } from './home/JourneyStages';

interface HomePageProps {
  onNavigate: (tab: any) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [selectedCampus, setSelectedCampus] = useState<'dire_dawa' | 'nekemte' | 'harar'>('dire_dawa');
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [newsEvents, setNewsEvents] = useState<any[]>([]);
  const [homepageData, setHomepageData] = useState<any>(null);
  const [campusesData, setCampusesData] = useState<any[]>([]);

  const getCampusPhone = (id: string, fallback: string) => {
    const found = campusesData.find(c => c.id === id);
    return found?.phone || fallback;
  };

  const getCampusAddress = (id: string, fallback: string) => {
    const found = campusesData.find(c => c.id === id);
    if (!found) return fallback;
    return renderText(found.address || found.location, fallback);
  };

  useEffect(() => {
    // Fetch live homepage CMS contents
    fetch('/api/public/homepage')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) setHomepageData(data);
      })
      .catch(err => console.error('Failed to load live homepage data:', err));

    // Fetch live campuses configuration
    fetch('/api/public/campuses')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCampusesData(data.filter((c: any) => c.status === 'ACTIVE'));
        }
      })
      .catch(err => console.error('Failed to load campuses:', err));

    // Fetch announcements & news from backend APIs
    fetch('/api/public/announcements')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setAnnouncements(data.filter(a => a.published !== false && a.status !== 'UNPUBLISHED'));
        } else {
          setAnnouncements([
            { 
              id: 'ann_1', 
              title: 'Admissions for 2026/27 Academic Year are Officially Open', 
              content: 'Apply online through our website or Telegram WebApp. Degree, TVET Diploma, and Short-Term IT certificate programs are now enrolling in Dire Dawa, Nekemte, and Harar.', 
              priority: 'HIGH', 
              startDate: '2026-08-01' 
            },
            { 
              id: 'ann_2', 
              title: 'Upgraded Computing & Networking Laboratories Active', 
              content: 'High-speed practical lab workstations configured for software development, database administration, and hardware maintenance.', 
              priority: 'MEDIUM', 
              startDate: '2026-08-05' 
            },
            { 
              id: 'ann_3', 
              title: 'TVET Industry Apprenticeship & Cooperative Attachments', 
              content: 'Practical enterprise attachments scheduled for Accounting, Marketing, and ICT Hardware Networking cohorts.', 
              priority: 'MEDIUM', 
              startDate: '2026-08-10' 
            }
          ]);
        }
      })
      .catch(() => {
        setAnnouncements([
          { 
            id: 'ann_1', 
            title: 'Admissions for 2026/27 Academic Year are Officially Open', 
            content: 'Apply online through our website or Telegram WebApp. Degree, TVET Diploma, and Short-Term IT certificate programs are now enrolling in Dire Dawa, Nekemte, and Harar.', 
            priority: 'HIGH', 
            startDate: '2026-08-01' 
          },
          { 
            id: 'ann_2', 
            title: 'Upgraded Computing & Networking Laboratories Active', 
            content: 'High-speed practical lab workstations configured for software development, database administration, and hardware maintenance.', 
            priority: 'MEDIUM', 
            startDate: '2026-08-05' 
          }
        ]);
      });

    fetch('/api/public/news')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setNewsEvents(data.filter(n => n.published !== false && n.status !== 'UNPUBLISHED'));
        } else {
          setNewsEvents([
            { 
              id: 'news_1', 
              title: 'Running for Elders — Community Solidarity Initiative', 
              category: 'Social Responsibility', 
              publishedAt: '2026-01-15', 
              imageUrl: '/images/elders1.jpg', 
              summary: 'OL-BRIGHT International College staff and students ran together to demonstrate care and responsibility toward senior citizens in Dire Dawa.' 
            },
            { 
              id: 'news_2', 
              title: 'MoU Signing with Dire Dawa Police & Local Agencies', 
              category: 'Institutional Partnership', 
              publishedAt: '2025-12-10', 
              imageUrl: '/images/mou_2.jpg', 
              summary: 'Official MoU signing for strategic capacity building, ICT skills development, and community support training programs.' 
            },
            { 
              id: 'news_3', 
              title: 'Grand Graduation Ceremony in Dire Dawa', 
              category: 'Academic Success', 
              publishedAt: '2025-08-20', 
              imageUrl: '/images/graduation10.jpg', 
              summary: 'Celebrating another successful cohort of TVET Diploma and Bachelor Degree graduates entering Ethiopia’s workforce.' 
            }
          ]);
        }
      })
      .catch(() => {
        setNewsEvents([
          { 
            id: 'news_1', 
            title: 'Running for Elders — Community Solidarity Initiative', 
            category: 'Social Responsibility', 
            publishedAt: '2026-01-15', 
            imageUrl: '/images/elders1.jpg', 
            summary: 'OL-BRIGHT International College staff and students ran together to demonstrate care and responsibility toward senior citizens in Dire Dawa.' 
          },
          { 
            id: 'news_2', 
            title: 'MoU Signing with Dire Dawa Police & Local Agencies', 
            category: 'Institutional Partnership', 
            publishedAt: '2025-12-10', 
            imageUrl: '/images/mou_2.jpg', 
            summary: 'Official MoU signing for strategic capacity building, ICT skills development, and community support training programs.' 
          },
          { 
            id: 'news_3', 
            title: 'Grand Graduation Ceremony in Dire Dawa', 
            category: 'Academic Success', 
            publishedAt: '2025-08-20', 
            imageUrl: '/images/graduation10.jpg', 
            summary: 'Celebrating another successful cohort of TVET Diploma and Bachelor Degree graduates entering Ethiopia’s workforce.' 
          }
        ]);
      });
  }, []);

  const liveStats = homepageData?.stats ? homepageData.stats.map((s: any) => ({
    label: renderText(s.label),
    value: renderText(s.value),
    icon: s.iconName === 'GraduationCap' ? GraduationCap : s.iconName === 'Award' ? Award : s.iconName === 'Building2' ? Building2 : s.iconName === 'Laptop' ? Laptop : BookOpen
  })) : [
    { label: 'Accredited Academic Programs', value: '15+', icon: Award },
    { label: 'Campuses Across Ethiopia', value: '3', icon: Building2 },
    { label: 'Practical Computing Labs', value: '10+', icon: Laptop },
    { label: 'Alumni & Graduate Network', value: '2,500+', icon: Users },
  ];

  const heroImageUrl = homepageData?.hero?.heroImageUrl || '/images/graduation1.jpg';

  // 7-Stage Student Journey Definition
  const studentJourneyStages = [
    {
      step: '01',
      title: 'DISCOVER',
      subtitle: 'Find Your Path',
      description: 'Explore accredited Degree, TVET, and Short-Term IT programs across Dire Dawa, Nekemte, and Harar campuses.',
      actionLabel: 'Explore Programs',
      actionTab: 'PROGRAMS',
      icon: Compass,
      color: 'from-blue-900 to-[#002244]'
    },
    {
      step: '02',
      title: 'APPLY',
      subtitle: 'Fast Online Application',
      description: 'Submit your application online in under 3 minutes. No mandatory email or Telegram required to register.',
      actionLabel: 'Start Application',
      actionTab: 'REGISTER_WEBAPP',
      icon: FileText,
      color: 'from-[#002244] to-[#0A305E]'
    },
    {
      step: '03',
      title: 'REGISTER',
      subtitle: 'Transparent Onboarding',
      description: 'Complete registration with verified tuition calculations and secure bank payment receipt logging.',
      actionLabel: 'Admissions Guide',
      actionTab: 'ADMISSIONS',
      icon: UserCheck,
      color: 'from-[#0A305E] to-[#123E75]'
    },
    {
      step: '04',
      title: 'LEARN',
      subtitle: 'Hands-On Education',
      description: 'Study through your selected pathway with state-of-the-art computer labs, TVET workshops, and faculty mentorship.',
      actionLabel: 'Curriculum Catalog',
      actionTab: 'PROGRAMS',
      icon: BookOpen,
      color: 'from-[#123E75] to-[#1B4D8C]'
    },
    {
      step: '05',
      title: 'TRACK PROGRESS',
      subtitle: 'Student Portal',
      description: 'Access official approved grades, academic records, GPA/CGPA statements, and fee payment ledgers anytime.',
      actionLabel: 'Access Portal',
      actionTab: 'STUDENT_LOOKUP',
      icon: ShieldCheck,
      color: 'from-[#1B4D8C] to-[#255DA3]'
    },
    {
      step: '06',
      title: 'GRADUATE',
      subtitle: 'Certified Completion',
      description: 'Fulfill all academic criteria and receive Ministry of Education & ETA recognized diplomas and degrees.',
      actionLabel: 'View Graduation',
      actionTab: 'NEWS',
      icon: GraduationCap,
      color: 'from-[#255DA3] to-[#2F6DBA]'
    },
    {
      step: '07',
      title: 'BUILD YOUR FUTURE',
      subtitle: 'Career & Impact',
      description: 'Deploy your occupational mastery into technology, business leadership, entrepreneurship, and community development.',
      actionLabel: 'About OL-BRIGHT',
      actionTab: 'ABOUT',
      icon: TrendingUp,
      color: 'from-[#2F6DBA] to-[#002244]'
    }
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-screen space-y-16 pb-16 text-slate-800 font-sans">
      
      <HeroSection onNavigate={onNavigate} />
      <StatsBanner liveStats={liveStats} />

      <JourneyStages studentJourneyStages={studentJourneyStages} onNavigate={onNavigate} />

      {/* 4. THREE ACADEMIC PATHWAYS — Clear, Authoritative, Non-Contradictory */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            Academic Pathways
          </span>
          <h2 className="text-2xl sm:text-3.5xl font-extrabold font-serif text-[#002244] tracking-tight">
            Choose Your Educational Program
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            All programs are structured with practical hands-on laboratories, flexible scheduling (Regular, Evening, Weekend), and approved curricula.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* DEGREE PATHWAY */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="space-y-5">
              <div className="relative overflow-hidden rounded-xl h-44 border border-slate-100 group">
                <ImageWithFallback 
                  src="/images/degree-card.jpg" 
                  category="business"
                  alt="Undergraduate Degree Programs" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  loading="lazy"
                />
                <span className="absolute top-3 left-3 bg-[#002244] text-[#C59B27] px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-md">
                  Bachelor Degree (4 Years)
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#002244] font-serif tracking-tight">Undergraduate Degree</h3>
                <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                  <Clock className="h-3.5 w-3.5 text-[#C59B27]" />
                  4 Years · Regular &amp; Extension
                </span>
              </div>

              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <span className="text-xs font-bold text-[#002244] block">Accredited Specialization:</span>
                <ul className="space-y-2">
                  <li className="text-xs text-slate-700 flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#C59B27] shrink-0" />
                    <span className="font-semibold">Accounting and Finance</span>
                  </li>
                  <li className="text-xs text-slate-600 flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                    <span>Business Management</span>
                  </li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => onNavigate('PROGRAMS')}
              className="w-full rounded-xl bg-[#002244] hover:bg-[#003366] py-3 text-xs font-bold text-white transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Explore Degree Programs</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* TVET PATHWAY */}
          <div className="rounded-lg border border-slate-100 bg-white p-4 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all">
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-lg h-32 border border-slate-100 group">
                <ImageWithFallback 
                  src="/images/tvet-card.jpg" 
                  category="lab"
                  alt="TVET Diploma Level 1-4" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  loading="lazy"
                />
                <span className="absolute top-2 left-2 bg-[#C59B27] text-[#002244] px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider shadow-sm">
                  TVET Level 1–4 Diploma
                </span>
              </div>

              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[#002244] font-serif tracking-tight">TVET Occupational Diplomas</h3>
                <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
                  <Clock className="h-3 w-3 text-[#C59B27]" />
                  2 Years
                </span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('PROGRAMS')}
              className="w-full rounded-lg bg-[#002244] hover:bg-[#003366] py-2 text-[10px] font-bold text-white transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>Explore TVET</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {/* SHORT-TERM TRAINING */}
          <div className="rounded-lg border border-slate-100 bg-white p-4 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all">
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-lg h-32 border border-slate-100 group">
                <ImageWithFallback 
                  src="/images/short-card.jpg" 
                  category="lab"
                  alt="Short-Term IT Certificates" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  loading="lazy"
                />
                <span className="absolute top-2 left-2 bg-[#002244] text-[#C59B27] px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider shadow-sm">
                  Practical Certificate (2–6 Mos)
                </span>
              </div>

              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[#002244] font-serif tracking-tight">Short-Term Training</h3>
                <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
                  <Clock className="h-3 w-3 text-[#C59B27]" />
                  2 – 6 Months
                </span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('PROGRAMS')}
              className="w-full rounded-lg bg-[#002244] hover:bg-[#003366] py-2 text-[10px] font-bold text-white transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>Explore Short Courses</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

        </div>
      </section>

      {/* 5. TRUST & RECORD INTEGRITY — "YOUR RECORD. YOUR PROGRESS. YOUR FUTURE." */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl bg-gradient-to-br from-[#001730] via-[#002244] to-[#001730] p-8 sm:p-12 text-white border-y-2 border-[#C59B27] shadow-xl space-y-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border-b border-white/10 pb-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C59B27]">
                <ShieldCheck className="h-4 w-4" />
                Institutional Integrity &amp; Student Data Protection
              </span>
              <h2 className="text-2xl sm:text-3.5xl font-black font-serif tracking-tight">
                YOUR RECORD. YOUR PROGRESS. YOUR FUTURE.
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
                OL-BRIGHT maintains strict academic governance and digital record protection for every registered student.
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('VERIFY_DOCUMENT')}
                className="rounded-xl bg-[#C59B27] hover:bg-amber-400 text-[#002244] px-5 py-2.5 text-xs font-bold uppercase tracking-wider shadow transition-all"
              >
                Verify Certificate
              </button>
              <button
                onClick={() => onNavigate('STUDENT_LOOKUP')}
                className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 text-xs font-bold transition-all"
              >
                Student Portal
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-lg bg-white/5 border border-white/10 p-3 space-y-1">
              <div className="h-7 w-7 rounded-md bg-[#C59B27]/10 flex items-center justify-center text-[#C59B27]">
                <FileCheck className="h-4 w-4" />
              </div>
              <h4 className="text-xs font-bold text-white">Secure Registration</h4>
            </div>

            <div className="rounded-lg bg-white/5 border border-white/10 p-3 space-y-1">
              <div className="h-7 w-7 rounded-md bg-[#C59B27]/10 flex items-center justify-center text-[#C59B27]">
                <Lock className="h-4 w-4" />
              </div>
              <h4 className="text-xs font-bold text-white">Payment Verification</h4>
            </div>

            <div className="rounded-lg bg-white/5 border border-white/10 p-3 space-y-1">
              <div className="h-7 w-7 rounded-md bg-[#C59B27]/10 flex items-center justify-center text-[#C59B27]">
                <Award className="h-4 w-4" />
              </div>
              <h4 className="text-xs font-bold text-white">Registrar Protected</h4>
            </div>

            <div className="rounded-lg bg-white/5 border border-white/10 p-3 space-y-1">
              <div className="h-7 w-7 rounded-md bg-[#C59B27]/10 flex items-center justify-center text-[#C59B27]">
                <QrCode className="h-4 w-4" />
              </div>
              <h4 className="text-xs font-bold text-white">Official Verification</h4>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CAMPUS SHOWCASE — Real Configured Campuses (Dire Dawa, Nekemte, Harar) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm space-y-8">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              Our Campuses
            </span>
            <h2 className="text-2xl sm:text-3.5xl font-extrabold font-serif text-[#002244] tracking-tight">
              Campuses in Dire Dawa, Nekemte &amp; Harar
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Visit our fully equipped facilities featuring active registrar offices, modern computer labs, and student services.
            </p>

            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                onClick={() => setSelectedCampus('dire_dawa')}
                className={`rounded-full px-5 py-2 text-xs font-bold transition-all duration-200 border ${
                  selectedCampus === 'dire_dawa'
                    ? 'bg-[#002244] text-white border-[#002244] shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Dire Dawa Main Campus
              </button>
              <button
                onClick={() => setSelectedCampus('nekemte')}
                className={`rounded-full px-5 py-2 text-xs font-bold transition-all duration-200 border ${
                  selectedCampus === 'nekemte'
                    ? 'bg-[#002244] text-white border-[#002244] shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Nekemte Campus
              </button>
              <button
                onClick={() => setSelectedCampus('harar')}
                className={`rounded-full px-5 py-2 text-xs font-bold transition-all duration-200 border ${
                  selectedCampus === 'harar'
                    ? 'bg-[#002244] text-white border-[#002244] shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Harar Campus
              </button>
            </div>
          </div>

          {selectedCampus === 'dire_dawa' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-[#F8FAFC] p-6 sm:p-10 rounded-xl border border-slate-200/60 shadow-sm">
              <div className="space-y-5">
                <span className="inline-block rounded-md bg-[#C59B27]/15 text-[#002244] border border-[#C59B27]/30 px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Main Campus — Dire Dawa
                </span>
                <h3 className="text-xl font-bold font-serif text-[#002244]">Dire Dawa Main Campus</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light">
                  Located at Ozzie Plaza 3rd floor, our main campus houses college administration, central registrar, degree lecture halls, and main computing labs.
                </p>
                <div className="space-y-2 text-xs text-slate-700 font-medium">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-[#C59B27] shrink-0" />
                    <span>{getCampusAddress('dire_dawa', 'Ozzie Plaza, 3rd Floor, Kebele 02, Dire Dawa, Ethiopia')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-[#C59B27] shrink-0" />
                    <a href={`tel:${getCampusPhone('dire_dawa', '+251915783741').replace(/\s+/g, '')}`} className="hover:underline">
                      {getCampusPhone('dire_dawa', '+251 91 578 3741')}
                    </a>
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => onNavigate('REGISTER_WEBAPP')}
                    className="rounded-xl bg-[#002244] text-white px-6 py-3 text-xs font-bold hover:bg-[#003366] transition-colors shadow-sm flex items-center gap-2"
                  >
                    <span>Apply to Dire Dawa Campus</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm group">
                <ImageWithFallback 
                  src="/images/about_graduation.jpg" 
                  category="campus"
                  alt="Dire Dawa Main Campus" 
                  className="object-cover h-64 w-full transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {selectedCampus === 'nekemte' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-[#F8FAFC] p-6 sm:p-10 rounded-xl border border-slate-200/60 shadow-sm">
              <div className="space-y-5">
                <span className="inline-block rounded-md bg-[#C59B27]/15 text-[#002244] border border-[#C59B27]/30 px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Regional Campus — Oromia
                </span>
                <h3 className="text-xl font-bold font-serif text-[#002244]">Nekemte Campus</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light">
                  Serving western Ethiopia, Nekemte Campus delivers comprehensive TVET occupational diplomas, short-term computer training, and business programs with day, evening, and weekend shifts.
                </p>
                <div className="space-y-2 text-xs text-slate-700 font-medium">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-[#C59B27] shrink-0" />
                    <span>{getCampusAddress('nekemte', 'Infront of Gibe Dhidhesa Union, Nekemte Town, Oromia, Ethiopia')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-[#C59B27] shrink-0" />
                    <a href={`tel:${getCampusPhone('nekemte', '0911297881').replace(/\s+/g, '')}`} className="hover:underline">
                      {getCampusPhone('nekemte', '0911 29 78 81')}
                    </a>
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => onNavigate('REGISTER_WEBAPP')}
                    className="rounded-xl bg-[#002244] text-white px-6 py-3 text-xs font-bold hover:bg-[#003366] transition-colors shadow-sm flex items-center gap-2"
                  >
                    <span>Apply to Nekemte Campus</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm group">
                <ImageWithFallback 
                  src="/images/karamara.jpg" 
                  category="campus"
                  alt="Nekemte Campus" 
                  className="object-cover h-64 w-full transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {selectedCampus === 'harar' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-[#F8FAFC] p-6 sm:p-10 rounded-xl border border-slate-200/60 shadow-sm">
              <div className="space-y-5">
                <span className="inline-block rounded-md bg-[#C59B27]/15 text-[#002244] border border-[#C59B27]/30 px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Regional Campus — Harari
                </span>
                <h3 className="text-xl font-bold font-serif text-[#002244]">Harar Campus</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light">
                  Extending quality higher education and technical skills training to students in Harar and surrounding eastern zones.
                </p>
                <div className="space-y-2 text-xs text-slate-700 font-medium">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-[#C59B27] shrink-0" />
                    <span>{getCampusAddress('harar', 'Harar City Center, Harari Region, Ethiopia')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-[#C59B27] shrink-0" />
                    <a href={`tel:${getCampusPhone('harar', '+251915783741').replace(/\s+/g, '')}`} className="hover:underline">
                      {getCampusPhone('harar', '+251 91 578 3741')}
                    </a>
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => onNavigate('REGISTER_WEBAPP')}
                    className="rounded-xl bg-[#002244] text-white px-6 py-3 text-xs font-bold hover:bg-[#003366] transition-colors shadow-sm flex items-center gap-2"
                  >
                    <span>Apply to Harar Campus</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm group">
                <ImageWithFallback 
                  src="/images/graduation2.jpg" 
                  category="campus"
                  alt="Harar Campus" 
                  className="object-cover h-64 w-full transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. NOTICE BOARD & ANNOUNCEMENTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-[#C59B27]/10 flex items-center justify-center text-[#C59B27]">
                <BellRing className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold font-serif text-[#002244]">Notice Board &amp; Official Bulletins</h2>
                <p className="text-xs text-slate-500">Live administrative notices from campus registrar offices.</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#002244] bg-slate-100 px-3 py-1 rounded-md">
              Updated Live
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {announcements.map((anc) => (
              <div key={anc.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 shrink-0 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    anc.priority === 'HIGH' || anc.priority === 'high'
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>
                    {anc.priority === 'HIGH' || anc.priority === 'high' ? 'High Priority' : 'Notice'}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#002244]">{renderText(anc.title)}</h3>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{renderText(anc.content || anc.message)}</p>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0 font-mono self-start sm:self-center">
                  {anc.startDate || anc.date || '2026-08-01'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. NEWS & EVENTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              Campus Community &amp; Events
            </span>
            <h2 className="text-2xl font-bold font-serif text-[#002244]">News, Stories &amp; Graduation</h2>
          </div>
          <button
            onClick={() => onNavigate('NEWS')}
            className="text-xs font-bold text-[#002244] hover:text-[#C59B27] flex items-center gap-1 transition-colors"
          >
            <span>View All News &amp; Photo Galleries</span>
            <ChevronRight className="h-4 w-4 text-[#C59B27]" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {newsEvents.map((item, idx) => (
            <div 
              key={idx} 
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-xl h-44 border border-slate-100">
                  <ImageWithFallback 
                    src={item.imageUrl || item.image || '/images/graduation10.jpg'} 
                    category="campus"
                    alt={renderText(item.title)} 
                    className="w-full h-full object-cover" 
                    loading="lazy"
                  />
                  <span className="absolute top-2.5 left-2.5 bg-[#002244]/90 text-[#C59B27] px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm border border-[#C59B27]/20">
                    {renderText(item.category, 'News')}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>{renderText(item.publishedAt || item.date, '2026-08-01')}</span>
                </div>

                <h3 className="text-sm font-bold text-[#002244] line-clamp-2 leading-snug font-serif">
                  {renderText(item.title)}
                </h3>
                
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {renderText(item.summary || item.content)}
                </p>
              </div>

              <button
                onClick={() => onNavigate('NEWS')}
                className="pt-2 text-xs font-bold text-[#002244] hover:text-[#C59B27] inline-flex items-center gap-1 transition-colors"
              >
                <span>Read Full Story</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 9. FINAL INSTITUTIONAL CTA — Clear Next Steps */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl bg-[#001730] p-10 sm:p-14 text-center text-white shadow-xl border-b-2 border-[#C59B27] space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#C59B27_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none"></div>
          
          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <div className="h-14 w-14 rounded-2xl bg-[#C59B27]/15 border border-[#C59B27]/30 flex items-center justify-center mx-auto text-[#C59B27]">
              <GraduationCap className="h-8 w-8" />
            </div>
            
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#C59B27] uppercase tracking-widest block">
                OL-BRIGHT International College
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold font-serif tracking-tight leading-tight">
                Secure Your Future Today
              </h2>
            </div>
            
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
              Submit your online application in under 3 minutes for Bachelor Degree, TVET Diploma, or Short-Term Certificate programs. Receive your application tracking code instantly.
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                onClick={() => onNavigate('REGISTER_WEBAPP')}
                className="rounded-xl bg-[#C59B27] hover:bg-amber-400 text-[#002244] px-8 py-3.5 text-xs font-extrabold uppercase tracking-wider shadow-lg transition-all hover:scale-[1.02] active:scale-95 duration-200"
              >
                Start Online Application Now
              </button>

              <button
                onClick={() => onNavigate('STUDENT_LOOKUP')}
                className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white px-7 py-3.5 text-xs font-bold transition-all"
              >
                Access Student Portal
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

