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
- **HTML5** — semantic page structure
- **CSS3** — layout, responsiveness, transitions
- **JavaScript (Vanilla)** — DOM manipulation, event handling, regex-based resume parsing
- **AngularJS (1.x)** — SPA framework for job listing views, two-way data binding, form validation, routing between views

### Backend
- **PHP** — server-side logic, authentication, session and cookie management, XML handling
- **Node.js** — resume parsing service, event-driven processing, module system

### Communication
- **AJAX (XMLHttpRequest / Fetch)** — asynchronous data exchange between frontend and backend without page reloads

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
- Can paste or upload resume text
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
- Parsing should be triggered on input change, not on form submit
- Extracted fields should auto-populate the application form in real time
- Show a confidence indicator (matched / not matched) for each parsed field

### DOM Manipulation
- The resume upload section should allow drag-and-drop of a `.txt` file or direct paste
- Parsed fields should animate into the form fields visually (not just appear instantly)
- Job cards on the listing page must be dynamically generated from data — no hardcoded HTML cards
- Filters (by location, job type, salary range) must update the visible listings without a page reload
- Implement a character counter on the resume paste textarea
- Show / hide sections conditionally based on user role (seeker vs recruiter)

### AngularJS SPA
- Use `ngRoute` or `ui-router` for client-side routing between views:
  - `/` — home / job search
  - `/jobs` — full job listing
  - `/jobs/:id` — job detail page
  - `/apply/:id` — application page with resume parser
  - `/recruiter/dashboard` — post and manage listings
  - `/login` — authentication page
- Use controllers to manage data for each view
- Use services or factories for shared logic (job data fetching, auth state)
- Use AngularJS form validation directives for all forms (`ng-required`, `ng-pattern`, etc.)
- Use `ng-repeat` for rendering job cards from a data array
- Use `ng-model` for two-way binding between parsed resume fields and form inputs
- Avoid putting business logic directly in controllers — delegate to services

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
  - Returning listings as JSON for AJAX consumption
- Use `SimpleXML` or `DOMDocument` for XML operations
- Validate and sanitize all incoming POST data before processing

### XML and XSLT
- Job listings XML file must follow a consistent schema:
  - Each job has: id, title, company, location, type, salary, description, posted date
- Provide an XSLT stylesheet that transforms the raw XML into a readable HTML page
- The XSLT view serves as a standalone "browse jobs" page that works without JavaScript
- This demonstrates the XML + XSLT pipeline independently from the AngularJS view

### Node.js
- Node.js handles the resume parsing on the server side as a fallback or enhanced service
- Use the built-in `http` module or Express.js (lightweight) to expose a local API endpoint
- The endpoint accepts raw resume text and returns a JSON object of parsed fields
- Use Node.js `fs` module for reading and writing uploaded resume files to disk
- Demonstrate understanding of the Node.js event loop by using asynchronous callbacks or promises — avoid synchronous file operations
- Use npm for dependency management; keep a `package.json` with all dependencies listed

### AJAX
- All job search queries must go through AJAX — no full page reloads on search
- Application form submission must use AJAX — show success or error message inline
- Resume parsing can optionally call the Node.js parsing endpoint via AJAX for server-side validation
- Recruiter dashboard must use AJAX to post and delete listings without reloading the page
- Always handle AJAX errors gracefully — show a user-friendly message if the request fails
- Use loading spinners or skeleton placeholders while waiting for responses

---

## Folder Structure to Follow

```
job-portal/
│
├── index.html                  # AngularJS SPA entry point
├── AGENTS.md                   # This file
│
├── app/                        # AngularJS application
│   ├── app.js                  # Module definition and routing config
│   ├── controllers/            # One controller per view
│   ├── services/               # Shared services (auth, jobs, parser)
│   ├── views/                  # HTML partials for each route
│   └── directives/             # Custom AngularJS directives if needed
│
├── assets/
│   ├── css/                    # Stylesheets
│   └── js/                     # Vanilla JS utilities (regex parser, DOM helpers)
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

- Keep each file focused on a single responsibility — no mixing of PHP logic and HTML presentation in the same file
- Never expose the `uploads/` or `data/` directories publicly without access checks
- AngularJS views must never make direct PHP calls — always go through AJAX service layer
- Regex patterns must be documented with a comment explaining what each pattern matches
- All forms must have both client-side (AngularJS) and server-side (PHP) validation — never rely on just one
- Sessions must be started at the top of every PHP file that uses them
- Node.js server must run on a different port than PHP (e.g. PHP on 80/8080, Node on 3000)
- XML file must be kept well-formed at all times — validate after every write operation
- AJAX calls must include proper error handling — never silently fail

---

## Pages / Views to Build

| Page | Role | Key Feature |
|---|---|---|
| Home / Search | Both | AJAX-powered live job search |
| Job Listings | Both | AngularJS `ng-repeat` job cards with filters |
| Job Detail | Both | Single job view, apply button |
| Apply | Seeker | Resume paste + regex parser + auto-fill form |
| Login | Recruiter | PHP session auth, remember-me cookie |
| Recruiter Dashboard | Recruiter | Post, edit, delete jobs via AJAX |
| XML Feed View | Both | Raw XML rendered via XSLT (no JS required) |

---

## Key Features Summary

- Regex-based resume parser running in the browser
- AngularJS single-page app with client-side routing
- PHP session authentication for recruiters
- XML job data store with XSLT rendering
- Node.js service for server-side resume processing
- Full AJAX communication layer — no unnecessary page reloads

---

## SDG Alignment

This project addresses **SDG 8 — Decent Work and Economic Growth** by building a platform
that connects job seekers to employment opportunities and reduces the friction of applying,
particularly for users who are not familiar with formal application processes.

---

## Notes for Development Agent

- Start with the data layer: define the XML schema and set up the PHP XML handler first
- Build and test the regex parser in isolation before integrating it into the form
- Get the AngularJS routing working with static/mock data before wiring up live AJAX calls
- The Node.js service is independent — build and test it separately, then connect via AJAX
- The XSLT view can be built last as it is a standalone demonstration page
