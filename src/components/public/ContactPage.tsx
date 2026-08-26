import React, { useState, useEffect } from 'react';
import { safeFetchJson, renderText } from '../../lib/api';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Send, 
  MessageSquare, 
  CheckCircle2, 
  Building2, 
  Clock, 
  ExternalLink,
  Loader2
} from 'lucide-react';

interface ContactPageProps {
  onNavigate: (tab: any) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [campuses, setCampuses] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch('/api/public/campuses')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCampuses(data.filter((c: any) => c.status === 'ACTIVE'));
        }
      })
      .catch(err => console.error('Failed to load campuses in contact page:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.message) return;

    setSubmitting(true);
    try {
      await safeFetchJson('/api/bot/interact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_inquiry',
          data: formData
        })
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const defaultCampuses = [
    {
      id: 'dire_dawa',
      name: { en: 'Dire Dawa Main Campus', om: 'Kaampaasii Guddaa Dirre Dawaa', am: 'ድሬዳዋ ዋና ግቢ' },
      subtitle: 'Principal Administration',
      address: { en: 'Ozzie Plaza, 3rd Floor, Kebele 02, Dire Dawa, Ethiopia' },
      phone: '+251 91 578 3741',
      email: 'olbrightcollege@gmail.com'
    },
    {
      id: 'nekemte',
      name: { en: 'Nekemte Campus', om: 'Kaampaasii Naqamtee', am: 'ነቀምቴ ግቢ' },
      subtitle: 'Oromia Regional Campus',
      address: { en: 'Infront of Gibe Dhidhesa Union, Nekemte Town, Oromia, Ethiopia' },
      phone: '0911 29 78 81',
      email: 'olbrightcollege@gmail.com'
    }
  ];

  const displayedCampuses = campuses.length > 0 ? campuses : defaultCampuses;

  return (
    <div className="space-y-12 pb-12 bg-[#F8FAFC]">
      
      {/* HEADER BANNER */}
      <section className="relative overflow-hidden rounded-2xl bg-[#002244] border-b-4 border-[#C59B27] p-8 sm:p-14 text-white shadow-xl">
        <div className="relative z-10 space-y-4 max-w-3xl">
          <span className="inline-block rounded bg-[#C59B27] px-3 py-1 text-[10px] font-black uppercase text-[#002244]">
            Connect With OL-BRIGHT
          </span>
          <h1 className="text-3xl sm:text-5xl font-black font-serif">
            Contact Admissions &amp; Administration
          </h1>
          <p className="text-sm sm:text-base text-slate-200 font-normal leading-relaxed">
            Have questions about program admission, fees, entrance exams, or campus visits? Reach out directly to our team.
          </p>
        </div>
      </section>

      {/* CAMPUS CONTACT CARDS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        {displayedCampuses.map((campus: any) => (
          <div key={campus.id} className="rounded-xl border border-slate-200 bg-white p-8 space-y-5 shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="rounded-lg bg-[#002244]/10 p-3 text-[#002244]">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#002244] font-serif">{renderText(campus.name, campus.id)}</h2>
                <span className="text-xs text-[#C59B27] font-semibold">{campus.subtitle || (campus.id === 'dire_dawa' ? 'Principal Administration' : 'Regional Campus')}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>{renderText(campus.address || campus.location, 'Campus Location')}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#C59B27] shrink-0" />
                <a href={`tel:${campus.phone?.replace(/\s+/g, '')}`} className="font-bold text-[#002244] hover:underline">
                  {campus.phone || '+251 91 578 3741'}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#C59B27] shrink-0" />
                <span>{campus.email || 'olbrightcollege@gmail.com'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-[#C59B27] shrink-0" />
                <span>Mon – Sat: 8:00 AM – 6:00 PM</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* MESSAGE FORM & TELEGRAM CALLOUT */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Contact Form */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-8 space-y-6 shadow-sm">
          <div className="space-y-1">
            <h2 className="text-xl font-bold font-serif text-[#002244]">Send Us a Direct Message</h2>
            <p className="text-xs text-slate-500">Fill out the form below and our admissions registrar will get back to you.</p>
          </div>

          {submitted ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="text-base font-bold text-emerald-950">Message Sent Successfully!</h3>
              <p className="text-xs text-emerald-800">
                Thank you for contacting OL-BRIGHT International College. Our team will review your inquiry and respond shortly.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="rounded-md bg-[#002244] px-4 py-2 text-xs font-bold text-white hover:bg-[#003366]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Chaltu Bekele"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-[#002244] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone / Telegram Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. +251 91 123 4567"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-[#002244] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g., student@gmail.com"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-[#002244] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Inquiry Subject</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#002244] focus:outline-none"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Degree Admissions">Undergraduate Degree Admissions</option>
                  <option value="TVET Admissions">TVET Diploma Admissions</option>
                  <option value="Short Courses">Short-Term IT Courses</option>
                  <option value="Referral Campaign">Referral Program Questions</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Message *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can we assist you today?"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-[#002244] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#002244] hover:bg-[#003366] text-white py-3 text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Telegram & Quick Links Side Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-[#002244] p-8 text-white space-y-5 shadow-xl border-b-4 border-[#C59B27]">
            <MessageSquare className="h-8 w-8 text-[#C59B27]" />
            <h3 className="text-xl font-bold font-serif">Instant Support via Telegram</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Join our official Telegram community or launch the registration bot for instant automated answers to your questions.
            </p>
            <div className="space-y-3 pt-2">
              <a
                href="https://t.me/olbrightcollege"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-md border border-sky-400/40 bg-sky-500/20 px-4 py-2.5 text-xs font-bold text-sky-200 hover:bg-sky-500/30 transition-colors"
              >
                <span>Telegram Community Channel</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                onClick={() => onNavigate('REGISTER_WEBAPP')}
                className="w-full flex items-center justify-between rounded-md bg-[#C59B27] text-[#002244] px-4 py-2.5 text-xs font-black uppercase hover:bg-amber-400 transition-colors"
              >
                <span>Launch Registration WebApp</span>
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
};
