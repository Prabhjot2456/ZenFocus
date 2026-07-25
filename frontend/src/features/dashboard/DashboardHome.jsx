import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { usePomodoroStore } from '../../stores/pomodoroStore';
import { useAnalyticsStore } from '../../stores/analyticsStore';
import { useAchievementStore } from '../../stores/achievementStore';
import { useAuthStore } from '../../stores/authStore';
import { getGreeting, formatDuration } from '../../utils/helpers';
import { generateMotivation, getDailyTip } from '../../utils/motivation';
import {
  FiClock,
  FiTarget,
  FiAward,
  FiTrendingUp,
  FiPlus,
  FiMoreHorizontal,
  FiPaperclip,
  FiMic,
  FiSend,
  FiMaximize2
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

/* ─── animation presets ─────────────────────────────────── */
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemAnim = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

/* ─── helpers ────────────────────────────────────────────── */
function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

/* ═══════════════════════════════════════════════════════════
   Dashboard Home
   ═══════════════════════════════════════════════════════════ */
export default function DashboardHome() {
  const { user } = useAuthStore();
  const name = user?.username || 'User';
  const { sessionsCompleted, streak, totalSessions, isBreak } = usePomodoroStore();
  const { focusSessions, getDailyTotal } = useAnalyticsStore();
  const { totalPoints } = useAchievementStore();
  const [motivation, setMotivation] = useState({ message: '' });
  
  useEffect(() => {
    setMotivation(generateMotivation({
      sessionsToday: sessionsCompleted,
      totalSessions,
      currentStreak: streak,
      isOnBreak: isBreak,
    }));
  }, [sessionsCompleted, totalSessions, streak, isBreak]);

  const todayMinutes = getDailyTotal(todayKey());
  const todayHours = Math.floor(todayMinutes / 60);
  const todayRemainder = todayMinutes % 60;
  const focusDisplay =
    todayHours > 0
      ? `${todayHours}h ${todayRemainder}m`
      : `${todayRemainder}m`;

  /* recent sessions for table (last 5) */
  const recentSessions = [...focusSessions]
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
    .slice(0, 5);

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-full"
    >
      {/* ── 1. Welcome Header ─────────────────────────────── */}
      <motion.div variants={itemAnim} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-xs font-semibold text-gray-400 mb-1 flex items-center gap-2">
            Welcome back {name} <span className="text-yellow-500">👋</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Dashboard Overview
          </h1>
        </div>
        <Link to="/app/pomodoro">
           <button className="flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-primary to-[#ff3300] hover:from-primary-light hover:to-primary text-white text-[13px] font-bold shadow-[0_0_20px_rgba(124,58,237,0.4)] transition-all">
             <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                <FiPlus className="w-3 h-3" />
             </div>
             New Session
           </button>
        </Link>
      </motion.div>

      {/* ── 2. Top Stats Grid (4 Cards) ──────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Glowing Red/Orange */}
        <motion.div variants={itemAnim} className="rounded-2xl p-5 border border-white/10 relative overflow-hidden group">
           <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-[#992200] opacity-80 mix-blend-screen"></div>
           <div className="absolute inset-0 bg-black/20"></div>
           {/* Ambient bottom glow */}
           <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-3xl group-hover:bg-white/30 transition-all"></div>
           
           <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                 <div className="w-8 h-8 rounded-full bg-black/20 border border-white/10 flex items-center justify-center text-white">
                    <FiClock size={14} />
                 </div>
                 <FiMoreHorizontal className="text-white/50 w-5 h-5 cursor-pointer hover:text-white" />
              </div>
              <p className="text-[11px] font-semibold text-white/70 mb-1">Total Focus Time</p>
              <h2 className="text-2xl font-bold text-white">{focusDisplay}</h2>
           </div>
        </motion.div>

        {/* Card 2: Dark Glass */}
        <motion.div variants={itemAnim} className="rounded-2xl p-5 border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
           <div className="flex justify-between items-start mb-6">
                 <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-gray-400">
                    <FiTarget size={14} />
                 </div>
                 <FiMoreHorizontal className="text-gray-600 w-5 h-5 cursor-pointer hover:text-white" />
           </div>
           <p className="text-[11px] font-semibold text-gray-500 mb-1">Sessions Today</p>
           <h2 className="text-2xl font-bold text-white">{sessionsCompleted}</h2>
        </motion.div>

        {/* Card 3: Dark Glass */}
        <motion.div variants={itemAnim} className="rounded-2xl p-5 border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
           <div className="flex justify-between items-start mb-6">
                 <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-gray-400">
                    <FiTrendingUp size={14} />
                 </div>
                 <FiMoreHorizontal className="text-gray-600 w-5 h-5 cursor-pointer hover:text-white" />
           </div>
           <p className="text-[11px] font-semibold text-gray-500 mb-1">Current Streak</p>
           <h2 className="text-2xl font-bold text-white">{streak} <span className="text-sm">🔥</span></h2>
        </motion.div>

        {/* Card 4: Dark Glass */}
        <motion.div variants={itemAnim} className="rounded-2xl p-5 border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
           <div className="flex justify-between items-start mb-6">
                 <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-gray-400">
                    <FiAward size={14} />
                 </div>
                 <FiMoreHorizontal className="text-gray-600 w-5 h-5 cursor-pointer hover:text-white" />
           </div>
           <p className="text-[11px] font-semibold text-gray-500 mb-1">Achievement Points</p>
           <div className="flex items-end gap-3">
                 <h2 className="text-2xl font-bold text-white">{totalPoints}</h2>
           </div>
        </motion.div>
      </div>

      {/* ── 3. Middle Section (Chart & AI Chat) ──────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
         {/* Focus Trends Chart (Large) */}
         <motion.div variants={itemAnim} className="lg:col-span-2 rounded-2xl p-5 border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl flex flex-col relative overflow-hidden group">
            <div className="flex justify-between items-center mb-6">
               <span className="text-[13px] font-bold text-white">Focus Trends</span>
               <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 bg-white/5 border border-white/10 px-2 py-1 rounded-full cursor-pointer hover:text-white">Monthly</span>
                  <FiMoreHorizontal className="text-gray-600 w-5 h-5 cursor-pointer hover:text-white" />
               </div>
            </div>
            
            {/* Chart Graphic Area */}
            <div className="flex-1 min-h-[200px] relative w-full opacity-80 group-hover:opacity-100 transition-opacity">
               {/* Y Axis labels */}
               <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-[9px] text-gray-600 font-mono">
                 <span>40H</span><span>30H</span><span>20H</span><span>10H</span><span>0</span>
               </div>
               {/* Horizontal grid lines */}
               <div className="absolute left-6 right-0 top-0 bottom-6 flex flex-col justify-between pointer-events-none">
                 {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-full h-px bg-white/5"></div>
                 ))}
               </div>
               
               {/* Line Charts (Mock) */}
               <div className="absolute left-6 right-0 top-0 bottom-6">
                  {/* Top line (faded) */}
                  <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible preserve-aspect-ratio-none absolute inset-0">
                     <path d="M 0 10 Q 10 15 20 12 T 40 18 T 60 10 T 80 15 T 100 8" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  </svg>
                  {/* Primary line (Red/Orange area) */}
                  <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible preserve-aspect-ratio-none absolute inset-0">
                     <path d="M 0 35 Q 10 30 20 28 T 40 20 T 60 15 T 80 18 T 100 12 L 100 40 L 0 40 Z" fill="url(#chart-area)" opacity="0.4" />
                     <path d="M 0 35 Q 10 30 20 28 T 40 20 T 60 15 T 80 18 T 100 12" fill="none" stroke="#7c3aed" strokeWidth="2" vectorEffect="non-scaling-stroke" className="drop-shadow-[0_0_8px_rgba(124,58,237,0.6)]" />
                     {/* Data point glow */}
                     <circle cx="60" cy="15" r="1.5" fill="#fff" className="drop-shadow-[0_0_10px_rgba(255,255,255,1)]" />
                     
                     <defs>
                        <linearGradient id="chart-area" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="0%" stopColor="#7c3aed" />
                           <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                     </defs>
                  </svg>
                  
                  {/* Tooltip (Mock) */}
                  <div className="absolute top-[20%] left-[50%] -translate-x-1/2 bg-[#1e293b] border border-white/10 rounded-lg p-2 shadow-2xl flex flex-col gap-1 z-10">
                     <span className="text-[9px] text-gray-500 font-medium">Aug 27, 2025</span>
                     <div className="flex gap-4">
                        <div>
                           <span className="text-[9px] text-gray-500 block">Focus</span>
                           <span className="text-[11px] text-white font-bold block">4h 20m</span>
                        </div>
                        <div>
                           <span className="text-[9px] text-gray-500 block">Breaks</span>
                           <span className="text-[11px] text-white font-bold block">45m</span>
                        </div>
                     </div>
                  </div>
                  {/* Vertical dashed line for tooltip */}
                  <div className="absolute left-[60%] top-0 bottom-0 w-px border-l border-dashed border-white/20"></div>
               </div>

               {/* X Axis labels */}
               <div className="absolute bottom-0 left-6 right-0 flex justify-between text-[9px] text-gray-600 font-mono">
                  <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
               </div>
            </div>
         </motion.div>

         {/* AI Assistant Chat Widget (Small) */}
         <motion.div variants={itemAnim} className="lg:col-span-1 rounded-2xl p-5 border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl flex flex-col h-[300px] lg:h-auto">
            <div className="flex justify-between items-center mb-4">
               <span className="text-[13px] font-bold text-white">AI Assistant</span>
               <FiMaximize2 className="text-gray-600 w-3.5 h-3.5 cursor-pointer hover:text-white" />
            </div>
            
            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-hide flex flex-col justify-end">
               {/* User msg */}
               <div className="self-end max-w-[85%] bg-white/5 border border-white/10 rounded-xl rounded-tr-sm p-3 relative">
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                     I need motivation for my upcoming study session.
                  </p>
                  <span className="text-[8px] text-gray-600 absolute -left-8 bottom-1">11:30 AM</span>
               </div>
               
               {/* AI msg */}
               <div className="self-start max-w-[90%] bg-[#1e293b] border border-white/5 rounded-xl rounded-tl-sm p-3 relative">
                  <p className="text-[11px] text-gray-300 leading-relaxed italic">
                     "{motivation.message || getDailyTip()}"
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                     <div className="w-5 h-5 rounded bg-white/5 flex items-center justify-center border border-white/5 cursor-pointer hover:bg-white/10 text-gray-400 hover:text-white">
                        <FiPaperclip size={10} />
                     </div>
                  </div>
                  <span className="text-[8px] text-gray-600 absolute -right-9 bottom-1">11:31 AM</span>
               </div>
            </div>

            {/* Input Area */}
            <div className="relative">
               <input 
                 type="text" 
                 placeholder="Ask AI Assistant anything..." 
                 className="w-full bg-[#1e293b] border border-white/10 rounded-full py-2.5 pl-4 pr-20 text-[11px] text-white placeholder-gray-600 focus:outline-none focus:border-white/20 transition-colors"
                 disabled
               />
               <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex gap-1">
                  <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-gray-400 cursor-pointer hover:text-white">
                     <FiMic size={10} />
                  </div>
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-black cursor-pointer hover:bg-gray-200">
                     <FiSend size={10} className="ml-[-1px] mt-[1px]" />
                  </div>
               </div>
            </div>
         </motion.div>
      </div>

      {/* ── 4. Bottom Section (Table) ────────────────────── */}
      <motion.div variants={itemAnim} className="rounded-2xl p-5 border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl overflow-x-auto">
         <div className="flex justify-between items-center mb-6 min-w-[600px]">
            <span className="text-[13px] font-bold text-white">Recent Sessions</span>
            <div className="flex gap-2 text-gray-400">
               <div className="w-7 h-7 rounded bg-white/5 border border-white/5 flex items-center justify-center cursor-pointer hover:text-white"><FiTrendingUp size={12}/></div>
               <div className="w-7 h-7 rounded bg-white/5 border border-white/5 flex items-center justify-center cursor-pointer hover:text-white"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg></div>
               <div className="w-7 h-7 rounded bg-white/5 border border-white/5 flex items-center justify-center cursor-pointer hover:text-white"><FiClock size={12}/></div>
            </div>
         </div>
         
         <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
               <tr className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold border-b border-white/5">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Description</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Category</th>
                  <th className="pb-3 font-medium">Duration</th>
                  <th className="pb-3 font-medium text-center">Status</th>
                  <th className="pb-3"></th>
               </tr>
            </thead>
            <tbody className="text-sm">
               {recentSessions.length === 0 ? (
                  <tr>
                     <td colSpan="7" className="py-8 text-center text-gray-500 text-xs">
                        No recent sessions found.
                     </td>
                  </tr>
               ) : (
                  recentSessions.map((s) => (
                     <tr key={s.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                        <td className="py-3.5 text-gray-400 text-xs font-mono">{new Date(s.completedAt).toISOString().split('T')[0]}</td>
                        <td className="py-3.5 text-gray-300 text-xs font-medium">{s.taskTitle || 'Focus Session'}</td>
                        <td className="py-3.5 text-gray-400 text-xs capitalize">{s.type}</td>
                        <td className="py-3.5 text-gray-400 text-xs">Productivity</td>
                        <td className="py-3.5 text-white text-xs font-mono">{formatDuration(s.duration)}</td>
                        <td className="py-3.5 text-center">
                           <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-success/30 bg-success/10 text-[9px] font-bold text-success uppercase tracking-wider">
                              <span className="w-1 h-1 rounded-full bg-success"></span> Completed
                           </span>
                        </td>
                        <td className="py-3.5 text-right text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                           <FiMoreHorizontal className="inline cursor-pointer hover:text-white" />
                        </td>
                     </tr>
                  ))
               )}
               {/* Pad with mock rows if empty or few for layout */}
               {[...Array(Math.max(0, 3 - recentSessions.length))].map((_, i) => (
                  <tr key={`mock-${i}`} className="border-b border-white/5 opacity-40 hover:opacity-100 transition-all group">
                     <td className="py-3.5 text-gray-500 text-xs font-mono">2025-11-10</td>
                     <td className="py-3.5 text-gray-500 text-xs font-medium">Reading Material</td>
                     <td className="py-3.5 text-gray-500 text-xs">Pomodoro</td>
                     <td className="py-3.5 text-gray-500 text-xs">Study</td>
                     <td className="py-3.5 text-gray-500 text-xs font-mono">25m 00s</td>
                     <td className="py-3.5 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-primary/30 bg-primary/10 text-[9px] font-bold text-primary uppercase tracking-wider">
                           <span className="w-1 h-1 rounded-full bg-primary"></span> Scheduled
                        </span>
                     </td>
                     <td className="py-3.5 text-right text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        <FiMoreHorizontal className="inline cursor-pointer hover:text-white" />
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
      </motion.div>
    </motion.div>
  );
}
