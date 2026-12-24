const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getOne } = require('../db');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();

const { BASE_PATH } = require('../config');
const COOKIE_PATH = BASE_PATH || '/';

// Simple in-memory rate limiter for login
const loginAttempts = new Map();

const rateLimitLogin = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const attempts = loginAttempts.get(ip) || { count: 0, resetAt: now + 15 * 60 * 1000 };

  if (now > attempts.resetAt) {
    attempts.count = 0;
    attempts.resetAt = now + 15 * 60 * 1000;
  }

  if (attempts.count >= 10) {
    return res.status(429).json({ error: 'Too many failed login attempts. Please try again in 15 minutes.' });
  }

  attempts.count += 1;
  loginAttempts.set(ip, attempts);
  next();
};

// POST /api/auth/login
router.post('/login', rateLimitLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await getOne('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    // Reset rate limit counter on successful authentication
    const ip = req.ip || req.connection.remoteAddress;
    loginAttempts.delete(ip);

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure, // true when Apache forwards an HTTPS request (needs 'trust proxy')
      path: COOKIE_PATH, // keep the cookie scoped to the club site
      maxAge: 8 * 3600 * 1000
    });

    await logAudit(user.id, user.name, 'LOGIN', 'USER', user.id, `User logged in from ${req.ip}`);

    return res.json({
      message: 'Login successful',
      token,
      user: payload
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error during authentication' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await getOne('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user session' });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticateToken, async (req, res) => {
  if (req.user) {
    await logAudit(req.user.id, req.user.name, 'LOGOUT', 'USER', req.user.id, 'User logged out');
  }
  res.clearCookie('token', { path: COOKIE_PATH });
  return res.json({ message: 'Logged out successfully' });
});

module.exports = router;
