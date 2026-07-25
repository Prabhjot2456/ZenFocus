import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiClock, FiTarget, FiZap, FiBarChart2, FiAward, FiBook, FiFileText, FiArrowRight, FiMoon, FiSun, FiGithub, FiTrendingUp } from 'react-icons/fi';
import { useThemeStore } from '../../stores/themeStore';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

/* ─────────────── animation presets ─────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

const staggerSlow = {
  visible: { transition: { staggerChildren: 0.15 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

/* ══════════════════════════════════════════════════════
   NAVBAR
   ══════════════════════════════════════════════════════ */
function Navbar() {
  const { isDark, toggleTheme } = useThemeStore();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-4 inset-x-0 z-50 transition-all duration-500 px-6 flex justify-center`}
    >
      <div className="w-full max-w-6xl flex items-center justify-between">
        {/* logo */}
        <Link to="/" className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
             <span className="text-white text-xs font-bold">Z</span>
          </div>
          ZenFocus
        </Link>

        {/* pill nav */}
        <div className="hidden md:flex items-center gap-1 bg-black/40 backdrop-blur-xl border border-white/5 rounded-full px-1.5 py-1.5 shadow-2xl">
          {['Home', 'Features', 'Why choose', 'Testimonials', 'FAQ'].map((t, i) => (
            <a
              key={t}
              href={t === 'Home' ? '#' : `#${t.toLowerCase().replace(' ', '-')}`}
              className={`px-5 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                i === 0 ? 'bg-primary text-white shadow-[0_0_15px_rgba(124,58,237,0.4)]' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {t}
            </a>
          ))}
        </div>

        {/* right side */}
        <div className="flex items-center gap-3">
           <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="hidden p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer text-gray-400"
          >
            {isDark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
          </button>
          <Link to="/auth">
             <div className="px-5 py-2 rounded-full border border-white/10 bg-white/5 text-white text-[13px] font-medium hover:bg-white/10 transition-colors">
               Sign In
             </div>
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

/* ══════════════════════════════════════════════════════
   HERO – DASHBOARD MOCKUP
   ══════════════════════════════════════════════════════ */
function DashboardMockup() {
  return (
    <div className="relative w-full max-w-4xl mx-auto mt-24 md:mt-32 h-[350px] md:h-[400px]">
      {/* Center card - Main Chart */}
      <motion.div
        variants={scaleIn}
        initial="hidden" animate="visible" transition={{ delay: 0.2 }}
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[90%] md:w-80 z-20 glass-strong rounded-[1.5rem] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.6)] border border-white/5 bg-[#0f172a]/90 backdrop-blur-2xl"
      >
        <div className="flex justify-between items-center mb-5">
           <span className="text-xs font-semibold text-gray-300">Focus Pattern</span>
           <div className="flex gap-3">
             <FiBook className="w-4 h-4 text-gray-500 hover:text-white transition-colors cursor-pointer"/>
             <FiClock className="w-4 h-4 text-gray-500 hover:text-white transition-colors cursor-pointer"/>
           </div>
        </div>
        <div className="mb-2">
           <span className="text-3xl font-bold text-white tracking-tight">4h 15m</span>
           <span className="text-[10px] text-gray-500 font-mono ml-2 uppercase">TODAY</span>
        </div>
        {/* Fake chart */}
        <div className="h-28 w-full mt-6 relative">
           <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible">
              <path d="M 0 30 Q 15 10 30 25 T 60 15 T 80 25 T 100 5" fill="none" stroke="currentColor" strokeWidth="2" className="text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.6)]" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="100" cy="5" r="3" fill="currentColor" className="text-white" />
           </svg>
        </div>
        <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5 text-xs font-medium text-gray-400">
           <span>Total Sessions</span>
           <span className="text-primary">+12%</span>
        </div>
      </motion.div>

      {/* Left card - Stats */}
      <motion.div
         initial={{ opacity: 0, x: -50, rotate: -2 }} animate={{ opacity: 1, x: 0, rotate: -2 }} transition={{ delay: 0.4, duration: 0.7 }}
         className="hidden md:block absolute top-16 left-[5%] w-72 z-10 glass-strong rounded-[1.5rem] p-6 border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl shadow-2xl"
      >
         <div className="flex justify-between items-center mb-6">
            <span className="text-sm font-semibold text-white">Subjects</span>
            <span className="text-[11px] text-primary font-medium hover:underline cursor-pointer">See All</span>
         </div>
         <div className="space-y-5">
            {[
              { name: 'CS101', val: '12h 30m', col: 'bg-blue-500' },
              { name: 'MATH', val: '8h 15m', col: 'bg-primary' },
              { name: 'PHYS', val: '5h 00m', col: 'bg-accent' }
            ].map(s => (
               <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className={`w-8 h-8 rounded-xl ${s.col} flex items-center justify-center opacity-90 shadow-lg`}>
                        <div className="w-3 h-3 bg-white rounded-full opacity-80"></div>
                     </div>
                     <span className="text-sm font-bold text-gray-200">{s.name}</span>
                  </div>
                  <div className="text-right">
                     <span className="text-sm font-bold text-white block">{s.val}</span>
                  </div>
               </div>
            ))}
         </div>
      </motion.div>

      {/* Right card - Timer */}
      <motion.div
         initial={{ opacity: 0, x: 50, rotate: 2 }} animate={{ opacity: 1, x: 0, rotate: 2 }} transition={{ delay: 0.5, duration: 0.7 }}
         className="hidden md:block absolute top-16 right-[5%] w-72 z-10 glass-strong rounded-[1.5rem] p-6 border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl shadow-2xl"
      >
         <div className="flex justify-between items-center mb-5">
            <span className="text-sm font-semibold text-white">Active Timer</span>
            <div className="flex gap-1 text-gray-500">
               <FiBarChart2 className="w-4 h-4 hover:text-white cursor-pointer"/>
               <FiTarget className="w-4 h-4 hover:text-white cursor-pointer"/>
            </div>
         </div>
         <div className="bg-white/5 rounded-xl p-4 mb-5 flex justify-between items-center border border-white/5">
            <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Pomodoro</span>
            <span className="text-xs font-semibold text-gray-300">25 Min</span>
         </div>
         <div className="flex justify-between items-center bg-[#020617] p-4 rounded-xl border border-white/5 relative overflow-hidden">
             <div className="absolute inset-y-0 left-0 bg-primary/20 w-[60%]"></div>
             <div className="relative z-10">
                <span className="text-primary text-xs font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(124,58,237,0.8)]"></span>
                  Focus
                </span>
             </div>
             <span className="text-xl font-bold text-white relative z-10">10:00</span>
         </div>
      </motion.div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   HERO SECTION
   ══════════════════════════════════════════════════════ */
function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center pt-32 md:pt-40 pb-16 px-6 overflow-hidden">
      {/* Background glow specific to hero */}
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.12)_0%,rgba(0,0,0,0)_70%)] pointer-events-none mix-blend-screen" />
      
      {/* Floating tags matching Cryptox Bitora/Chainly style */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 1 }} className="absolute inset-0 pointer-events-none max-w-6xl mx-auto hidden md:block">
         <div className="absolute top-[20%] left-[8%] px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-[11px] font-semibold text-gray-300 flex items-center gap-2">
           <span>Productivity</span> <FiZap className="w-3.5 h-3.5 text-primary" />
         </div>
         <div className="absolute top-[35%] left-[12%] px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-[11px] font-semibold text-gray-300 flex items-center gap-2">
           <span>Focus</span> <FiTarget className="w-3.5 h-3.5" />
         </div>
         <div className="absolute top-[18%] right-[10%] px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-[11px] font-semibold text-gray-300 flex items-center gap-2">
           <FiAward className="w-3.5 h-3.5 text-primary" /> <span>Achievements</span>
         </div>
         <div className="absolute top-[32%] right-[15%] px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-[11px] font-semibold text-gray-300 flex items-center gap-2">
           <FiClock className="w-3.5 h-3.5" /> <span>Analytics</span>
         </div>
      </motion.div>

      {/* content */}
      <motion.div
        initial="hidden" animate="visible" variants={stagger}
        className="relative z-10 text-center max-w-4xl mx-auto"
      >
        <motion.h1 variants={fadeUp} className="text-5xl md:text-[5.5rem] font-medium leading-[1.05] tracking-tight text-white mb-6">
          Step Into The Future Of<br/>
          <span className="font-bold">Smart Studying</span>
        </motion.h1>

        <motion.p variants={fadeUp} className="text-sm md:text-base text-gray-400 mb-8 max-w-xl mx-auto font-medium">
          AI-optimized study sessions with human-grade analytics and decision-making for ultimate productivity.
        </motion.p>

        <motion.div variants={fadeUp} className="flex justify-center">
          <Link to="/auth" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-white font-bold text-[13px] hover:bg-primary-light transition-all shadow-[0_0_20px_rgba(124,58,237,0.3)] hover:shadow-[0_0_30px_rgba(124,58,237,0.5)]">
            Get Started <FiArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </motion.div>
      </motion.div>

      <DashboardMockup />
    </section>
  );
}

/* ══════════════════════════════════════════════════════
   LOGO TICKER
   ══════════════════════════════════════════════════════ */
function LogoTicker() {
  return (
    <div className="py-12 border-y border-white/5 bg-[#020617]">
       <p className="text-center text-[10px] uppercase tracking-widest text-gray-500 mb-8 font-bold">
         Simplifying Study Workflows For 2,500+ Students
       </p>
       <div className="flex justify-center gap-10 md:gap-24 items-center opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
          <div className="flex items-center gap-2 text-white font-bold text-lg"><FiZap /> Logoipsum</div>
          <div className="flex items-center gap-2 text-white font-bold text-lg"><FiTarget /> Logoipsum</div>
          <div className="flex items-center gap-2 text-white font-bold text-lg"><FiAward /> Logoipsum</div>
          <div className="hidden md:flex items-center gap-2 text-white font-bold text-lg"><FiClock /> Logoipsum</div>
          <div className="hidden md:flex items-center gap-2 text-white font-bold text-lg"><FiBook /> Logoipsum</div>
       </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   FEATURES SECTION
   ══════════════════════════════════════════════════════ */
function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-6 max-w-5xl mx-auto">
       <div className="text-center mb-16">
          <h2 className="text-3xl md:text-[2.75rem] font-medium text-white tracking-tight leading-tight">
             Powerful Features<br/>
             <span className="font-bold">For Smarter Studying</span>
          </h2>
          <p className="mt-4 text-[13px] text-gray-400 font-medium max-w-sm mx-auto">
            AI-optimized tools designed to help you analyze focus patterns and make informed decisions.
          </p>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Top large card spanning full width */}
          <div className="md:col-span-2 glass-strong rounded-3xl p-8 md:p-10 border border-white/5 bg-[#0f172a]/60 backdrop-blur-md flex flex-col md:flex-row items-center overflow-hidden relative group transition-all duration-300 hover:bg-[#0f172a]/80 hover:border-white/10">
             <div className="md:w-1/2 z-10">
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4 leading-tight">Tools For Better<br/>Time Management</h3>
                <p className="text-[13px] text-gray-400 mb-8 max-w-sm leading-relaxed">Smart platforms designed to help you analyze productivity and make informed decisions on when to study and when to rest.</p>
                <Link to="/auth" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-white font-bold text-[13px] hover:bg-primary-light transition-all shadow-[0_0_15px_rgba(124,58,237,0.2)]">
                  Get Started <FiArrowRight className="w-3 h-3" />
                </Link>
             </div>
             {/* Large Chart Graphic */}
             <div className="md:w-1/2 h-48 md:h-64 w-full relative mt-8 md:mt-0 opacity-80 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute bottom-0 inset-x-0 h-2/3 bg-gradient-to-t from-primary/10 to-transparent blur-xl"></div>
                <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible absolute inset-0">
                  <path d="M 0 35 Q 10 20 20 25 T 40 15 T 60 20 T 80 10 T 100 5 L 100 40 L 0 40 Z" fill="url(#chart-grad)" opacity="0.3" />
                  <path d="M 0 35 Q 10 20 20 25 T 40 15 T 60 20 T 80 10 T 100 5" fill="none" stroke="#7c3aed" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-[0_0_8px_rgba(124,58,237,0.5)]" />
                  <defs>
                     <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7c3aed" />
                        <stop offset="100%" stopColor="transparent" />
                     </linearGradient>
                  </defs>
                </svg>
                {/* X axis labels */}
                <div className="absolute bottom-2 left-0 right-0 flex justify-between px-2 text-[9px] text-gray-600 font-mono font-bold">
                  <span>1H</span><span>2H</span><span>3H</span><span>4H</span><span>5H</span><span>ALL</span>
                </div>
             </div>
          </div>

          {/* Bottom small card 1 */}
          <div className="glass-strong rounded-3xl p-6 md:p-8 border border-white/5 bg-[#0f172a]/60 backdrop-blur-md transition-all duration-300 hover:bg-[#0f172a]/80 hover:border-white/10 group">
             <div className="h-44 mb-8 bg-[#1e293b] rounded-2xl border border-white/5 flex flex-col justify-center px-5 space-y-4 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all duration-500"></div>
                {[
                  { n: 'Math Study', v: '2h 15m', c: 'text-primary' },
                  { n: 'Science Project', v: '1h 30m', c: 'text-white' },
                  { n: 'Reading', v: '45m', c: 'text-gray-500' }
                ].map((x,i) => (
                   <div key={i} className="flex justify-between items-center text-xs relative z-10">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                           <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${x.n}`} alt="avatar" className="w-5 h-5 rounded-full opacity-80" />
                        </div>
                        <div>
                           <span className="text-white font-semibold block">{x.n}</span>
                           <span className="text-[9px] text-gray-500 font-mono">{i === 0 ? '+12%' : i === 1 ? '+5%' : '-2%'}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`font-bold block ${x.c}`}>{x.v}</span>
                        <span className="text-[9px] text-gray-500 font-mono uppercase tracking-wider">{i === 0 ? '75.00XP' : i === 1 ? '50.00XP' : '20.00XP'}</span>
                      </div>
                   </div>
                ))}
             </div>
             <h3 className="text-lg font-bold text-white mb-2">Advanced Tracking</h3>
             <p className="text-[12px] text-gray-400">Keep detailed logs of every subject and task with precision.</p>
          </div>

          {/* Bottom small card 2 */}
          <div className="glass-strong rounded-3xl p-6 md:p-8 border border-white/5 bg-[#0f172a]/60 backdrop-blur-md transition-all duration-300 hover:bg-[#0f172a]/80 hover:border-white/10 group">
             <div className="h-44 mb-8 bg-[#1e293b] rounded-2xl border border-white/5 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                   {/* Target/Shield Graphic */}
                   <div className="w-24 h-24 rounded-[1rem] border border-white/10 bg-white/5 flex items-center justify-center backdrop-blur-sm relative z-10 shadow-xl">
                       <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.6)]">
                             <FiAward className="w-4 h-4 text-white" />
                          </div>
                       </div>
                   </div>
                </div>
                {/* Nodes pointing to center */}
                <div className="absolute top-4 left-4 right-4 flex justify-between">
                   <div className="w-12 h-6 bg-white/5 border border-white/10 rounded-full flex items-center justify-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                   </div>
                   <div className="w-12 h-6 bg-white/5 border border-white/10 rounded-full flex items-center justify-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-primary/50"></div>
                   </div>
                </div>
                {/* SVG connection lines */}
                <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none">
                   <path d="M 40 24 L 150 70 M 280 24 L 170 70" stroke="white" strokeWidth="1" strokeDasharray="2 4" fill="none" />
                   <path d="M 160 140 L 160 180" stroke="white" strokeWidth="1" strokeDasharray="2 4" fill="none" />
                </svg>
             </div>
             <h3 className="text-lg font-bold text-white mb-2">Smart AI Management</h3>
             <p className="text-[12px] text-gray-400">AI determines the optimal break times and study methods.</p>
          </div>
       </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════════
   FOOTER
   ══════════════════════════════════════════════════════ */
function Footer() {
  return (
    <footer className="border-t border-white/5 py-10 px-6 bg-[#020617]">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium text-gray-600">
        <span>© 2025 ZenFocus. Designed for peak performance.</span>
        <div className="flex items-center gap-6">
          <a href="https://github.com/Prabhjot2456" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1.5">
            <FiGithub className="w-3.5 h-3.5" /> GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ══════════════════════════════════════════════════════
   LANDING PAGE – DEFAULT EXPORT
   ══════════════════════════════════════════════════════ */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#020617] text-white overflow-x-hidden selection:bg-primary/30">
      <Navbar />
      <HeroSection />
      <LogoTicker />
      <FeaturesSection />
      <Footer />
    </div>
  );
}
