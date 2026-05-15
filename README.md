# Job Portal with Resume Parser

A full-stack web application connecting job seekers with recruiters. Job seekers can search listings and apply using an AI-powered resume parser that auto-fills the application form. Recruiters can post, edit, and manage listings from a protected dashboard.

**SDG 8 — Decent Work and Economic Growth**

---

## Features

### Job Seekers
- Browse and search job listings with live filters (keyword, location, type, salary)
- Paste resume text or drag-and-drop a `.txt` file
- Auto-parsed resume fields: name, email, phone, skills, years of experience
- Confidence indicators (high / medium / low) show what was detected
- Animated field population — watch the form fill itself
- Submit application via AJAX — no page reload

### Recruiters
- Secure login with PHP session authentication
- "Remember Me" — 7-day persistent cookie
- Post, edit, and delete job listings via AJAX dashboard
- View submitted applications per listing

### Technical
- **XML/XSLT view** — `data/jobs.xml` renders as a styled HTML page in Firefox/Safari with zero JavaScript
- **Dual-mode resume parser** — runs in the browser; optionally calls Node.js service for server-side validation
- **AngularJS SPA** — client-side routing, no full page reloads

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend framework | AngularJS 1.8 (ngRoute, controllers, services, directives) |
| Styling | CSS3 (custom, responsive, no framework) |
| Client parser | Vanilla JavaScript + Regex |
| Backend | PHP 7.4+ (sessions, cookies, SimpleXML, DOMDocument) |
| Parser service | Node.js + Express |
| Data store | XML flat files |
| Data rendering | XSLT stylesheet |
| Communication | AJAX (AngularJS `$http`) |

---

## Project Structure

```
job-portal/
├── index.html                  # AngularJS SPA entry point
├── HOW_TO_RUN.md               # Detailed setup & run instructions
├── README.md                   # This file
├── AGENTS.md                   # Project specification
│
├── app/                        # AngularJS application
│   ├── app.js                  # Module definition + route config
│   ├── controllers/
│   │   ├── HomeController.js
│   │   ├── JobsController.js
│   │   ├── JobDetailController.js
│   │   ├── ApplyController.js
│   │   ├── LoginController.js
│   │   └── RecruiterController.js
│   ├── services/
│   │   ├── AuthService.js      # Login / logout / session check
│   │   ├── JobService.js       # CRUD calls to PHP API
│   │   └── ParserService.js    # Resume parse (Node.js → local fallback)
│   ├── directives/
│   │   └── confidenceIndicator.js
│   └── views/                  # HTML partials (one per route)
│       ├── home.html
│       ├── jobs.html
│       ├── job-detail.html
│       ├── apply.html
│       ├── login.html
│       └── recruiter-dashboard.html
│
├── assets/
│   ├── css/style.css           # All styles — responsive, dark nav, cards
│   └── js/parser.js            # Client-side regex resume parser
│
├── php/
│   ├── config.php              # Shared path constants
│   ├── xml-handler.php         # XmlHandler class — XML CRUD via DOMDocument
│   ├── auth.php                # Login / logout / session endpoints
│   ├── jobs.php                # Jobs REST API (GET / POST / PUT / DELETE)
│   ├── apply.php               # Application submission + recruiter view
│   └── setup.php               # One-time setup script
│
├── node-service/
│   ├── server.js               # Express HTTP server (port 3000)
│   ├── parser.js               # Server-side regex parser
│   └── package.json
│
├── data/
│   ├── jobs.xml                # Job listings (read/written by PHP)
│   └── jobs.xsl                # XSLT stylesheet for XML → HTML rendering
│
└── uploads/                    # Uploaded resume .txt files (git-ignored)
```

---

## Quick Start

### 1. Prerequisites

- PHP 7.4+ with `simplexml`, `dom`, `json`, `session` extensions
- Node.js 16+ and npm

### 2. Setup (run once)

```bash
php php/setup.php
```

Creates the recruiter account and validates data files.

### 3. Start PHP server

```bash
php -S localhost:8080
```

### 4. Start Node.js parser service *(optional)*

```bash
cd node-service
npm install
npm start
```

Runs on port 3000. The app works without it — falls back to the in-browser parser.

### 5. Open in browser

```
http://localhost:8080
```

---

## Default Credentials

| Field | Value |
|-------|-------|
| Username | `recruiter` |
| Password | `recruiter123` |

> Change these before any public deployment.

---

## Pages

| URL | Description |
|-----|-------------|
| `/#/` | Home with featured jobs and search |
| `/#/jobs` | All listings with filters |
| `/#/jobs/:id` | Single job detail |
| `/#/apply/:id` | Apply with resume parser |
| `/#/login` | Recruiter login |
| `/#/recruiter/dashboard` | Post, edit, delete jobs; view applications |
| `/data/jobs.xml` | Raw XML (opens as XSLT-styled HTML in Firefox/Safari) |

---

## Resume Parser

Runs entirely client-side with no external dependencies.

| Field | Method | Example |
|-------|--------|---------|
| Email | Regex | `john@example.com` → high confidence |
| Phone | Regex | `(555) 123-4567` → high confidence |
| Name | Heuristic | First 2–5 capitalized words near top |
| Skills | Keyword list (60+) | JavaScript, Python, Docker, AWS… |
| Experience | Regex | "5 years of experience" → `5` |

Each detected field gets a **confidence badge** so applicants know what was auto-filled vs. what needs manual entry.

### Supported skill keywords (sample)

`javascript` · `typescript` · `python` · `java` · `php` · `react` · `angular` · `vue` · `node` · `express` · `django` · `laravel` · `sql` · `mongodb` · `redis` · `docker` · `kubernetes` · `aws` · `azure` · `git` · `figma` · `agile` · `scrum` · and 40 more.

---

## PHP API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `php/jobs.php` | No | List jobs (`search`, `location`, `type`, `min_salary`, `max_salary`) |
| GET | `php/jobs.php?id=N` | No | Single job |
| POST | `php/jobs.php` | Yes | Create job (JSON body) |
| PUT | `php/jobs.php?id=N` | Yes | Update job (JSON body) |
| DELETE | `php/jobs.php?id=N` | Yes | Delete job |
| GET | `php/auth.php?action=check` | No | Session state |
| POST | `php/auth.php?action=login` | No | Login (form-encoded) |
| POST | `php/auth.php?action=logout` | No | Logout |
| POST | `php/apply.php` | No | Submit application |
| GET | `php/apply.php?job_id=N` | Yes | Applications for a job |

---

## Node.js API Reference

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/parse` | Parse resume — body: `{ "text": "..." }` |
| GET | `/resume/:filename` | Read & parse an uploaded file |

---

## Screenshots

> Run the app at `http://localhost:8080` to see it in action.

- **Home** — hero search bar + featured job cards
- **Jobs** — filter sidebar + responsive card grid
- **Apply** — drag-and-drop resume zone + confidence indicators + animated form fill
- **Dashboard** — tabbed recruiter panel (listings / post / edit / applications)
- **XML Feed** — open `data/jobs.xml` in Firefox to see the XSLT-rendered view

---

## Troubleshooting

**"Setup not complete" on login** → run `php php/setup.php`

**Jobs not loading** → confirm `php -S localhost:8080` is running; check browser console

**XSLT view blank in Chrome** → Chrome blocks local XSL transforms; use Firefox or Safari, or serve via HTTP

**Port 8080 in use** → `php -S localhost:9090`

**Permission errors on data/ or uploads/** → `chmod 755 data/ uploads/`

---

## License

MIT
