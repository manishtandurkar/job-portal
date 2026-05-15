# Job Portal with Resume Parser

A full-stack web application connecting Indian job seekers with recruiters. Job seekers can search listings and apply using an AI-powered resume parser that auto-fills the application form. Recruiters can post, edit, and manage listings from a protected dashboard.

**India-focused** — all 40 listings feature Indian companies (TCS, Zomato, Flipkart, Razorpay, Infosys…), Indian cities, and salaries displayed in **₹ LPA** format.

**SDG 8 — Decent Work and Economic Growth**

---

## Features

### Job Seekers
- Browse and search job listings with live filters (keyword, location, type, salary)
- Paste resume text or drag-and-drop a PDF or `.txt` file
- Auto-parsed resume fields: name, email, phone, skills, years of experience
- Confidence indicators (high / medium / low) show what was detected
- Animated field population — watch the form fill itself
- Submit application via fetch — no page reload

### Recruiters
- Secure login with PHP session authentication
- "Remember Me" — 7-day persistent cookie
- Post, edit, and delete job listings via dashboard
- View submitted applications per listing

### Technical
- **XML/XSLT view** — `data/jobs.xml` renders as a styled HTML page in Firefox/Safari with zero JavaScript
- **Dual-mode resume parser** — runs in the browser; optionally calls Node.js service for server-side validation
- **React 18 SPA** — client-side routing with clean URLs (no hash), no full page reloads
- **PDF resume upload** — drag-and-drop or browse PDF files for automatic parsing

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend framework | React 18 (hooks, context, React Router v6) |
| Build tool | Vite (dev server with API proxy, port 5173) |
| Styling | CSS3 (custom, responsive, no framework) |
| Client parser | Vanilla JavaScript + Regex (ES module) |
| Backend | PHP 7.4+ (sessions, cookies, SimpleXML, DOMDocument) |
| Parser service | Node.js + Express |
| Data store | XML flat files |
| Data rendering | XSLT stylesheet |
| Communication | Fetch API |

---

## Project Structure

```
job-portal/
├── index.html                  # Legacy AngularJS entry point (preserved)
├── README.md                   # This file
├── AGENTS.md                   # Project specification
│
├── client/                     # React + Vite frontend
│   ├── index.html              # Vite entry HTML
│   ├── vite.config.js          # Vite config + API proxy
│   ├── package.json
│   └── src/
│       ├── main.jsx            # React entry point
│       ├── App.jsx             # Root component with routes
│       ├── index.css           # All styles
│       ├── context/
│       │   └── AuthContext.jsx # Auth state (useAuth hook)
│       ├── services/
│       │   ├── authService.js
│       │   ├── jobService.js
│       │   └── parserService.js
│       ├── utils/
│       │   ├── parser.js       # Regex resume parser (ES module)
│       │   ├── salary.js
│       │   └── badges.js
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── JobCard.jsx
│       │   ├── Spinner.jsx
│       │   ├── Toast.jsx
│       │   └── ConfidenceIndicator.jsx
│       └── pages/
│           ├── HomePage.jsx
│           ├── JobsPage.jsx
│           ├── JobDetailPage.jsx
│           ├── ApplyPage.jsx
│           ├── LoginPage.jsx
│           └── RecruiterDashboard.jsx
│
├── app/                        # Legacy AngularJS application (preserved)
├── assets/
│   ├── css/style.css           # Legacy styles
│   └── js/parser.js            # Legacy client-side parser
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

### 3. Start PHP server (API backend)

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

### 5. Start React frontend

```bash
cd client
npm install
npm run dev
```

Runs on port 5173. Vite proxies `/php/*` to PHP (8080) and `/parse` to Node (3000).

### 6. Open in browser

```
http://localhost:5173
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
| `/` | Home with featured jobs and search |
| `/jobs` | All listings with filters |
| `/jobs/:id` | Single job detail |
| `/apply/:id` | Apply with resume parser (PDF/txt upload + paste) |
| `/login` | Recruiter login |
| `/recruiter/dashboard` | Post, edit, delete jobs; view applications |
| `/data/jobs.xml` | Raw XML (opens as XSLT-styled HTML in Firefox/Safari) |

---

## Resume Parser

Runs entirely client-side with no external dependencies.

| Field | Method | Example |
|-------|--------|---------|
| Email | Regex | `john@example.com` → high confidence |
| Phone | Regex | `+91 98765 43210` → high confidence |
| Name | Heuristic | First 2–5 capitalized words near top |
| Skills | Keyword list (60+) | JavaScript, Python, Docker, AWS… |
| Experience | Regex | "5 years of experience" → `5` |

Each detected field gets a **confidence badge** so applicants know what was auto-filled vs. what needs manual entry.

### Supported input formats
- **PDF** — drag-and-drop or browse; parsed via Node.js service (requires Node.js running on port 3000)
- **.txt** — drag-and-drop or browse; parsed entirely in the browser
- **Paste** — paste text directly into the textarea; parsed in the browser with 500ms debounce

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
| POST | `/parse-pdf` | Parse PDF resume — multipart form with `file` field |
| GET | `/resume/:filename` | Read & parse an uploaded file |

---

## Screenshots

> Run the app at `http://localhost:5173` to see it in action.

- **Home** — hero search bar + featured job cards
- **Jobs** — filter sidebar + responsive card grid
- **Apply** — drag-and-drop resume zone (PDF/txt) + confidence indicators + animated form fill
- **Dashboard** — tabbed recruiter panel (listings / post / edit / applications)
- **XML Feed** — open `data/jobs.xml` in Firefox to see the XSLT-rendered view

---

## Troubleshooting

**"Setup not complete" on login** → run `php php/setup.php`

**Jobs not loading** → confirm `php -S localhost:8080` is running; check browser console

**XSLT view blank in Chrome** → Chrome blocks local XSL transforms; use Firefox or Safari, or serve via HTTP

**Port 8080 in use** → `php -S localhost:9090` and update `vite.config.js` proxy target

**PDF parsing fails** → ensure Node.js service is running on port 3000 (`cd node-service && npm start`)

**Permission errors on data/ or uploads/** → `chmod 755 data/ uploads/`

---

## License

MIT
