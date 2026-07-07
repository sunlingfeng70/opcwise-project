const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3001;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'opcwise2024';
const tokens = new Set();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function validateContact(value) {
  if (value.length > 100) return '联系方式不能超过100个字符';
  const digits = value.replace(/[^0-9]/g, '');
  if (/^\d+$/.test(value.replace(/[\s\-+()]/g, '')) && digits.length > 15) return '电话号码不能超过15位';
  if (/^\d+$/.test(value.replace(/[\s\-+()]/g, '')) && digits.length < 7 && digits.length > 0) return '电话号码不能少于7位';
  if (value.includes('@')) {
    if (value.length > 254) return '邮箱地址不能超过254个字符';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '邮箱格式不正确';
  }
  if (/^\s*1\d{10}\s*$/.test(value)) return;
  if (/^1\d{9,14}$/.test(value.replace(/\s/g, '')) && value.replace(/\s/g, '').length !== 11) return '国内手机号应为11位';
  return null;
}

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'application/zip'
]);

const DEV_ORIGIN_PATTERNS = [/^http:\/\/localhost(:\d+)?$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/];

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (DEV_ORIGIN_PATTERNS.some(p => p.test(origin))) return cb(null, true);
    const envOrigins = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean);
    if (envOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  }
}));

const storage = multer.diskStorage({
  destination: path.join(__dirname, 'uploads'),
  filename: (req, file, cb) => {
    const ts = Date.now();
    cb(null, `${ts}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.has(file.mimetype)) cb(null, true);
    else cb(new Error(`不允许的文件类型: ${file.originalname}`));
  }
});

app.post('/api/login', express.json(), (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = Math.random().toString(36).slice(2);
    tokens.add(token);
    res.json({ success: true, token });
  } else {
    res.status(401).json({ success: false, error: '用户名或密码错误' });
  }
});

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (tokens.has(token)) return next();
  res.status(401).json({ success: false, error: '未授权' });
}

app.post('/api/apply', upload.array('files', 5), (req, res) => {
  try {
    const { type, name, company, contact, message } = req.body;
    if (!type || !name || !contact) {
      return res.status(400).json({ success: false, error: '请填写所有必填字段' });
    }
    const contactErr = validateContact(contact);
    if (contactErr) {
      return res.status(400).json({ success: false, error: contactErr });
    }
    const files = (req.files || []).map(f => f.filename);
    const stmt = db.prepare(
      'INSERT INTO applications (type, name, company, contact, message, files, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    const result = stmt.run(type, name, company || '', contact, message || '', JSON.stringify(files), new Date().toISOString());
    res.status(201).json({ success: true, id: result.lastInsertRowid, message: '申请已提交，平台运营团队将根据需求类型跟进。' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: '提交失败，请稍后重试' });
  }
});

app.get('/api/applications', requireAuth, (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM applications ORDER BY id DESC').all();
    const data = rows.map(r => ({ ...r, files: JSON.parse(r.files) }));
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: '获取失败' });
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: err.message || '提交失败，请稍后重试' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API running on http://0.0.0.0:${PORT}`);
});
