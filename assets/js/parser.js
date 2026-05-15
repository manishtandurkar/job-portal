/**
 * Client-side resume parser — runs entirely in the browser with no external dependencies.
 * Exposed as a global singleton: window.ResumeParser
 */
var ResumeParser = (function () {
  'use strict';

  // ── Compiled regex patterns ────────────────────────────────────────────────

  var PATTERNS = {
    // Standard email: local-part@domain.tld
    email: /\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b/,

    // Phone: (xxx) xxx-xxxx | xxx-xxx-xxxx | xxx.xxx.xxxx | +1-xxx-xxx-xxxx
    phone: /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/,

    // "5 years of experience" | "3+ yrs exp" | "2-4 years relevant experience"
    experience: /(\d+)(?:\+|\s*[-–]\s*\d+)?\s*(?:years?|yrs?)(?:\s+of)?(?:\s+relevant)?\s+experience/i,

    // "experience: 5 years" | "experience of 7 years"
    experienceAlt: /experience[:\s]+(?:of\s+)?(\d+)\s*(?:years?|yrs?)/i,
  };

  // ── Skill keyword list ─────────────────────────────────────────────────────

  var SKILL_KEYWORDS = [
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

  // ── Extraction helpers ─────────────────────────────────────────────────────

  function extractEmail(text) {
    var match = text.match(PATTERNS.email);
    return match
      ? { value: match[0], confidence: 'high' }
      : { value: null,     confidence: 'none' };
  }

  function extractPhone(text) {
    var match = text.match(PATTERNS.phone);
    if (match) {
      var digits = match[0].replace(/\D/g, '');
      if (digits.length >= 10) {
        return { value: match[0].trim(), confidence: 'high' };
      }
    }
    return { value: null, confidence: 'none' };
  }

  function extractName(text) {
    var lines = text
      .split('\n')
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return l.length > 0; });

    for (var i = 0; i < Math.min(lines.length, 6); i++) {
      var line = lines[i];
      if (line.indexOf('@') !== -1)                                       continue;
      if (/https?:\/\//.test(line))                                       continue;
      if (/^\d/.test(line))                                               continue;
      if (/\b(RESUME|CURRICULUM|CV|OBJECTIVE|SUMMARY|EXPERIENCE|EDUCATION|SKILLS|CONTACT)\b/i.test(line)) continue;

      var words = line.split(/\s+/);
      if (words.length >= 2 && words.length <= 5) {
        var looksLikeName = words.every(function (w) {
          return /^[A-Z][a-zA-Z'\-]+$/.test(w);
        });
        if (looksLikeName) {
          return { value: line, confidence: 'medium' };
        }
      }
    }

    return lines.length > 0
      ? { value: lines[0], confidence: 'low' }
      : { value: null, confidence: 'none' };
  }

  function extractSkills(text) {
    var found = SKILL_KEYWORDS.filter(function (skill) {
      // Always use negative-lookbehind to avoid "java" matching inside "javascript"
      var escaped = skill.replace(/[+.*?[\](){}|\\^$]/g, '\\$&');
      var re = new RegExp('(?<![a-z])' + escaped + '(?![a-z])', 'i');
      return re.test(text);
    });
    return {
      value:      found,
      confidence: found.length > 0 ? 'high' : 'none',
    };
  }

  function extractExperience(text) {
    var match = text.match(PATTERNS.experience);
    if (match) {
      return { value: parseInt(match[1], 10), confidence: 'high' };
    }
    match = text.match(PATTERNS.experienceAlt);
    if (match) {
      return { value: parseInt(match[1], 10), confidence: 'medium' };
    }
    return { value: null, confidence: 'none' };
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  function parse(text) {
    if (!text || typeof text !== 'string') {
      return { error: 'Input must be a non-empty string' };
    }
    var trimmed = text.trim();
    if (trimmed.length < 10) {
      return { error: 'Resume text is too short' };
    }
    return {
      name:       extractName(trimmed),
      email:      extractEmail(trimmed),
      phone:      extractPhone(trimmed),
      skills:     extractSkills(trimmed),
      experience: extractExperience(trimmed),
    };
  }

  return {
    parse:          parse,
    SKILL_KEYWORDS: SKILL_KEYWORDS,
  };
}());
