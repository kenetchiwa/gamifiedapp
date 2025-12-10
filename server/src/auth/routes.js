const express = require('express');
const bcrypt = require('bcrypt');
const { generateToken } = require('./authMiddleware');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// In-memory user storage (replace with database in production)
const users = new Map();

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Check if user exists
    const existingUser = Array.from(users.values()).find(u => u.username === username);
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const userId = uuidv4();
    const user = {
      id: userId,
      username,
      email,
      password: hashedPassword,
      createdAt: new Date()
    };

    users.set(userId, user);

    const token = generateToken(userId, username);
    res.json({ 
      success: true, 
      userId, 
      username,
      token 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = Array.from(users.values()).find(u => u.username === username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user.id, user.username);
    res.json({ 
      success: true, 
      userId: user.id, 
      username: user.username,
      token 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Quick join (without authentication)
router.post('/quick-join', (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    const userId = uuidv4();
    const token = generateToken(userId, username);

    res.json({
      success: true,
      userId,
      username,
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
module.exports.router = router;
