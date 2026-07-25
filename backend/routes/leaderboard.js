import { Router } from 'express';

const router = Router();

// GET /api/leaderboard — public leaderboard
router.get('/', (req, res) => {
  try {
    const category = req.query.category || 'focus_hours';
    let orderBy;

    switch (category) {
      case 'sessions':
        orderBy = 'total_sessions DESC';
        break;
      case 'streak':
        orderBy = 'streak_days DESC';
        break;
      case 'points':
        orderBy = 'achievement_points DESC';
        break;
      default:
        orderBy = 'total_focus_hours DESC';
    }

    const leaders = req.db.prepare(`
      SELECT
        user_id,
        username,
        avatar,
        total_focus_hours,
        total_sessions,
        streak_days,
        achievement_points,
        updated_at
      FROM leaderboard
      WHERE total_sessions > 0
      ORDER BY ${orderBy}
      LIMIT 50
    `).all();

    res.json({ leaders, category });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

export default router;
