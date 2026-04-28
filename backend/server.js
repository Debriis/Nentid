// server.js  –  Nexus Backend v2  (DigiLocker-style NexID)
const express  = require('express');
const cors     = require('cors');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const db  = require('./db');
const app = express();
const PORT       = process.env.PORT       || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'nexus_secret';

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── File upload (multer) ───────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },           // 5 MB max
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|pdf/;
    allowed.test(path.extname(file.originalname).toLowerCase())
      ? cb(null, true)
      : cb(new Error('Only JPG, PNG, PDF files are allowed'));
  }
});

// ── Auth middleware ────────────────────────────────────────────────────────────
function auth(req, res, next) {
  const token = (req.headers['authorization'] || '').split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token required' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function makeNexid() {
  const year   = new Date().getFullYear();
  const digits = String(Math.floor(10000 + Math.random() * 90000));
  return `NX-${year}-${digits}`;
}

function makeDocId()  { return `DOC-${uuidv4().substring(0,8).toUpperCase()}`; }
function makeFileId() { return `FIL-${uuidv4().substring(0,8).toUpperCase()}`; }

// ══════════════════════════════════════════════════════════════════════════════
//  AUTH ROUTES
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/register
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password)
      return res.status(400).json({ error: 'All fields are required' });
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });

    const [existing] = await db.execute('SELECT email FROM users WHERE email=?', [email]);
    if (existing.length) return res.status(409).json({ error: 'Email already registered' });

    const password_hash = await bcrypt.hash(password, 12);

    // Ensure unique NexID
    let nexid, unique = false;
    while (!unique) {
      nexid = makeNexid();
      const [chk] = await db.execute('SELECT nexid FROM users WHERE nexid=?', [nexid]);
      if (!chk.length) unique = true;
    }

    await db.execute(
      'INSERT INTO users (nexid, name, email, phone, password_hash) VALUES (?,?,?,?,?)',
      [nexid, name, email, phone, password_hash]
    );

    res.status(201).json({ message: 'Registration successful', nexid, name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// POST /api/login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password required' });

    const [rows] = await db.execute('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ nexid: user.nexid, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful',
      token,
      user: { nexid: user.nexid, name: user.name, email: user.email, phone: user.phone, created_at: user.created_at }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
//  USER ROUTE
// ══════════════════════════════════════════════════════════════════════════════

// GET /api/user
app.get('/api/user', auth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT nexid, name, email, phone, created_at FROM users WHERE nexid=?',
      [req.user.nexid]
    );
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json({ user: rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
//  DOCUMENT ROUTES
// ══════════════════════════════════════════════════════════════════════════════

// GET /api/documents  –  list all docs for logged-in user
app.get('/api/documents', auth, async (req, res) => {
  try {
    const [docs] = await db.execute(
      `SELECT d.*, 
              f.file_id, f.file_url
       FROM documents d
       LEFT JOIN document_files f ON d.doc_id = f.doc_id
       WHERE d.nexid = ?
       ORDER BY d.created_at DESC`,
      [req.user.nexid]
    );

    // Group files under each document
    const map = {};
    docs.forEach(row => {
      if (!map[row.doc_id]) {
        map[row.doc_id] = {
          doc_id: row.doc_id, nexid: row.nexid,
          document_type: row.document_type, document_number: row.document_number,
          issue_date: row.issue_date, expiry_date: row.expiry_date,
          created_at: row.created_at, files: []
        };
      }
      if (row.file_id) map[row.doc_id].files.push({ file_id: row.file_id, file_url: row.file_url });
    });

    res.json({ documents: Object.values(map) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching documents' });
  }
});

// POST /api/documents  –  add document + optional file
app.post('/api/documents', auth, upload.single('file'), async (req, res) => {
  try {
    const { document_type, document_number, issue_date, expiry_date } = req.body;

    if (!document_type || !document_number)
      return res.status(400).json({ error: 'document_type and document_number are required' });

    const doc_id = makeDocId();

    await db.execute(
      'INSERT INTO documents (doc_id, nexid, document_type, document_number, issue_date, expiry_date) VALUES (?,?,?,?,?,?)',
      [doc_id, req.user.nexid, document_type, document_number,
       issue_date || null, expiry_date || null]
    );

    let fileRecord = null;
    if (req.file) {
      const file_id  = makeFileId();
      const file_url = `/uploads/${req.file.filename}`;
      await db.execute(
        'INSERT INTO document_files (file_id, doc_id, file_url) VALUES (?,?,?)',
        [file_id, doc_id, file_url]
      );
      fileRecord = { file_id, file_url };
    }

    res.status(201).json({ message: 'Document added', doc_id, fileRecord });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error adding document' });
  }
});

// DELETE /api/documents/:id
app.delete('/api/documents/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    // Ownership check
    const [rows] = await db.execute(
      'SELECT nexid FROM documents WHERE doc_id=?', [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Document not found' });
    if (rows[0].nexid !== req.user.nexid) return res.status(403).json({ error: 'Access denied' });

    // Delete physical files
    const [files] = await db.execute('SELECT file_url FROM document_files WHERE doc_id=?', [id]);
    files.forEach(f => {
      const fullPath = path.join(__dirname, f.file_url);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    });

    await db.execute('DELETE FROM documents WHERE doc_id=?', [id]);
    res.json({ message: 'Document deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting document' });
  }
});

// ── Health check ───────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.json({ message: '🔷 Nexus API v2 running' }));

app.listen(PORT, () => {
  console.log(`\n🔷  Nexus Server  →  http://localhost:${PORT}`);
  console.log('   POST  /api/register');
  console.log('   POST  /api/login');
  console.log('   GET   /api/user');
  console.log('   GET   /api/documents');
  console.log('   POST  /api/documents');
  console.log('   DEL   /api/documents/:id\n');
});
