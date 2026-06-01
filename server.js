require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for request parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Configure secure session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'she_can_foundation_secret_key_2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 2, // 2 hours
    secure: false, // set to true if HTTPS is used
    httpOnly: true
  }
}));

// Authentication Middleware
function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) {
    next();
  } else {
    res.status(401).json({ success: false, error: 'Unauthorized: Admin access required' });
  }
}

// ---------------- SERVER APIS ----------------

// Form submission endpoint (Public)
app.post('/api/submit', async (req, res) => {
  const { name, email, interest, message } = req.body;

  // Server-side validation
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ success: false, error: 'Please enter a valid name (minimum 2 characters).' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  const validInterests = ['Education', 'Digital Initiatives', 'Community Programs', 'Other'];
  if (!interest || !validInterests.includes(interest)) {
    return res.status(400).json({ success: false, error: 'Please select a valid interest category.' });
  }

  if (!message || message.trim().length < 10) {
    return res.status(400).json({ success: false, error: 'Please enter a valid message (minimum 10 characters).' });
  }

  try {
    const submission = await db.addSubmission({
      name: name.trim(),
      email: email.trim(),
      interest,
      message: message.trim()
    });
    res.status(201).json({ success: true, message: 'Form Submitted Successfully', data: submission });
  } catch (err) {
    console.error('Error adding submission:', err);
    res.status(500).json({ success: false, error: 'Server error: Failed to save submission.' });
  }
});

// Admin Authentication check (Public)
app.get('/api/admin/status', (req, res) => {
  if (req.session && req.session.admin) {
    res.json({ loggedIn: true, user: req.session.admin });
  } else {
    res.json({ loggedIn: false });
  }
});

// Admin Login (Public)
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Please provide both username and password.' });
  }

  try {
    const user = await db.getUser(username);
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid username or password.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid username or password.' });
    }

    // Set Admin Session
    req.session.admin = username;
    res.json({ success: true, message: 'Logged in successfully' });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: 'Server error during authentication.' });
  }
});

// Admin Logout (Public)
app.post('/api/admin/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ success: false, error: 'Failed to log out.' });
    }
    res.clearCookie('connect.sid');
    res.json({ success: true, message: 'Logged out successfully' });
  });
});

// Get all submissions (Protected)
app.get('/api/admin/submissions', requireAdmin, async (req, res) => {
  try {
    const submissions = await db.getSubmissions();
    res.json({ success: true, data: submissions });
  } catch (err) {
    console.error('Error fetching submissions:', err);
    res.status(500).json({ success: false, error: 'Server error retrieving submissions.' });
  }
});

// Update submission status (Protected)
app.patch('/api/admin/submissions/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Pending', 'Reviewed', 'Shortlisted'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, error: 'Invalid application status.' });
  }

  try {
    const updated = await db.updateSubmissionStatus(id, status);
    if (updated) {
      res.json({ success: true, message: `Application status updated to ${status}` });
    } else {
      res.status(404).json({ success: false, error: 'Submission not found' });
    }
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ success: false, error: 'Server error updating status.' });
  }
});

// Delete submission (Protected)
app.delete('/api/admin/submissions/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await db.deleteSubmission(id);
    if (deleted) {
      res.json({ success: true, message: 'Application deleted successfully' });
    } else {
      res.status(404).json({ success: false, error: 'Submission not found' });
    }
  } catch (err) {
    console.error('Error deleting submission:', err);
    res.status(500).json({ success: false, error: 'Server error deleting submission.' });
  }
});

// Get Admin stats (Protected)
app.get('/api/admin/stats', requireAdmin, async (req, res) => {
  try {
    const stats = await db.getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    console.error('Error getting stats:', err);
    res.status(500).json({ success: false, error: 'Server error getting metrics.' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  SHE CAN FOUNDATION APP STARTED SUCCESSFULLY     `);
  console.log(`  Local server running at: http://localhost:${PORT} `);
  console.log(`  Database type currently used: ${db.getDbType().toUpperCase()}    `);
  console.log(`==================================================`);
});
