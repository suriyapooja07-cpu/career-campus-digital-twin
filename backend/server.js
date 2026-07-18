require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));

// ─── Existing Routes ──────────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/students', require('./routes/students'));
app.use('/api/teacher',  require('./routes/teachers'));
app.use('/api/ai',       require('./routes/ai'));
app.use('/api/linkedin', require('./routes/linkedin'));

// ─── CollaborateAI Routes ─────────────────────────────────────────────────────
app.use('/api/collaborate/auth',        require('./routes/collaborate/auth'));
app.use('/api/collaborate/students',    require('./routes/collaborate/students'));
app.use('/api/collaborate/projects',    require('./routes/collaborate/projects'));
app.use('/api/collaborate/teams',       require('./routes/collaborate/teams'));
app.use('/api/collaborate/invitations', require('./routes/collaborate/invitations'));
app.use('/api/collaborate/chat',        require('./routes/collaborate/chat'));
app.use('/api/collaborate/analytics',   require('./routes/collaborate/analytics'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

// ─── Connect to MongoDB & Start Server ───────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser:    true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('MongoDB connected successfully');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
