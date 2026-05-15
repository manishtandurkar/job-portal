# AGENTS.md — Job Portal with Resume Parser

This file defines the concepts, tools, structure, and development guidelines to follow
while building the Job Portal with Resume Parser web application.

---

## Project Overview

A full-stack web application where job seekers can search for jobs and apply using an
auto-parsed resume, and recruiters can post and manage job listings. The resume parser
reads plain text input and automatically extracts structured fields using pattern matching.

---

## Tech Stack

### Frontend
- **React 18** — hooks, context API, React Router v6 for client-side routing
- **Vite** — build tool and dev server with API proxy configuration

### Backend
- **PHP** — server-side logic, authentication, session and cookie management, XML handling
- **Node.js** — resume parsing service, event-driven processing, module system

### Communication
- **Fetch API** — asynchronous data exchange between frontend and backend without page reloads

### Data
- **XML** — structured storage format for job listings
- **XSLT** — stylesheet transformations to render XML job data as HTML in the browser
- **PHP Sessions** — server-side user state (logged-in recruiter, active applicant)
- **PHP Cookies** — persistent preferences like "remember me" on login
- **Flat files / server filesystem** — uploaded resume file storage

---

## Application Roles

### Job Seeker
- Can search and browse job listings
- Can paste or upload resume text (PDF or .txt)
- Resume gets auto-parsed into structured fields
- Can review and submit application

### Recruiter
- Logs in with session-based authentication
- Can post, edit, and delete job listings
- Can view incoming applications for each listing

---

## Core Concepts to Follow

### JavaScript and Regex (Resume Parser)
- Resume parsing must be done entirely on the client side using JavaScript
- Use regular expressions to extract the following fields from raw resume text:
  - Email address
  - Phone number (support multiple formats)
  - Full name (heuristic: first non-empty line or line before email)
  - Skills (match against a predefined keyword list)
  - Years of experience (numeric patterns near the word "experience")
- Regex patterns must be compiled and reusable, not written inline every time
- Parsing should be triggered on input change (debounced), not on form submit
- Extracted fields should auto-populate the application form in real time with animation
- Show a confidence indicator (high / medium / low) for each parsed field

### React Frontend
- Use React hooks (`useState`, `useEffect`, `useCallback`, `useRef`) for all state and side effects
- Use React Context (`AuthContext`) for global auth state — no prop drilling for user data
- Use React Router v6 (`BrowserRouter`, `Routes`, `Route`, `useNavigate`, `useParams`) for routing:
  - `/` — home / job search
  - `/jobs` — full job listing with filters
  - `/jobs/:id` — job detail page
  - `/apply/:id` — application page with resume parser
  - `/recruiter/dashboard` — post and manage listings (protected route)
  - `/login` — authentication page
- Keep components focused: pages in `pages/`, reusable UI in `components/`, data fetching in `services/`
- Use service modules (`authService`, `jobService`, `parserService`) for all API calls — never fetch directly inside components
- Utility functions (`salary.js`, `badges.js`, `parser.js`) live in `utils/`
- Form validation is done in component state — no external form library needed
- Avoid putting business logic directly in page components — delegate to services and utils

### DOM Interaction
- The resume upload section must allow drag-and-drop of a PDF or `.txt` file or direct paste
- Parsed fields should animate into the form fields visually (CSS keyframe animation on population)
- Job cards on the listing page must be generated from data — no hardcoded HTML cards
- Filters (by location, job type, salary range) must update the visible listings without a page reload
- Implement a character counter on the resume paste textarea
- Show/hide sections conditionally based on auth state (seeker vs recruiter)

### PHP Backend
- All server-side routes must be separate PHP files or handled through a simple front controller
- Recruiter login must use PHP sessions (`$_SESSION`) — no token-based auth needed
- "Remember Me" feature must use a cookie with a reasonable expiry (e.g. 7 days)
- Password must be hashed using `password_hash()` — never store plain text
- Job listings must be read from and written to an XML file
- The PHP XML handler must support:
  - Reading all listings
  - Adding a new listing
  - Deleting a listing by ID
  - Returning listings as JSON for fetch consumption
- Use `SimpleXML` or `DOMDocument` for XML operations
- Validate and sanitize all incoming POST data before processing

### XML and XSLT
- Job listings XML file must follow a consistent schema:
  - Each job has: id, title, company, location, type, salary, description, posted date
- Provide an XSLT stylesheet that transforms the raw XML into a readable HTML page
- The XSLT view serves as a standalone "browse jobs" page that works without JavaScript
- This demonstrates the XML + XSLT pipeline independently from the React view

### Node.js
- Node.js handles the resume parsing on the server side as a fallback or enhanced service
- Use the built-in `http` module or Express.js (lightweight) to expose a local API endpoint
- The endpoint accepts raw resume text and returns a JSON object of parsed fields
- Use Node.js `fs` module for reading and writing uploaded resume files to disk
- Demonstrate understanding of the Node.js event loop by using asynchronous callbacks or promises — avoid synchronous file operations
- Use npm for dependency management; keep a `package.json` with all dependencies listed

### API Communication
- All job search queries must go through fetch calls — no full page reloads on search
- Application form submission must use fetch — show success or error message inline
- Resume parsing optionally calls the Node.js parsing endpoint via fetch for server-side validation
- Recruiter dashboard must use fetch to post and delete listings without reloading the page
- Always handle fetch errors gracefully — show a user-friendly message if the request fails
- Use loading spinners while waiting for responses
- Vite dev server proxies `/php/*` to `http://localhost:8080` and `/parse` to `http://localhost:3000`

---

## Folder Structure to Follow

```
job-portal/
│
├── index.html                  # Legacy AngularJS SPA entry point (preserved)
├── AGENTS.md                   # This file
│
├── client/                     # React + Vite frontend (new)
│   ├── index.html              # Vite entry HTML
│   ├── vite.config.js          # Vite config with API proxy
│   ├── package.json
│   └── src/
│       ├── main.jsx            # React entry point
│       ├── App.jsx             # Root component with routes
│       ├── index.css           # All styles (migrated from assets/css/style.css)
│       ├── context/
│       │   └── AuthContext.jsx # Auth state provider
│       ├── services/
│       │   ├── authService.js  # Login / logout / session check
│       │   ├── jobService.js   # CRUD calls to PHP API
│       │   └── parserService.js# Resume parse (Node.js → local fallback)
│       ├── utils/
│       │   ├── parser.js       # Client-side regex resume parser (ES module)
│       │   ├── salary.js       # Salary formatting helper
│       │   └── badges.js       # Job type badge class helper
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
│
├── assets/
│   ├── css/                    # Legacy stylesheets
│   └── js/                     # Legacy Vanilla JS utilities
│
├── php/
│   ├── auth.php                # Login, logout, session handling
│   ├── jobs.php                # CRUD operations for job listings
│   ├── apply.php               # Application submission handler
│   └── xml-handler.php         # XML read/write logic
│
├── node-service/
│   ├── server.js               # Node.js HTTP server
│   ├── parser.js               # Resume parsing logic (server-side)
│   └── package.json
│
├── data/
│   ├── jobs.xml                # Job listings data file
│   └── jobs.xsl                # XSLT stylesheet for XML rendering
│
└── uploads/                    # Uploaded resume files (gitignored)
```

---

## Development Rules

- Keep each file focused on a single responsibility — no mixing of data fetching and UI rendering in the same component
- Never expose the `uploads/` or `data/` directories publicly without access checks
- React pages must never call fetch directly — always go through a service module
- Regex patterns must be documented with a comment explaining what each pattern matches
- All forms must have client-side validation; server-side (PHP) validation is the final guard
- Sessions must be started at the top of every PHP file that uses them
- Node.js server must run on a different port than PHP (PHP on 8080, Node on 3000)
- React dev server runs on port 5173 and proxies API calls to PHP (8080) and Node (3000)
- XML file must be kept well-formed at all times — validate after every write operation
- API calls must include proper error handling — never silently fail

---

## Pages / Views to Build

| Page | Role | Key Feature |
|---|---|---|
| Home / Search | Both | Live job search with featured listings |
| Job Listings | Both | React job cards with filter sidebar |
| Job Detail | Both | Single job view, apply button |
| Apply | Seeker | Resume paste/upload + regex parser + auto-fill form |
| Login | Recruiter | PHP session auth, remember-me cookie |
| Recruiter Dashboard | Recruiter | Post, edit, delete jobs; view applications |
| XML Feed View | Both | Raw XML rendered via XSLT (no JS required) |

---

## Key Features Summary

- Regex-based resume parser running in the browser (ES module)
- React 18 single-page app with React Router v6 (clean URLs, no hash routing)
- PHP session authentication for recruiters
- XML job data store with XSLT rendering
- Node.js service for server-side resume processing (with local fallback)
- Full fetch-based communication layer — no unnecessary page reloads
- PDF resume upload support via Node.js parser service

---

## SDG Alignment

This project addresses **SDG 8 — Decent Work and Economic Growth** by building a platform
that connects job seekers to employment opportunities and reduces the friction of applying,
particularly for users who are not familiar with formal application processes.

---

## Notes for Development Agent

- Start with the data layer: define the XML schema and set up the PHP XML handler first
- Build and test the regex parser in isolation before integrating it into the form
- Get the React routing working with static/mock data before wiring up live fetch calls
- The Node.js service is independent — build and test it separately, then connect via fetch
- The XSLT view can be built last as it is a standalone demonstration page
- Run `cd client && npm install && npm run dev` to start the React dev server on port 5173
