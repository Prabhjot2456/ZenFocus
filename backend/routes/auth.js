import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { generateToken, authMiddleware } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (username.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' });
    }

    // Check if user exists
    const existing = req.db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(email, username);
    if (existing) {
      return res.status(409).json({ error: 'User with this email or username already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const result = req.db.prepare(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)'
    ).run(username, email.toLowerCase(), hashedPassword);

    const user = { id: result.lastInsertRowid, username, email: email.toLowerCase() };

    // Create empty user_data row
    req.db.prepare('INSERT INTO user_data (user_id) VALUES (?)').run(user.id);

    // Create leaderboard entry
    req.db.prepare(
      'INSERT INTO leaderboard (user_id, username) VALUES (?, ?)'
    ).run(user.id, username);

    const token = generateToken(user);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: { id: user.id, username, email: user.email, avatar: '🧑‍💻', bio: '' }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = req.db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/google
router.post('/google', (req, res) => {
  try {
    const { uid, email, displayName, photoURL } = req.body;

    if (!uid || !email) {
      return res.status(400).json({ error: 'UID and email are required' });
    }

    // Check if user exists by email
    let user = req.db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());

    if (!user) {
      // User doesn't exist, create them
      // We generate a random password since they use Google
      const randomPassword = bcrypt.hashSync(Math.random().toString(36).slice(-8), 10);
      const username = displayName || email.split('@')[0];
      
      const result = req.db.prepare(
        'INSERT INTO users (username, email, password, avatar) VALUES (?, ?, ?, ?)'
      ).run(username, email.toLowerCase(), randomPassword, photoURL || '🧑‍💻');

      user = { id: result.lastInsertRowid, username, email: email.toLowerCase(), avatar: photoURL || '🧑‍💻', bio: '' };

      // Create empty user_data row
      req.db.prepare('INSERT INTO user_data (user_id) VALUES (?)').run(user.id);

      // Create leaderboard entry
      req.db.prepare(
        'INSERT INTO leaderboard (user_id, username, avatar) VALUES (?, ?, ?)'
      ).run(user.id, username, user.avatar);
    }

    const token = generateToken(user);

    res.json({
      message: 'Google login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio }
    });
  } catch (err) {
    console.error('Google login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/me — verify token & get user info
router.get('/me', authMiddleware, (req, res) => {
  try {
    const user = req.db.prepare('SELECT id, username, email, avatar, bio, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/auth/profile — update profile
router.put('/profile', authMiddleware, (req, res) => {
  try {
    const { username, avatar, bio } = req.body;
    req.db.prepare('UPDATE users SET username = ?, avatar = ?, bio = ? WHERE id = ?')
      .run(username || req.user.username, avatar || '🧑‍💻', bio || '', req.user.id);

    // Update leaderboard username/avatar
    req.db.prepare('UPDATE leaderboard SET username = ?, avatar = ? WHERE user_id = ?')
      .run(username || req.user.username, avatar || '🧑‍💻', req.user.id);

    res.json({ message: 'Profile updated' });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
