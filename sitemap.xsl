<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>SAKHI Beauty Studio — Sitemap</title>
        <style>
          :root {
            --dark: #0c0c14;
            --card: rgba(255,255,255,.045);
            --line: rgba(255,255,255,.09);
            --gold: #d4a843;
            --rose: #c06c84;
            --text: #f6f1ec;
            --muted: #a9a2ad;
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            min-height: 100vh;
            font-family: 'Segoe UI', Poppins, Arial, sans-serif;
            color: var(--text);
            background:
              radial-gradient(circle at 15% 10%, rgba(192,108,132,.16), transparent 32%),
              radial-gradient(circle at 85% 90%, rgba(212,168,67,.13), transparent 32%),
              var(--dark);
          }
          .wrap { max-width: 1080px; margin: 0 auto; padding: 72px 24px 56px; }
          .brand {
            display: inline-block;
            font-size: .72rem;
            letter-spacing: 4px;
            color: var(--gold);
            text-transform: uppercase;
            margin-bottom: 18px;
          }
          h1 {
            font-family: Georgia, 'Playfair Display', serif;
            font-size: clamp(2.8rem, 7vw, 5.4rem);
            line-height: 1;
            margin: 0 0 18px;
            letter-spacing: -.03em;
          }
          h1 span { color: var(--gold); font-style: italic; }
          .lead { color: var(--muted); line-height: 1.8; max-width: 620px; margin: 0 0 26px; }
          .count {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            padding: 10px 18px;
            border-radius: 999px;
            border: 1px solid rgba(212,168,67,.28);
            background: rgba(212,168,67,.07);
            color: var(--gold);
            font-size: .82rem;
            letter-spacing: 1px;
            margin-bottom: 34px;
          }
          .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
          .card {
            display: block;
            padding: 22px;
            border-radius: 18px;
            border: 1px solid var(--line);
            background: linear-gradient(145deg, var(--card), rgba(255,255,255,.015));
            color: inherit;
            text-decoration: none;
            transition: transform .35s ease, border-color .35s ease, background .35s ease;
          }
          .card:hover {
            transform: translateY(-5px);
            border-color: rgba(212,168,67,.42);
            background: linear-gradient(145deg, rgba(192,108,132,.12), rgba(255,255,255,.03));
          }
          .num {
            display: inline-flex;
            width: 34px; height: 34px;
            align-items: center; justify-content: center;
            border-radius: 50%;
            border: 1px solid rgba(212,168,67,.35);
            color: var(--gold);
            font-size: .78rem;
            margin-bottom: 16px;
          }
          .url { display: block; font-size: .88rem; line-height: 1.5; word-break: break-all; margin-bottom: 10px; }
          .meta { display: block; color: var(--muted); font-size: .72rem; letter-spacing: .5px; }
          footer {
            margin-top: 46px;
            padding-top: 22px;
            border-top: 1px solid var(--line);
            color: var(--muted);
            font-size: .76rem;
            line-height: 1.7;
          }
          footer a { color: var(--gold); text-decoration: none; }
          @media (max-width: 600px) { .wrap { padding: 48px 18px 36px; } }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="brand">SAKHI Beauty Studio</div>
          <h1>Site <span>Map</span></h1>
          <p class="lead">This sitemap helps Google discover and index every page of the SAKHI Beauty Studio website. Click any card to open the live page.</p>
          <div class="count"><xsl:value-of select="count(s:urlset/s:url)"/> pages listed</div>

          <div class="grid">
            <xsl:for-each select="s:urlset/s:url">
              <a class="card" href="{s:loc}">
                <span class="num"><xsl:value-of select="position()"/></span>
                <span class="url"><xsl:value-of select="s:loc"/></span>
                <span class="meta">Updated <xsl:value-of select="s:lastmod"/> &#160;·&#160; Priority <xsl:value-of select="s:priority"/></span>
              </a>
            </xsl:for-each>
          </div>

          <footer>
            This file is valid XML for search engines. The styling above is only for human visitors.<br/>
            Main site: <a href="https://sakhi-beauty-studio.sakhi-beauty-studio-u.workers.dev/">SAKHI Beauty Studio</a>
          </footer>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
