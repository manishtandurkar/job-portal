'use strict';

/**
 * Server-side resume parser — mirrors the client-side parser.js logic
 * so both environments produce consistent output.
 */

// ── Compiled regex patterns ──────────────────────────────────────────────────

const PATTERNS = {
  // Standard email: local-part@domain.tld
  email: /\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b/,

  // Phone: (xxx) xxx-xxxx | xxx-xxx-xxxx | xxx.xxx.xxxx | +1-xxx-xxx-xxxx
  phone: /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/,

  // "5 years of experience" | "3+ yrs experience" | "2-4 years relevant experience"
  experience: /(\d+)(?:\+|\s*[-–]\s*\d+)?\s*(?:years?|yrs?)(?:\s+of)?(?:\s+relevant)?\s+experience/i,

  // "experience: 5 years" | "experience of 7 years"
  experienceAlt: /experience[:\s]+(?:of\s+)?(\d+)\s*(?:years?|yrs?)/i,
};

// ── Skill keyword list ───────────────────────────────────────────────────────

const SKILL_KEYWORDS = [
  'javascript', 'typescript', 'python', 'java', 'php', 'ruby', 'go', 'golang',
  'rust', 'c++', 'c#', 'swift', 'kotlin', 'scala', 'r',
  'html', 'css', 'sass', 'less',
  'react', 'angular', 'vue', 'svelte', 'next.js', 'nuxt',
  'node', 'nodejs', 'express', 'django', 'flask', 'fastapi',
  'laravel', 'spring', 'rails', 'asp.net',
  'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch',
  'sqlite', 'oracle', 'dynamodb',
  'git', 'docker', 'kubernetes', 'jenkins', 'ci/cd', 'github', 'gitlab',
  'aws', 'azure', 'gcp', 'heroku', 'vercel', 'netlify',
  'linux', 'unix', 'bash', 'powershell',
  'graphql', 'rest', 'api', 'soap', 'grpc',
  'machine learning', 'deep learning', 'tensorflow', 'pytorch',
  'scikit-learn', 'pandas', 'numpy', 'data analysis',
  'tableau', 'power bi', 'excel',
  'figma', 'photoshop', 'illustrator', 'adobe xd', 'sketch',
  'agile', 'scrum', 'kanban', 'jira', 'confluence',
];

// ── Extraction functions ─────────────────────────────────────────────────────

function extractEmail(text) {
  const match = text.match(PATTERNS.email);
  return match
    ? { value: match[0], confidence: 'high' }
    : { value: null,     confidence: 'none' };
}

function extractPhone(text) {
  const match = text.match(PATTERNS.phone);
  if (match) {
    const digits = match[0].replace(/\D/g, '');
    if (digits.length >= 10) {
      return { value: match[0].trim(), confidence: 'high' };
    }
  }
  return { value: null, confidence: 'none' };
}

function extractName(text) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  for (const line of lines.slice(0, 6)) {
    if (line.includes('@'))                                                    continue;
    if (/https?:\/\//.test(line))                                              continue;
    if (/^\d/.test(line))                                                      continue;
    if (/\b(RESUME|CURRICULUM|CV|OBJECTIVE|SUMMARY|EXPERIENCE|EDUCATION|SKILLS|CONTACT)\b/i.test(line)) continue;

    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 5) {
      // Each word starts with a capital letter and contains only letters/hyphens
      const looksLikeName = words.every((w) => /^[A-Z][a-zA-Z'\-]+$/.test(w));
      if (looksLikeName) {
        return { value: line, confidence: 'medium' };
      }
    }
  }

  // Fallback: use first non-empty line
  return lines.length > 0
    ? { value: lines[0], confidence: 'low' }
    : { value: null, confidence: 'none' };
}

function extractSkills(text) {
  const found = SKILL_KEYWORDS.filter((skill) => {
    // Always use word-boundary matching to avoid "java" hitting "javascript", etc.
    const escaped = skill.replace(/[+.*?[\](){}|\\^$]/g, '\\$&');
    const re = new RegExp(`(?<![a-z])${escaped}(?![a-z])`, 'i');
    return re.test(text);
  });
  return {
    value:      found,
    confidence: found.length > 0 ? 'high' : 'none',
  };
}

function extractExperience(text) {
  let match = text.match(PATTERNS.experience);
  if (match) {
    return { value: parseInt(match[1], 10), confidence: 'high' };
  }
  match = text.match(PATTERNS.experienceAlt);
  if (match) {
    return { value: parseInt(match[1], 10), confidence: 'medium' };
  }
  return { value: null, confidence: 'none' };
}

// ── Public API ───────────────────────────────────────────────────────────────

function parse(text) {
  if (!text || typeof text !== 'string') {
    return { error: 'Input must be a non-empty string' };
  }
  const trimmed = text.trim();
  if (trimmed.length < 10) {
    return { error: 'Resume text is too short to parse' };
  }
  return {
    name:       extractName(trimmed),
    email:      extractEmail(trimmed),
    phone:      extractPhone(trimmed),
    skills:     extractSkills(trimmed),
    experience: extractExperience(trimmed),
  };
}

module.exports = { parse, SKILL_KEYWORDS };
