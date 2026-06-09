# Project Explanation: Web Frameworks Job Portal

## Overview

A full-stack job portal connecting Indian job seekers with recruiters. Features AI-powered resume parsing, XML-based data storage, and demonstrates multiple web framework generations side by side.

**SDG Alignment:** SDG 8 — Decent Work and Economic Growth

---

## Architecture at a Glance

```
Browser (React SPA)
    ↕  Fetch API (via Vite proxy)
PHP Backend (REST API) ←→ XML flat files (data/)
    ↕  HTTP
Node.js Service (resume parsing + PDF extraction)
```

Three separate servers, coordinated at dev time through Vite's proxy middleware.

---

## Web Framework Layers

### 1. Frontend — React 18 (SPA)

**File:** `client/src/`

React is a **component-based UI library**. Every piece of the UI is a JavaScript function that returns JSX (HTML-like syntax compiled to `React.createElement` calls).

#### Component Model

Components are the fundamental unit of React. Each component:
- Accepts **props** (input data, read-only)
- Manages **state** (private mutable data via `useState`)
- Renders JSX based on current state + props
- Re-renders automatically when state changes

```jsx
// client/src/components/JobCard.jsx — example component
function JobCard({ job, onApply }) {
  return (
    <div className="job-card">
      <h3>{job.title}</h3>
      <button onClick={() => onApply(job.id)}>Apply</button>
    </div>
  );
}
```

#### Hooks

React Hooks let function components use React features (state, lifecycle, context) that previously required class components.

| Hook | Usage in project |
|------|-----------------|
| `useState` | Local component state (form fields, loading flags, lists) |
| `useEffect` | Side effects — fetching jobs on mount, checking auth on load |
| `useContext` | Consuming global auth state without prop drilling |
| `useNavigate` | Programmatic navigation (redirect after login) |
| `useParams` | Extract `:id` from URL in `JobDetailPage`, `ApplyPage` |

#### Context API

The **Context API** is React's built-in solution for global state — data that many components need without passing props through every level.

**File:** `client/src/context/AuthContext.jsx`

```
AuthProvider (wraps entire app)
    ↓  provides { user, login, logout, isAuthenticated }
    ├── Navbar (shows login/logout button)
    ├── ProtectedRoute (redirects if not authenticated)
    └── RecruiterDashboard (consumes auth state)
```

Custom hook `useAuth()` is the consumer interface — any component calls `const { user } = useAuth()` instead of directly using `useContext`.

#### React Router v6

**File:** `client/src/App.jsx`

React Router implements **client-side routing** — URL changes without full page reloads. The browser history API (pushState) handles navigation; React Router maps URL patterns to components.

| Route | Component | Notes |
|-------|-----------|-------|
| `/` | `HomePage` | Public |
| `/jobs` | `JobsPage` | Public |
| `/jobs/:id` | `JobDetailPage` | Dynamic segment |
| `/apply/:id` | `ApplyPage` | Dynamic segment |
| `/login` | `LoginPage` | Public |
| `/recruiter/dashboard` | `RecruiterDashboard` | Protected (auth required) |

**ProtectedRoute pattern:** A wrapper component that checks `isAuthenticated`. If false, renders `<Navigate to="/login" />` instead of the child.

```jsx
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
}
```

#### Service Layer Pattern

**Files:** `client/src/services/`

API calls are isolated in service modules, not scattered in components. Components call service functions; they don't know the URL structure.

```
jobService.js     → GET/POST/PUT/DELETE /php/jobs.php
authService.js    → POST /php/auth.php
parserService.js  → POST /node-service:3000/parse
```

This is a separation-of-concerns pattern: views (components) stay separate from data-fetching logic (services).

#### Vite as Build Tool

**File:** `client/vite.config.js`

Vite is a **dev server + bundler** that uses native ES modules in the browser during development (no bundle step — instant HMR). For production it uses Rollup to bundle.

Key config: **proxy rules** that forward API calls to backend servers, allowing the React app to make same-origin requests in dev without CORS issues:

```js
proxy: {
  '/php':          { target: 'http://localhost:8080' },
  '/node-service': { target: 'http://localhost:3000' },
}
```

---

### 2. Backend — PHP REST API

**Files:** `php/`

PHP handles authentication, job CRUD, and application storage. Each file is an HTTP endpoint.

#### REST API Design

REST (Representational State Transfer) uses HTTP methods to express intent:

| HTTP Method | PHP file | Action |
|-------------|----------|--------|
| GET | `jobs.php` | Read jobs (list or single) |
| POST | `jobs.php` | Create job |
| PUT | `jobs.php?id=N` | Update job |
| DELETE | `jobs.php?id=N` | Delete job |
| POST | `auth.php?action=login` | Login |
| POST | `auth.php?action=logout` | Logout |
| GET | `auth.php?action=check` | Check session |
| POST | `apply.php` | Submit application |
| GET | `apply.php?job_id=N` | Read applications (protected) |

#### Session-Based Authentication

**File:** `php/auth.php`

PHP uses **server-side sessions** — state is stored on the server, and the browser gets a session cookie (`PHPSESSID`) as a reference.

```
Login flow:
1. POST username+password → auth.php
2. PHP calls password_verify() against bcrypt hash in credentials.json
3. On success: session_regenerate_id() → set $_SESSION['logged_in'] = true
4. Response: { success: true, user: 'recruiter' }
5. Browser stores PHPSESSID cookie automatically

Subsequent requests:
- Browser sends PHPSESSID cookie
- PHP reads $_SESSION['logged_in'] to check auth
```

**"Remember Me":** Sets an additional HTTP-only cookie with a 7-day expiry alongside the session cookie.

**CORS headers** are set on every PHP file to allow the React dev server (port 5173) to make credentialed cross-origin requests:

```php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
```

#### XML as a Data Store

**Files:** `data/jobs.xml`, `data/applications.xml`, `php/xml-handler.php`

Instead of a relational database, this project uses XML flat files. The `XmlHandler` class wraps PHP's `DOMDocument` to provide CRUD operations:

- **Read**: `DOMDocument::load()` → `DOMXPath::query()` to find nodes
- **Create**: `createElement()` → `appendChild()`
- **Update**: Find node by id → update `textContent` of child elements
- **Delete**: `removeChild()` on matched node
- **Save**: `DOMDocument::save()` writes back to file

This demonstrates a framework concept: **persistence layer abstraction** — the PHP controllers don't directly manipulate XML; they call `XmlHandler` methods, keeping XML details isolated.

#### Input Validation & Sanitization

PHP sanitizes all inputs at the API boundary:

```php
$title = trim(strip_tags($_POST['title']));
$email = filter_var($email, FILTER_VALIDATE_EMAIL);
$salary = (int) $_POST['salary'];  // type cast prevents injection
```

This is the **validate at system boundaries** principle — untrusted data (user input) is cleaned before it touches internal logic or storage.

---

### 3. Node.js Microservice — Resume Parser

**Files:** `node-service/`

A small Express.js service dedicated to resume parsing and PDF text extraction. Demonstrates the **microservice pattern**: a focused, independently deployable service with a single responsibility.

#### Express.js

**File:** `node-service/server.js`

Express is a minimal Node.js web framework. Key concepts used:

- **`app.use()`** — registers middleware (CORS, JSON parser, Multer)
- **`app.post('/parse')`** — route handler for text parsing
- **`app.post('/parse-pdf')`** — route handler for PDF upload + parse
- Middleware chain: each `app.use()` call runs in order for every request

```
Request → CORS middleware → JSON body parser → Route handler → Response
```

#### Middleware Stack

```js
app.use(cors({ credentials: true }))      // cross-origin headers
app.use(express.json({ limit: '5mb' }))   // parse JSON bodies
app.use(multer({ storage, limits }).single('file'))  // handle file upload
```

Middleware is the Express pattern for cross-cutting concerns — each piece of middleware runs before route handlers and either modifies the request/response or passes control forward with `next()`.

#### Multer (File Upload Middleware)

Multer handles `multipart/form-data` (file uploads):
- `storage: multer.memoryStorage()` — file kept in RAM, not written to disk
- `limits: { fileSize: 10 * 1024 * 1024 }` — 10MB max
- `fileFilter` — only `.pdf` files accepted (validates MIME type)

After Multer runs, `req.file.buffer` contains the PDF bytes, passed to `pdf-parse` for text extraction.

---

### 4. Legacy Frontend — AngularJS

**Files:** `app/`

The original version of the app was built with **AngularJS** (Angular 1.x). It is preserved alongside the React rewrite as a reference.

AngularJS is an **MVC framework** (Model-View-Controller), contrasting with React's component model:

| Concept | AngularJS | React |
|---------|-----------|-------|
| Data binding | Two-way (`ng-model`) | One-way (props down, events up) |
| Templates | HTML with directives (`ng-repeat`, `ng-if`) | JSX (JavaScript + HTML) |
| State | `$scope` object | `useState` / Context |
| DI | Built-in dependency injection | Manual imports / custom hooks |
| Routing | `$routeProvider` / `ngRoute` | React Router |
| Services | Angular services (singletons) | Service modules / Context |

**Key AngularJS files:**

- `app/app.js` — module definition + route config (`$routeProvider`)
- `app/controllers/` — `$scope` controllers for each view
- `app/services/` — Angular services for HTTP calls (`$http`)
- `app/directives/` — custom HTML directives (reusable behaviors)
- `app/views/` — HTML partials (loaded by router)

This side-by-side comparison shows the evolution from MVC + two-way binding (AngularJS) to component + unidirectional data flow (React).

---

### 5. XSLT — Framework-Free Rendering

**Files:** `data/jobs.xml`, `data/jobs.xsl`

XSLT (Extensible Stylesheet Language Transformations) is a declarative language for transforming XML into HTML. The `jobs.xml` file references `jobs.xsl` via a processing instruction:

```xml
<?xml-stylesheet type="text/xsl" href="jobs.xsl"?>
```

When opened in Firefox or Safari, the browser's built-in XSLT engine transforms the XML and renders styled HTML — **zero JavaScript, zero server required**. This demonstrates that web rendering does not require a JavaScript framework; declarative transformations on structured data are sufficient for read-only views.

---

## Cross-Cutting Framework Concepts

### Separation of Concerns

The project is explicitly layered:

```
Presentation  →  React components + CSS
Routing       →  React Router (client) / PHP files (server)
Business Logic→  services/ (client) / php/ (server)
Data Access   →  XmlHandler (PHP)
Persistence   →  XML files
```

### State Management Patterns

| Pattern | Used For |
|---------|----------|
| Local `useState` | Form fields, loading indicators, toggles |
| Context API | Auth state (user, isAuthenticated, login/logout) |
| URL state (params) | Selected job id (`/jobs/:id`) |
| Server state | Jobs list, applications — fetched fresh via Fetch API |

No external state library (Redux, Zustand) is used — the project demonstrates that React's built-in primitives are sufficient for moderate complexity.

### Authentication Patterns

Two patterns exist in this project:

1. **PHP session auth** — stateful server side. Server stores session; client holds opaque cookie.
2. **React ProtectedRoute** — client-side guard. Redirects unauthorized users. This is a UI concern only; the real authorization check happens on the server.

The combination is correct: client-side routing protects UX, server-side session protects data.

### Fetch API & Async Patterns

All client-server communication uses the browser's native `fetch()`:

```js
const res = await fetch('/php/jobs.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',  // sends PHPSESSID cookie
  body: JSON.stringify(data),
});
const json = await res.json();
```

`credentials: 'include'` is required for cross-origin session cookies — this is how the React dev server (5173) can authenticate with the PHP server (8080) via Vite's proxy.

### Proxy Pattern (Vite Dev Server)

The Vite dev server acts as a reverse proxy during development:

```
Browser → localhost:5173/php/* → Vite proxy → localhost:8080/php/*
Browser → localhost:5173/node-service/* → Vite proxy → localhost:3000/*
```

This avoids CORS preflight on every request during development and mirrors how a production reverse proxy (nginx) would work — a single origin for the browser, multiple upstream services.

### Fallback / Graceful Degradation

The resume parser uses a **waterfall fallback pattern**:

```
1. Try Node.js service (POST /node-service/parse) — 3s timeout
2. If timeout or error → fall back to client-side browser parser
3. Either way → populate form fields with extracted data
```

This is a resilience pattern: the service degrades gracefully if the Node.js server is unavailable.

---

## Data Flow: Applying for a Job

End-to-end trace through all framework layers:

```
1. User visits /jobs/:id  (React Router loads JobDetailPage)
2. useEffect → jobService.getJob(id) → GET /php/jobs.php?id=N
3. PHP reads jobs.xml via XmlHandler → returns JSON
4. React renders job details

5. User clicks "Apply Now" → navigate('/apply/:id')
6. ApplyPage renders with empty form

7. User pastes resume text
8. parserService.parseResume(text) →
     a. POST /node-service/parse → Node.js Express → regex parser → { name, email, ... }
     b. (fallback) → client-side parser.js runs in browser
9. Extracted fields animate into form inputs (staggered 200ms)
10. ConfidenceIndicator badges show reliability of each field

11. User submits form
12. jobService.submitApplication(data) → POST /php/apply.php
13. PHP validates inputs → XmlHandler appends to applications.xml
14. Toast notification: "Application submitted!"
```

---

## Running the Project

Three servers must run simultaneously:

| Server | Command | Port | Purpose |
|--------|---------|------|---------|
| PHP | `php -S localhost:8080` | 8080 | REST API + auth |
| Node.js | `cd node-service && npm start` | 3000 | Resume parser |
| Vite | `cd client && npm run dev` | 5173 | React SPA + proxy |

First-time setup: `php php/setup.php` (creates `data/`, `uploads/`, `data/credentials.json`)

Access at: `http://localhost:5173`

**Recruiter login:** `recruiter` / `recruiter123`
