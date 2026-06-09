<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Job Listings — XML/XSLT View</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #f5f6fa;
            color: #2c3e50;
            line-height: 1.6;
          }
          header {
            background: #2c3e50;
            color: #fff;
            padding: 20px 40px;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          header h1 { font-size: 1.5rem; }
          header .badge {
            background: #3498db;
            color: #fff;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.75rem;
            font-weight: 600;
            letter-spacing: 0.5px;
          }
          .banner {
            background: #fff3cd;
            border-left: 4px solid #f39c12;
            padding: 12px 40px;
            font-size: 0.875rem;
            color: #856404;
          }
          .container {
            max-width: 1000px;
            margin: 30px auto;
            padding: 0 20px;
          }
          .stats {
            display: flex;
            gap: 20px;
            margin-bottom: 30px;
          }
          .stat-card {
            background: #fff;
            border-radius: 8px;
            padding: 16px 24px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.07);
            flex: 1;
            text-align: center;
          }
          .stat-card .number {
            font-size: 2rem;
            font-weight: 700;
            color: #3498db;
          }
          .stat-card .label {
            font-size: 0.8rem;
            color: #7f8c8d;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .job-card {
            background: #fff;
            border-radius: 8px;
            padding: 24px;
            margin-bottom: 16px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.07);
            border-left: 4px solid #3498db;
          }
          .job-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.12); }
          .job-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 10px;
          }
          .job-title {
            font-size: 1.2rem;
            font-weight: 700;
            color: #2c3e50;
          }
          .job-salary {
            font-size: 1rem;
            font-weight: 600;
            color: #27ae60;
            white-space: nowrap;
          }
          .job-meta {
            display: flex;
            gap: 16px;
            flex-wrap: wrap;
            margin-bottom: 12px;
            font-size: 0.875rem;
            color: #7f8c8d;
          }
          .job-meta span { display: flex; align-items: center; gap: 4px; }
          .badge-type {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 12px;
            font-size: 0.75rem;
            font-weight: 600;
          }
          .type-fulltime { background: #d5f5e3; color: #1e8449; }
          .type-parttime { background: #fdebd0; color: #b9770e; }
          .type-contract { background: #d6eaf8; color: #1a6fa3; }
          .type-remote   { background: #e8daef; color: #6c3483; }
          .type-internship { background: #fdf2f8; color: #a93226; }
          .job-description {
            font-size: 0.9rem;
            color: #555;
            line-height: 1.7;
            margin-top: 10px;
          }
          .job-footer {
            margin-top: 14px;
            font-size: 0.8rem;
            color: #aaa;
            border-top: 1px solid #eee;
            padding-top: 10px;
          }
          .apply-note {
            display: inline-block;
            margin-top: 10px;
            background: #3498db;
            color: #fff;
            padding: 6px 16px;
            border-radius: 6px;
            font-size: 0.85rem;
            text-decoration: none;
          }
          footer {
            text-align: center;
            padding: 20px;
            font-size: 0.8rem;
            color: #aaa;
            margin-top: 40px;
            border-top: 1px solid #e0e0e0;
          }
        </style>
      </head>
      <body>
        <header>
          <h1>Job Portal — Job Listings</h1>
          <span class="badge">XML/XSLT View</span>
        </header>
        <div class="banner">
          This page is rendered directly from <strong>jobs.xml</strong> using an <strong>XSLT stylesheet</strong> — no JavaScript required.
          For the full interactive experience, visit the <a href="../index.html">main application</a>.
        </div>
        <div class="container">
          <div class="stats">
            <div class="stat-card">
              <div class="number"><xsl:value-of select="count(jobs/job)"/></div>
              <div class="label">Total Listings</div>
            </div>
            <div class="stat-card">
              <div class="number"><xsl:value-of select="count(jobs/job[type='Full-time'])"/></div>
              <div class="label">Full-time</div>
            </div>
            <div class="stat-card">
              <div class="number"><xsl:value-of select="count(jobs/job[type='Remote' or location='Remote'])"/></div>
              <div class="label">Remote</div>
            </div>
          </div>
          <xsl:apply-templates select="jobs/job"/>
        </div>
        <footer>
          Job Portal — Powered by XML + XSLT | SDG 8: Decent Work and Economic Growth
        </footer>
      </body>
    </html>
  </xsl:template>

  <xsl:template match="job">
    <div class="job-card">
      <div class="job-header">
        <div class="job-title"><xsl:value-of select="title"/></div>
        <div class="job-salary">
          <xsl:choose>
            <xsl:when test="currency='INR'">
              &#8377;<xsl:value-of select="format-number(salary div 100000, '#,##0')"/> LPA
            </xsl:when>
            <xsl:otherwise>
              $<xsl:value-of select="format-number(salary, '#,##0')"/>/yr
            </xsl:otherwise>
          </xsl:choose>
        </div>
      </div>
      <div class="job-meta">
        <span>&#127970; <xsl:value-of select="company"/></span>
        <span>&#128205; <xsl:value-of select="location"/></span>
        <span>
          <xsl:choose>
            <xsl:when test="type='Full-time'">
              <span class="badge-type type-fulltime"><xsl:value-of select="type"/></span>
            </xsl:when>
            <xsl:when test="type='Part-time'">
              <span class="badge-type type-parttime"><xsl:value-of select="type"/></span>
            </xsl:when>
            <xsl:when test="type='Contract'">
              <span class="badge-type type-contract"><xsl:value-of select="type"/></span>
            </xsl:when>
            <xsl:when test="type='Remote'">
              <span class="badge-type type-remote"><xsl:value-of select="type"/></span>
            </xsl:when>
            <xsl:otherwise>
              <span class="badge-type type-internship"><xsl:value-of select="type"/></span>
            </xsl:otherwise>
          </xsl:choose>
        </span>
      </div>
      <div class="job-description">
        <xsl:value-of select="description"/>
      </div>
      <div class="job-footer">
        Posted: <xsl:value-of select="posted_date"/> &#183; Job ID: #<xsl:value-of select="id"/>
        <br/>
        <a class="apply-note" href="../index.html">Apply via Job Portal App</a>
      </div>
    </div>
  </xsl:template>

</xsl:stylesheet>
