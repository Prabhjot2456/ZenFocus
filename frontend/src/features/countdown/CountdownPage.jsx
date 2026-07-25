import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import ProgressRing from '../../components/ui/ProgressRing';
import { useCountdownStore } from '../../stores/countdownStore';
import { useAnalyticsStore } from '../../stores/analyticsStore';
import { useToastStore } from '../../stores/toastStore';
import { formatTime, generateId, getTimeColor } from '../../utils/helpers';
import {
  FiPlus,
  FiPlay,
  FiPause,
  FiRotateCcw,
  FiTrash2,
  FiCopy,
  FiSave,
  FiClock,
  FiBell,
  FiEdit2,
} from 'react-icons/fi';

/* ─── constants ─────────────────────────────────────────── */
const PRESET_COLORS = [
  '#7C3AED',
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#EC4899',
];

const pad = (n) => String(n).padStart(2, '0');

/* ─── animation variants ─────────────────────────────────── */
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

/* ─── tiny digit animation component ────────────────────── */
function AnimatedDigit({ value }) {
  return (
    <AnimatePresence mode="popLayout">
      <motion.span
        key={value}
        initial={{ y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 18, opacity: 0 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="inline-block"
      >
        {value}
      </motion.span>
    </AnimatePresence>
  );
}

/* ─── time block helper ─────────────────────────────────── */
function TimeUnit({ value, label }) {
  const digits = pad(value).split('');
  return (
    <div className="flex flex-col items-center">
      <div className="flex gap-0.5 text-4xl font-extrabold tabular-nums tracking-tight text-gray-900 dark:text-white sm:text-5xl">
        {digits.map((d, i) => (
          <AnimatedDigit key={`${label}-${i}-${d}`} value={d} />
        ))}
      </div>
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">
        {label}
      </span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Countdown Page
   ═══════════════════════════════════════════════════════════ */

export default function CountdownPage() {
  const {
    countdowns,
    templates,
    addCountdown,
    removeCountdown,
    pauseCountdown,
    resumeCountdown,
    resetCountdown,
    duplicateCountdown,
    tickCountdown,
    addTemplate,
    removeTemplate,
  } = useCountdownStore();

  const { logSession } = useAnalyticsStore();

  /* ─── modal state ─────────────────────────────────────── */
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: '',
    days: 0,
    hours: 0,
    minutes: 5,
    seconds: 0,
    color: PRESET_COLORS[0],
    saveTemplate: false,
  });

  /* track which countdowns we have already handled completion for */
  const completedRef = useRef(new Set());

  /* ─── beep helper ─────────────────────────────────────── */
  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // fallback: silent
      console.log('[ZenFocus] Countdown completed 🔔');
    }
  };

  /* ─── tick interval ───────────────────────────────────── */
  useEffect(() => {
    const id = setInterval(() => {
      const running = useCountdownStore.getState().countdowns.filter((c) => c.isRunning && !c.isPaused);
      running.forEach((c) => tickCountdown(c.id));
    }, 1000);
    return () => clearInterval(id);
  }, [tickCountdown]);

  /* ─── catch up when tab becomes visible ───────────────── */
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        const running = useCountdownStore.getState().countdowns.filter((c) => c.isRunning && !c.isPaused);
        running.forEach((c) => tickCountdown(c.id));
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [tickCountdown]);

  /* ─── watch for newly completed countdowns ────────────── */
  useEffect(() => {
    countdowns.forEach((c) => {
      if (c.isCompleted && !completedRef.current.has(c.id)) {
        completedRef.current.add(c.id);
        playBeep();
        useToastStore.getState().addToast(`⏰ "${c.name}" has finished!`, 'success');
        // log a session of the elapsed time
        const elapsedMin = Math.round(c.totalSeconds / 60);
        if (elapsedMin > 0) {
          logSession({ duration: elapsedMin, type: 'countdown' });
        }
      }
    });
  }, [countdowns, logSession]);

  /* ─── form helpers ────────────────────────────────────── */
  const resetForm = () =>
    setForm({ name: '', days: 0, hours: 0, minutes: 5, seconds: 0, color: PRESET_COLORS[0], saveTemplate: false });

  const handleCreate = () => {
    const totalSeconds =
      form.days * 86400 + form.hours * 3600 + form.minutes * 60 + form.seconds;
    if (totalSeconds <= 0) {
      useToastStore.getState().addToast('Duration must be greater than 0', 'warning');
      return;
    }
    addCountdown({
      name: form.name || 'Untitled Countdown',
      totalSeconds,
      color: form.color,
    });
    if (form.saveTemplate) {
      addTemplate({ name: form.name || 'Untitled', duration: totalSeconds, color: form.color });
    }
    resetForm();
    setShowCreate(false);
  };

  const handleTemplateClick = (tpl) => {
    addCountdown({
      name: tpl.name,
      totalSeconds: tpl.duration,
      color: tpl.color,
    });
  };

  /* ─── field change helper ─────────────────────────────── */
  const set = (key) => (e) => {
    const val = key === 'name' || key === 'color'
      ? e.target ? e.target.value : e
      : Math.max(0, parseInt(e.target?.value ?? e, 10) || 0);
    setForm((f) => ({ ...f, [key]: val }));
  };

  /* ═══════════════════════════════════════════════════════ */
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* ── Header ────────────────────────────────────────── */}
      <motion.div
        variants={item}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Countdown Timers
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Track events, deadlines & custom timers
          </p>
        </div>
        <Button
          variant="primary"
          size="lg"
          icon={<FiPlus />}
          onClick={() => setShowCreate(true)}
        >
          New Countdown
        </Button>
      </motion.div>

      {/* ── Templates ─────────────────────────────────────── */}
      {templates.length > 0 && (
        <motion.div variants={item}>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Templates
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
            {templates.map((tpl) => {
              const { hours, minutes, seconds } = formatTime(tpl.duration * 1000);
              return (
                <button
                  key={tpl.id}
                  onClick={() => handleTemplateClick(tpl)}
                  className="group flex shrink-0 items-center gap-3 rounded-2xl border border-white/5 bg-[#0f172a]/80 backdrop-blur-xl px-5 py-3 transition-all hover:border-primary/40"
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: tpl.color }}
                  />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {tpl.name}
                  </span>
                  <span className="text-xs text-gray-400">
                    {pad(hours)}:{pad(minutes)}:{pad(seconds)}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ── Countdown Cards Grid ──────────────────────────── */}
      {countdowns.length === 0 ? (
        <motion.div
          variants={item}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            className="text-7xl"
          >
            ⏱️
          </motion.div>
          <h2 className="mt-6 text-xl font-bold text-white">
            No countdowns yet
          </h2>
          <p className="mt-2 max-w-sm text-sm text-gray-400">
            Create your first countdown to track an upcoming event, deadline, or
            anything that matters to you.
          </p>
          <Button
            variant="primary"
            className="mt-6"
            icon={<FiPlus />}
            onClick={() => setShowCreate(true)}
          >
            Create One
          </Button>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {countdowns.map((c) => {
              const t = formatTime(c.remainingSeconds * 1000);
              const pct =
                c.totalSeconds > 0
                  ? Math.round((c.remainingSeconds / c.totalSeconds) * 100)
                  : 0;
              const timeColor = getTimeColor(pct);
              const statusLabel = c.isCompleted
                ? 'Completed'
                : c.isRunning
                  ? 'Running'
                  : c.isPaused
                    ? 'Paused'
                    : 'Ready';

              return (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.25 } }}
                  transition={{ duration: 0.35 }}
                >
                  <Card className="relative overflow-hidden p-6">
                    {/* color accent */}
                    <div
                      className="absolute inset-x-0 top-0 h-1"
                      style={{ backgroundColor: c.color }}
                    />

                    {/* name + status */}
                    <div className="mb-5 flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          {c.name}
                        </h3>
                        <span
                          className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            c.isCompleted
                              ? 'bg-success/10 text-success border border-success/20'
                              : c.isRunning
                                ? 'bg-primary/10 text-primary border border-primary/20'
                                : 'bg-white/5 text-gray-400 border border-white/10'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              c.isCompleted
                                ? 'bg-success'
                                : c.isRunning
                                  ? 'bg-primary animate-pulse'
                                  : 'bg-gray-400'
                            }`}
                          />
                          {statusLabel}
                        </span>
                      </div>
                      <div className="shrink-0">
                        <ProgressRing
                          percentage={pct}
                          size={56}
                          strokeWidth={5}
                          color={timeColor}
                          label=""
                          sublabel=""
                        />
                      </div>
                    </div>

                    {/* time display */}
                    <div className="mb-5 flex items-end justify-center gap-3">
                      {t.days > 0 && (
                        <>
                          <TimeUnit value={t.days} label="Days" />
                          <span className="mb-5 text-2xl font-light text-gray-300 dark:text-gray-600">:</span>
                        </>
                      )}
                      <TimeUnit value={t.hours} label="Hrs" />
                      <span className="mb-5 text-2xl font-light text-gray-300 dark:text-gray-600">:</span>
                      <TimeUnit value={t.minutes} label="Min" />
                      <span className="mb-5 text-2xl font-light text-gray-300 dark:text-gray-600">:</span>
                      <TimeUnit value={t.seconds} label="Sec" />
                    </div>

                    {/* progress bar */}
                    <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: timeColor }}
                        initial={false}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>

                    {/* controls */}
                    <div className="flex items-center justify-center gap-2">
                      {!c.isCompleted && (
                        <>
                          {c.isRunning ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={<FiPause />}
                              onClick={() => pauseCountdown(c.id)}
                            >
                              Pause
                            </Button>
                          ) : (
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<FiPlay />}
                              onClick={() => resumeCountdown(c.id)}
                              disabled={c.isCompleted}
                            >
                              {c.isPaused ? 'Resume' : 'Start'}
                            </Button>
                          )}
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<FiRotateCcw />}
                        onClick={() => {
                          resetCountdown(c.id);
                          completedRef.current.delete(c.id);
                        }}
                      >
                        Reset
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<FiCopy />}
                        onClick={() => duplicateCountdown(c.id)}
                        className="hidden sm:inline-flex"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<FiTrash2 />}
                        onClick={() => removeCountdown(c.id)}
                        className="text-danger hover:bg-danger/10"
                      />
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ═══ Create Modal ═════════════════════════════════ */}
      <Modal
        isOpen={showCreate}
        onClose={() => { setShowCreate(false); resetForm(); }}
        title="New Countdown"
        size="md"
      >
        <div className="space-y-5">
          {/* name */}
          <Input
            label="Name"
            placeholder="e.g. Product Launch"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            icon={<FiEdit2 />}
          />

          {/* duration grid */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Duration
            </label>
            <div className="grid grid-cols-4 gap-3">
              <Input
                label="Days"
                type="number"
                value={form.days}
                onChange={set('days')}
                placeholder="0"
              />
              <Input
                label="Hours"
                type="number"
                value={form.hours}
                onChange={set('hours')}
                placeholder="0"
              />
              <Input
                label="Minutes"
                type="number"
                value={form.minutes}
                onChange={set('minutes')}
                placeholder="5"
              />
              <Input
                label="Seconds"
                type="number"
                value={form.seconds}
                onChange={set('seconds')}
                placeholder="0"
              />
            </div>
          </div>

          {/* color picker */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Color
            </label>
            <div className="flex gap-2">
              {PRESET_COLORS.map((clr) => (
                <button
                  key={clr}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, color: clr }))}
                  className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-110 ${
                    form.color === clr
                      ? 'border-white ring-2 ring-primary scale-110'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: clr }}
                />
              ))}
            </div>
          </div>

          {/* save as template */}
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.saveTemplate}
              onChange={(e) =>
                setForm((f) => ({ ...f, saveTemplate: e.target.checked }))
              }
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary dark:border-dark-border"
            />
            <span className="flex items-center gap-1.5 text-sm text-gray-700 dark:text-gray-300">
              <FiSave className="h-3.5 w-3.5" /> Save as template
            </span>
          </label>

          {/* action buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => { setShowCreate(false); resetForm(); }}>
              Cancel
            </Button>
            <Button variant="primary" icon={<FiPlus />} onClick={handleCreate}>
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
