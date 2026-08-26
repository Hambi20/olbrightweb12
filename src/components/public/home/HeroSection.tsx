import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Clock, Sparkles } from 'lucide-react';
import { usePublicLanguage } from '../../../lib/publicLanguage';

interface HeroSectionProps {
  onNavigate: (tab: any) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const { t } = usePublicLanguage();
  const [closingDate, setClosingDate] = useState<string>('2026-09-30');
  const [countdownText, setCountdownText] = useState<string>('');
  const [status, setStatus] = useState<'FUTURE' | 'EXPIRED' | 'UNKNOWN'>('FUTURE');

  useEffect(() => {
    fetch('/api/public/entrances')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const openEntrances = data.filter((e: any) => e.status === 'OPEN' && e.closingDate);
          if (openEntrances.length > 0) {
            setClosingDate(openEntrances[0].closingDate);
          }
        }
      })
      .catch(err => console.error('Failed to load entrances:', err));
  }, []);

  useEffect(() => {
    if (!closingDate) {
      setStatus('UNKNOWN');
      return;
    }

    const updateCountdown = () => {
      try {
        const target = new Date(closingDate).getTime();
        const now = new Date().getTime();
        const diff = target - now;

        if (isNaN(target)) {
          setStatus('UNKNOWN');
          return;
        }

        if (diff <= 0) {
          setStatus('EXPIRED');
        } else {
          setStatus('FUTURE');
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          setCountdownText(`${days} ${t('daysLeft', 'Days')} ${hours} ${t('hoursLeft', 'Hours Left')}`);
        }
      } catch {
        setStatus('UNKNOWN');
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);
    return () => clearInterval(interval);
  }, [closingDate, t]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="relative bg-[#002244] text-white py-20 px-6 lg:px-12 overflow-hidden min-h-[500px] flex items-center justify-center"
    >
      {/* Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#0A305E_0%,#002244_100%)]"></div>
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <motion.div 
          animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
          className="absolute inset-0 bg-[linear-gradient(45deg,transparent_45%,#C59B27_50%,transparent_55%)] bg-[length:200%_200%] opacity-10"
        ></motion.div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-2">
          <span className="inline-block py-1 px-3 text-[10px] font-black tracking-widest uppercase text-[#C59B27] bg-[#C59B27]/10 border border-[#C59B27]/30 rounded">
            {t('accreditedBadge', 'Accredited International College')}
          </span>

          {/* PART D: Intake Deadline Countdown Badge */}
          <div className="inline-flex items-center gap-1.5 py-1 px-3 text-[10px] font-bold uppercase tracking-wider bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 rounded-full shadow-lg">
            <Clock className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            {status === 'FUTURE' && (
              <span>
                {t('applicationDeadline', 'Next Intake Deadline')}: <span className="font-mono text-white font-extrabold">{closingDate}</span> ({countdownText})
              </span>
            )}
            {status === 'EXPIRED' && (
              <span className="text-amber-300">
                {t('admissionsClosed', 'Admissions Closed for Current Batch')}
              </span>
            )}
            {status === 'UNKNOWN' && (
              <span>
                {t('admissionsOpen', 'Admissions Open for Next Intake')}
              </span>
            )}
          </div>
        </motion.div>
        
        <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl font-extrabold tracking-tight font-serif text-white">
          OL-BRIGHT <span className="text-[#C59B27]">International College</span>
        </motion.h1>
        
        <motion.p variants={itemVariants} className="text-xl md:text-2xl text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
          {t('joinAccredited', 'Quality education and practical skills for your future in Degree, TVET, and IT certificates.')}
        </motion.p>
        
        <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-4 pt-6">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate('REGISTER_WEBAPP')}
            className="group bg-[#C59B27] hover:bg-[#b08820] text-[#002244] font-black px-8 py-4 rounded-xl transition-all shadow-lg flex items-center gap-2 text-sm uppercase tracking-wider"
          >
            {t('applyNow', 'APPLY NOW')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.05, borderColor: "#fff" }}
            onClick={() => onNavigate('PROGRAMS')}
            className="bg-transparent border-2 border-white hover:bg-white hover:text-[#002244] text-white font-bold px-8 py-4 rounded-xl transition-all flex items-center gap-2 text-sm uppercase tracking-wider"
          >
            {t('explorePrograms', 'VIEW PROGRAMS')}
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.05, boxShadow: "0 0 15px rgba(197, 155, 39, 0.3)" }}
            onClick={() => onNavigate('STUDENT_LOOKUP')}
            className="bg-transparent border-2 border-[#C59B27] text-white font-bold px-8 py-4 rounded-xl transition-all flex items-center gap-2 text-sm uppercase tracking-wider"
          >
            {t('studentPortal', 'STUDENT PORTAL')}
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
};
