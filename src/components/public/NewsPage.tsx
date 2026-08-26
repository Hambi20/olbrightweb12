import React, { useState, useEffect } from 'react';
import { 
  Newspaper, 
  Calendar, 
  Heart, 
  Award, 
  Users
} from 'lucide-react';
import { safeFetchJson, renderText } from '../../lib/api';
import { ImageWithFallback } from './ImageWithFallback';
import { INSTITUTIONAL_ASSETS } from '../../assets/mediaConfig';

interface NewsPageProps {
  onNavigate: (tab: any) => void;
}

export const NewsPage: React.FC<NewsPageProps> = ({ onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [newsList, setNewsList] = useState<any[]>([]);
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const defaultNews = [
    {
      id: 'elders',
      category: 'ELDERS',
      catLabel: 'Social Responsibility',
      title: 'Running for Elders — Community Solidarity Initiative',
      date: 'January 2026',
      summary: 'OL-BRIGHT International College staff and students ran together to demonstrate care, respect, and responsibility toward senior citizens in Dire Dawa.',
      images: ['/images/elders1.jpg', '/images/elders2.jpg', '/images/elders3.jpg'],
    },
    {
      id: 'mou',
      category: 'MOU',
      catLabel: 'Institutional Partnership',
      title: 'MoU Signing with Dire Dawa Police & Local Agencies',
      date: 'December 2025',
      summary: 'Official MoU signing for strategic capacity building, ICT skills development, and community support training programs.',
      images: ['/images/mou_2.jpg', '/images/mou_3.jpg', '/images/mou_4.jpg'],
    },
    {
      id: 'graduation',
      category: 'GRADUATION',
      catLabel: 'Academic Success',
      title: 'Grand Graduation Ceremony in Dire Dawa',
      date: 'August 2025',
      summary: 'Celebrating another successful cohort of TVET Diploma and Bachelor Degree graduates entering Ethiopia’s workforce.',
      images: ['/images/graduation10.jpg', '/images/graduation11.jpg', '/images/graduation12.jpg'],
    },
  ];

  const defaultEvents = [
    {
      title: 'Entrepreneurship & Tech Innovation Challenge',
      date: 'February 28, 2026',
      location: 'Dire Dawa Main Campus Assembly Hall',
      desc: 'Students present practical web applications, business plans, and software prototypes to industry judges.',
    },
    {
      title: 'Dire Dawa Police ICT Capacity Training Batch 2',
      date: 'March 15, 2026',
      location: 'OL-BRIGHT Computer Lab 1 & 2',
      desc: 'Hands-on hardware troubleshooting, networking fundamentals, and office productivity training.',
    },
    {
      title: '2026/27 Mid-Year Admissions Registration Deadline',
      date: 'September 30, 2026',
      location: 'Dire Dawa & Nekemte Registrar Offices',
      desc: 'Final cutoff for regular degree and TVET level 1-4 entrance applications.',
    },
  ];

  useEffect(() => {
    async function fetchPublicContent() {
      try {
        const [newsRes, eventsRes] = await Promise.all([
          safeFetchJson('/api/public/news'),
          safeFetchJson('/api/public/events')
        ]);
        if (Array.isArray(newsRes) && newsRes.length > 0) {
          setNewsList(newsRes.map((n: any) => ({
            id: n.id,
            category: renderText(n.category, 'GENERAL').toUpperCase(),
            catLabel: renderText(n.category, 'General'),
            title: renderText(n.title),
            date: n.publishedAt ? new Date(n.publishedAt).toLocaleDateString() : 'Recent',
            summary: renderText(n.summary || n.content),
            images: n.imageUrl ? [n.imageUrl] : [INSTITUTIONAL_ASSETS.graduation10]
          })));
        } else {
          setNewsList(defaultNews);
        }

        if (Array.isArray(eventsRes) && eventsRes.length > 0) {
          setEventsList(eventsRes.map((e: any) => ({
            title: renderText(e.title),
            date: renderText(e.eventDate || e.date, 'Upcoming'),
            location: renderText(e.location, 'Dire Dawa Campus'),
            desc: renderText(e.description || e.desc)
          })));
        } else {
          setEventsList(defaultEvents);
        }
      } catch (err) {
        console.error('Failed to load news or events:', err);
        setNewsList(defaultNews);
        setEventsList(defaultEvents);
      } finally {
        setLoading(false);
      }
    }
    fetchPublicContent();
  }, []);

  const filteredItems = activeCategory === 'ALL' 
    ? newsList 
    : newsList.filter(item => item.category === activeCategory);

  const displayedEvents = eventsList.length > 0 ? eventsList : defaultEvents;

  return (
    <div className="space-y-12 pb-16 bg-[#F8FAFC]">
      {/* HEADER BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-[#002244] border-b-4 border-[#C59B27] p-8 sm:p-14 text-white shadow-xl">
        <div className="relative z-10 space-y-4 max-w-3xl">
          <span className="inline-block rounded bg-[#C59B27] px-3 py-1 text-[10px] font-black uppercase text-[#002244]">
            Official Announcements &amp; Photo Gallery
          </span>
          <h1 className="text-3xl sm:text-5xl font-black font-serif">
            College News &amp; Events
          </h1>
          <p className="text-sm sm:text-base text-slate-200 font-normal leading-relaxed">
            Stay informed about OL-BRIGHT community achievements, MoU partnership signings, community social responsibility initiatives, and grand graduation ceremonies.
          </p>
        </div>
      </section>

      {/* FILTER BAR */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'ALL', label: 'All News & Galleries' },
              { id: 'ELDERS', label: 'Running for Elders' },
              { id: 'MOU', label: 'MoU Signings' },
              { id: 'GRADUATION', label: 'Graduation Ceremonies' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-all border ${
                  activeCategory === cat.id
                    ? 'bg-[#002244] text-white border-[#002244] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 font-medium">
            Showing <strong className="text-[#002244]">{filteredItems.length}</strong> items
          </span>
        </div>
      </section>

      {/* NEWS & GALLERIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        {filteredItems.map((item: any) => (
          <div 
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-8 space-y-6 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-block rounded bg-amber-100 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-900 uppercase">
                  {renderText(item.catLabel || item.category)}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#002244] mt-1">{renderText(item.title)}</h2>
              </div>
              <span className="text-xs text-slate-500 flex items-center gap-1 shrink-0">
                <Calendar className="h-3.5 w-3.5 text-[#C59B27]" />
                {renderText(item.date)}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {renderText(item.summary)}
            </p>

            {/* Photo Grid */}
            {item.images && item.images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {item.images.map((imgSrc: string, idx: number) => (
                  <div key={idx} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    <ImageWithFallback 
                      src={imgSrc} 
                      category={item.category === 'GRADUATION' ? 'graduation' : 'campus'}
                      alt={`${renderText(item.title)} image ${idx + 1}`} 
                      className="h-44 w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-44 w-full rounded-lg border border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
                <span className="text-[10px] font-black uppercase text-[#002244] tracking-wider">OL-BRIGHT</span>
                <span className="text-xs font-bold text-slate-800 mt-1">Official Media Center</span>
                <span className="text-[11px] text-[#C59B27] font-semibold mt-0.5">Photo coming soon</span>
              </div>
            )}
          </div>
        ))}
      </section>

      {/* UPCOMING EVENTS CALENDAR */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 space-y-6 shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
              Institutional Calendar
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#002244]">Upcoming Events &amp; Key Dates</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayedEvents.map((ev: any, i: number) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-3 shadow-sm">
                <span className="text-xs font-bold text-[#002244] flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#C59B27]" />
                  {renderText(ev.date)}
                </span>
                <h3 className="text-sm font-bold text-[#002244]">{renderText(ev.title)}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{renderText(ev.desc)}</p>
                <div className="pt-2 text-[11px] text-slate-500 font-medium">
                  📍 {renderText(ev.location)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
