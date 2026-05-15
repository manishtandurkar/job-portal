# How to Run the Job Portal

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| PHP | 7.4+ | Backend API, session auth, XML handling |
| Node.js | 16+ | Resume parsing service |
| npm | 8+ | Node.js dependency management |
| Web browser | Any modern | Frontend SPA |

PHP extensions required (enabled by default in most installations):
- `simplexml`
- `dom`
- `json`
- `session`

---

## Quick Start (3 terminals)

### Terminal 1 — One-time Setup

Run this **once** to create the recruiter account and verify the data files:

```bash
cd /path/to/job-portal
php php/setup.php
```

Expected output:
```
[OK]  Exists:   .../data/
[OK]  Exists:   .../uploads/
[OK]  Found:    .../data/jobs.xml
[OK]  Valid XML — 5 job listing(s) found
[OK]  Credentials written to: .../data/credentials.json

Setup complete — no errors.

  Username : recruiter
  Password : recruiter123
```

### Terminal 2 — PHP Server

```bash
cd /path/to/job-portal
php -S localhost:8080
```

> **Production note:** Use Apache or Nginx with PHP-FPM. The built-in server is for development only.

### Terminal 3 — Node.js Parser Service

```bash
cd /path/to/job-portal/node-service
npm install
npm start
```

The service starts on **http://localhost:3000**. The main app works without it
(falls back to the client-side parser), but having it running enables server-side
validation with richer output.

---

## Open the Application

```
http://localhost:8080
```

---

## Pages & Routes

| URL | Who | Description |
|-----|-----|-------------|
| `http://localhost:8080` | Everyone | Home / job search |
| `http://localhost:8080/#!/jobs` | Everyone | Full job listing with filters |
| `http://localhost:8080/#!/jobs/1` | Everyone | Single job detail |
| `http://localhost:8080/#!/apply/1` | Job seekers | Apply with resume parser |
| `http://localhost:8080/#!/login` | Recruiters | Login page |
| `http://localhost:8080/#!/recruiter/dashboard` | Recruiters | Post, edit, delete jobs; view applications |
| `http://localhost:8080/data/jobs.xml` | Everyone | Raw XML data |
| `http://localhost:8080/data/jobs.xsl` | — | XSLT stylesheet |

> Open `data/jobs.xml` directly in **Firefox** or **Safari** to see the XML
> rendered via XSLT into a styled HTML page — no JavaScript required.

---

## Default Recruiter Credentials

| Field | Value |
|-------|-------|
| Username | `recruiter` |
| Password | `recruiter123` |

> **Change these credentials in any production deployment.**
> The password is stored as a bcrypt hash in `data/credentials.json`.

---

## Project Structure

```
job-portal/
├── index.html              AngularJS SPA entry point
├── HOW_TO_RUN.md           This file
├── AGENTS.md               Project specification
├── .gitignore
│
├── app/                    AngularJS application (loaded by index.html)
│   ├── app.js              Module definition + route config
│   ├── controllers/        One controller per view
│   │   ├── HomeController.js
│   │   ├── JobsController.js
│   │   ├── JobDetailController.js
│   │   ├── ApplyController.js
│   │   ├── LoginController.js
│   │   └── RecruiterController.js
│   ├── services/           Shared AngularJS services
│   │   ├── AuthService.js  Login / logout / session check
│   │   ├── JobService.js   CRUD calls to PHP API
│   │   └── ParserService.js  Resume parse (Node.js → local fallback)
│   ├── directives/
│   │   └── confidenceIndicator.js  Parser confidence UI widget
│   └── views/              HTML partials (one per route)
│       ├── home.html
│       ├── jobs.html
│       ├── job-detail.html
│       ├── apply.html
│       ├── login.html
│       └── recruiter-dashboard.html
│
├── assets/
│   ├── css/style.css       All styles (responsive, dark nav, cards, etc.)
│   └── js/parser.js        Client-side regex resume parser (vanilla JS)
│
├── php/                    PHP backend (served by PHP built-in server)
│   ├── config.php          Shared constants (paths, session name)
│   ├── xml-handler.php     XmlHandler class — CRUD on XML files
│   ├── auth.php            Login / logout / session check endpoints
│   ├── jobs.php            Job listings REST API (GET/POST/PUT/DELETE)
│   ├── apply.php           Application submission + recruiter view
│   └── setup.php           One-time setup script
│
├── node-service/           Standalone Node.js resume parsing service
│   ├── server.js           Express HTTP server (port 3000)
│   ├── parser.js           Server-side regex parser (mirrors assets/js/parser.js)
│   └── package.json
│
├── data/                   Flat-file data store
│   ├── jobs.xml            Job listings (XML — read/written by PHP)
│   ├── jobs.xsl            XSLT stylesheet (renders jobs.xml as HTML)
│   ├── credentials.json    Recruiter password hash (git-ignored, created by setup.php)
│   └── applications.xml    Submitted applications (git-ignored, created at runtime)
│
└── uploads/                Uploaded resume .txt files (git-ignored)
    └── .gitkeep
```

---

## PHP API Reference

All endpoints return JSON. Auth-required endpoints need an active PHP session.

| Method | Endpoint | Auth? | Description |
|--------|----------|-------|-------------|
| GET | `php/jobs.php` | No | List all jobs (supports `search`, `location`, `type`, `min_salary`, `max_salary` query params) |
| GET | `php/jobs.php?id=N` | No | Get single job by ID |
| POST | `php/jobs.php` | Yes | Create new job (JSON body) |
| PUT | `php/jobs.php?id=N` | Yes | Update job (JSON body) |
| DELETE | `php/jobs.php?id=N` | Yes | Delete job |
| GET | `php/auth.php?action=check` | No | Check session state |
| POST | `php/auth.php?action=login` | No | Log in (form-encoded: username, password, remember) |
| POST | `php/auth.php?action=logout` | No | Log out |
| POST | `php/apply.php` | No | Submit application (JSON body) |
| GET | `php/apply.php?job_id=N` | Yes | Get applications for a job |

---

## Node.js API Reference

Runs on **http://localhost:3000**.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/parse` | Parse resume text. Body: `{ "text": "..." }` |
| GET | `/resume/:filename` | Read & parse an uploaded .txt file |

---

## Resume Parser Features

The resume parser runs **in the browser** (no server needed) and optionally
calls the Node.js service for a second opinion:

- **Email** — standard regex, confidence: high
- **Phone** — supports US formats: `(xxx) xxx-xxxx`, `xxx-xxx-xxxx`, `+1-xxx-xxx-xxxx`
- **Name** — heuristic: first capitalized 2–5 word line near the top
- **Skills** — matched against a 60+ keyword list (JavaScript, Python, Docker, etc.)
- **Experience** — patterns like "5 years of experience" or "experience: 3 years"

Each field has a **confidence indicator** (high / medium / low / none) shown next
to the form field so applicants know what was auto-detected.

---

## Troubleshooting

**"Setup not complete" error on login**
→ Run `php php/setup.php` from the project root.

**Jobs not loading ("Failed to load")**
→ Make sure `php -S localhost:8080` is running. Open browser console for details.

**Resume parser not working**
→ The client-side parser in `assets/js/parser.js` always runs locally.
  The Node.js service is optional. Check the browser console for errors.

**XSLT view not rendering in Chrome**
→ Chrome blocks local XSLT transformations. Use Firefox or Safari, or serve via HTTP.

**Permission denied on data/ or uploads/**
→ `chmod 755 data/ uploads/` on Unix systems.

**PHP port 8080 already in use**
→ Use a different port: `php -S localhost:9090`
