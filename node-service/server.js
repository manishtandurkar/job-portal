'use strict';

const express  = require('express');
const cors     = require('cors');
const fs       = require('fs');
const path     = require('path');
const multer   = require('multer');
const pdfParse = require('pdf-parse');
const { parse } = require('./parser');

const app  = express();
const PORT = 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Multer: store PDF in memory, 10 MB limit, PDF only
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    cb(new Error('Only PDF files are accepted'));
  },
});

// ── Routes ────────────────────────────────────────────────────────────────────

/** Health check */
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'resume-parser', port: PORT });
});

/**
 * POST /parse
 * Body: { text: "..." }
 */
app.post('/parse', (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Missing or empty field: text' });
  }
  try {
    const result = parse(text);
    if (result.error) return res.status(422).json({ error: result.error });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ error: 'Internal parsing error', message: err.message });
  }
});

/**
 * POST /parse-pdf
 * Multipart form-data: field "file" = PDF binary
 * Extracts text via pdf-parse, then runs the resume parser.
 */
app.post('/parse-pdf', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No PDF file uploaded' });
  }
  try {
    const pdfData = await pdfParse(req.file.buffer);
    const text    = pdfData.text || '';

    if (text.trim().length < 10) {
      return res.status(422).json({ error: 'PDF appears to be empty or image-only (no extractable text)' });
    }

    const result = parse(text);
    res.json({ success: true, data: result, text, pages: pdfData.numpages });
  } catch (err) {
    res.status(500).json({ error: 'PDF parsing failed', message: err.message });
  }
});

// Multer error handler (file type / size rejections)
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError || err.message === 'Only PDF files are accepted') {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'Server error', message: err.message });
});

/**
 * GET /resume/:filename
 * Read & parse a previously uploaded .txt file.
 */
app.get('/resume/:filename', (req, res) => {
  const filename = path.basename(req.params.filename);
  if (!filename.endsWith('.txt')) {
    return res.status(400).json({ error: 'Only .txt files are supported' });
  }
  const filePath = path.join(__dirname, '..', 'uploads', filename);
  fs.access(filePath, fs.constants.R_OK, (accessErr) => {
    if (accessErr) return res.status(404).json({ error: 'File not found' });
    fs.readFile(filePath, 'utf8', (readErr, data) => {
      if (readErr) return res.status(500).json({ error: 'Could not read file' });
      try {
        const result = parse(data);
        res.json({ success: true, filename, data: result });
      } catch (parseErr) {
        res.status(500).json({ error: 'Parsing failed', message: parseErr.message });
      }
    });
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\nResume Parser Service — http://localhost:${PORT}`);
  console.log('  GET  /health           Health check');
  console.log('  POST /parse            Parse resume text (JSON body: { text })');
  console.log('  POST /parse-pdf        Parse PDF upload (multipart: file)');
  console.log('  GET  /resume/:filename Read & parse an uploaded .txt file\n');
});
