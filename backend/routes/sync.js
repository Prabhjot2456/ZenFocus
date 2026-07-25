import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// POST /api/sync/push — push all local data to server
router.post('/push', authMiddleware, (req, res) => {
  try {
    const { pomodoro, analytics, planner, countdown, achievements, settings } = req.body;

    req.db.prepare(`
      INSERT INTO user_data (user_id, pomodoro_data, analytics_data, planner_data, countdown_data, achievement_data, settings_data, synced_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(user_id) DO UPDATE SET
        pomodoro_data = excluded.pomodoro_data,
        analytics_data = excluded.analytics_data,
        planner_data = excluded.planner_data,
        countdown_data = excluded.countdown_data,
        achievement_data = excluded.achievement_data,
        settings_data = excluded.settings_data,
        synced_at = datetime('now')
    `).run(
      req.user.id,
      JSON.stringify(pomodoro || {}),
      JSON.stringify(analytics || {}),
      JSON.stringify(planner || {}),
      JSON.stringify(countdown || {}),
      JSON.stringify(achievements || {}),
      JSON.stringify(settings || {})
    );

    // Update leaderboard stats
    const pomodoroData = pomodoro || {};
    const analyticsData = analytics || {};
    const achievementData = achievements || {};

    const totalMinutes = Object.values(analyticsData.state?.dailyFocusMinutes || {}).reduce((s, m) => s + m, 0);
    const totalHours = Math.round((totalMinutes / 60) * 100) / 100;

    // Fetch the correct avatar from the database to avoid wiping it out
    const userRow = req.db.prepare('SELECT avatar FROM users WHERE id = ?').get(req.user.id);
    const avatar = userRow?.avatar || '🧑‍💻';

    req.db.prepare(`
      INSERT INTO leaderboard (user_id, username, avatar, total_focus_hours, total_sessions, streak_days, achievement_points, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(user_id) DO UPDATE SET
        total_focus_hours = excluded.total_focus_hours,
        total_sessions = excluded.total_sessions,
        streak_days = excluded.streak_days,
        achievement_points = excluded.achievement_points,
        updated_at = datetime('now')
    `).run(
      req.user.id,
      req.user.username,
      avatar,
      totalHours,
      pomodoroData.state?.totalSessions || 0,
      pomodoroData.state?.streak || 0,
      achievementData.state?.totalPoints || 0
    );

    res.json({ message: 'Data synced', synced_at: new Date().toISOString() });
  } catch (err) {
    console.error('Sync push error:', err);
    res.status(500).json({ error: 'Sync failed' });
  }
});

// GET /api/sync/pull — pull all data from server
router.get('/pull', authMiddleware, (req, res) => {
  try {
    const data = req.db.prepare('SELECT * FROM user_data WHERE user_id = ?').get(req.user.id);
    if (!data) {
      return res.json({ data: null });
    }

    res.json({
      data: {
        pomodoro: JSON.parse(data.pomodoro_data),
        analytics: JSON.parse(data.analytics_data),
        planner: JSON.parse(data.planner_data),
        countdown: JSON.parse(data.countdown_data),
        achievements: JSON.parse(data.achievement_data),
        settings: JSON.parse(data.settings_data),
      },
      synced_at: data.synced_at
    });
  } catch (err) {
    console.error('Sync pull error:', err);
    res.status(500).json({ error: 'Pull failed' });
  }
});

export default router;
