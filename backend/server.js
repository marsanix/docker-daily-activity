const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection with retry logic
let db;

async function connectWithRetry(retries = 10, delay = 5000) {
  for (let i = 0; i < retries; i++) {
    try {
      db = await mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'secret',
        database: process.env.DB_NAME || 'dailyactivity',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      // Test connection
      await db.query('SELECT 1');
      console.log('✅ Connected to MySQL database');
      return;
    } catch (err) {
      console.log(`⏳ Waiting for database... attempt ${i + 1}/${retries}`);
      await new Promise(res => setTimeout(res, delay));
    }
  }
  console.error('❌ Could not connect to database');
  process.exit(1);
}

// ============== ROUTES ==============

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// GET all activities
app.get('/activities', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM activities ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching activities:', err);
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

// GET single activity
app.get('/activities/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM activities WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching activity:', err);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

// POST create new activity
app.post('/activities', async (req, res) => {
  try {
    const { title, description, category, status } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const [result] = await db.query(
      'INSERT INTO activities (title, description, category, status) VALUES (?, ?, ?, ?)',
      [title, description || '', category || 'Other', status || 'Pending']
    );

    const [newActivity] = await db.query(
      'SELECT * FROM activities WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(newActivity[0]);
  } catch (err) {
    console.error('Error creating activity:', err);
    res.status(500).json({ error: 'Failed to create activity' });
  }
});

// PUT update activity
app.put('/activities/:id', async (req, res) => {
  try {
    const { title, description, category, status } = req.body;

    const [existing] = await db.query(
      'SELECT * FROM activities WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    await db.query(
      'UPDATE activities SET title = ?, description = ?, category = ?, status = ? WHERE id = ?',
      [
        title || existing[0].title,
        description !== undefined ? description : existing[0].description,
        category || existing[0].category,
        status || existing[0].status,
        req.params.id
      ]
    );

    const [updated] = await db.query(
      'SELECT * FROM activities WHERE id = ?',
      [req.params.id]
    );

    res.json(updated[0]);
  } catch (err) {
    console.error('Error updating activity:', err);
    res.status(500).json({ error: 'Failed to update activity' });
  }
});

// DELETE activity
app.delete('/activities/:id', async (req, res) => {
  try {
    const [existing] = await db.query(
      'SELECT * FROM activities WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    await db.query('DELETE FROM activities WHERE id = ?', [req.params.id]);
    res.json({ message: 'Activity deleted successfully' });
  } catch (err) {
    console.error('Error deleting activity:', err);
    res.status(500).json({ error: 'Failed to delete activity' });
  }
});

// ============== START SERVER ==============

async function start() {
  await connectWithRetry();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Backend server running on port ${PORT}`);
  });
}

start();
