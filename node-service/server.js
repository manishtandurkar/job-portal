'use strict';

const express = require('express');
const cors    = require('cors');
const fs      = require('fs');
const path    = require('path');
const { parse } = require('./parser');

const app  = express();
const PORT = 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────────────────

/** Health check */
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'resume-parser', port: PORT });
});

/**
 * POST /parse
 * Body: { text: "<resume content>" }
 * Returns parsed fields with confidence indicators.
 */
app.post('/parse', (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Missing or empty field: text' });
  }

  try {
    const result = parse(text);
    if (result.error) {
      return res.status(422).json({ error: result.error });
    }
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ error: 'Internal parsing error', message: err.message });
  }
});

/**
 * GET /resume/:filename
 * Reads a previously uploaded .txt resume from the uploads/ directory
 * asynchronously and returns the parsed result.
 */
app.get('/resume/:filename', (req, res) => {
  // Sanitise filename — no path traversal
  const filename = path.basename(req.params.filename);
  if (!filename.endsWith('.txt')) {
    return res.status(400).json({ error: 'Only .txt files are supported' });
  }

  const filePath = path.join(__dirname, '..', 'uploads', filename);

  // Use fs.access (async) to check readability before reading
  fs.access(filePath, fs.constants.R_OK, (accessErr) => {
    if (accessErr) {
      return res.status(404).json({ error: 'File not found or not readable' });
    }

    fs.readFile(filePath, 'utf8', (readErr, data) => {
      if (readErr) {
        return res.status(500).json({ error: 'Could not read file' });
      }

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
  console.log('  GET  /resume/:filename Read & parse an uploaded file\n');
});
