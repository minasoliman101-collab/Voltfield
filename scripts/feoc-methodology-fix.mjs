#!/usr/bin/env node
/* 2026-11-30, at the owner's request:
 *  - guide-feoc-compliance.html: removes the "Estimate your sourcing cost"
 *    section, its two price-based estimators and their script, and the pricing
 *    sentence in the tariff section. The site no longer publishes prices.
 *  - methodology.html: rewrites the page around how the site's content is
 *    actually made now. The old text described the retired catalog, the
 *    Lead-Time Index, crowdsourced pricing and the suppliers directory.
 *
 *   node scripts/feoc-methodology-fix.mjs     (idempotent)
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const io = (rel, fn) => {
  const f = path.join(root, rel); let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  const t = fn(s); if (t !== s) { fs.writeFileSync(f, crlf ? t.replace(/\n/g, '\r\n') : t); console.log('changed', rel); } else console.log('unchanged', rel);
};

/* ------------------------------------------------------------- FEOC ---- */
io('guide-feoc-compliance.html', s => {
  /* the section: from its heading up to the in-content ad that follows it */
  s = s.replace(/\n?\s*<h2 id="estimate-your-sourcing-cost">[\s\S]*?(?=\n\s*<div class="ad-unit" data-ad="incontent"><\/div>)/, '');
  /* its entry in "On this page", and the section count */
  if (/<li><a href="#estimate-your-sourcing-cost">/.test(s)) {
    s = s.replace(/\n?\s*<li><a href="#estimate-your-sourcing-cost">[^<]*<\/a><\/li>/, '')
         .replace(/(On this page &middot; )(\d+)( sections)/, (m, a, n, b) => a + (n - 1) + b);
  }
  /* the estimator script and styles */
  s = s.replace(/<script>\n\(function\(\)\{\n  function fmtMoney[\s\S]*?<\/script>\n?/, '');
  s = s.replace(/\.estimator\{[^}]*\}\n\.estimator h3\{[^}]*\}\n/, '');
  /* the pricing claim in the tariff section */
  s = s.replace(/<p>That combination has also shown up directly in pricing — utility-scale module pricing has climbed as buyers weigh tariff exposure against domestic-content bonuses, ([^<]*)<\/p>/,
    (m, rest) => `<p>That combination now shapes sourcing decisions directly: buyers weigh tariff exposure against domestic-content bonuses, ${rest}</p>`);
  /* dates */
  s = s.replace(/(last updated )[A-Z][a-z]+ \d{1,2}, 2026/g, '$1November 30, 2026')
       .replace(/("dateModified":")[^"]*(")/g, '$12026-11-30$2');
  return s;
});

/* ------------------------------------------------------- methodology ---- */
const TITLE = 'How Voltfield Content Is Made: Sources, Calculations and Limits';
const DESC = 'Where the numbers on Voltfield come from: how the calculators, charts, guides, drawings and templates are made, what they can and cannot be used for, and how corrections work.';
const MAIN = `<main id="main" tabindex="-1">
<section class="artban">
  <div class="artban-in">
    <nav aria-label="Breadcrumb" class="crumbnav" style="font-family:var(--mono);font-size:11px;color:var(--slate);margin-bottom:12px"><a href="/" style="color:var(--slate);text-decoration:none">Home</a> / <span style="color:var(--ink)">Methodology</span></nav>
    <div class="eyebrow">How Voltfield Works</div>
    <h1>How the content on this site is made</h1>
    <p class="dek">Where the numbers come from, what each kind of page can and cannot be used for, and how to tell us when something is wrong.</p>
  </div>
</section>
<div class="artwrap">
  <div class="sharebar" id="shareBar">
    <span class="sharebar-lbl">Share this page:</span>
    <button type="button" class="sharebtn" id="shareNativeBtn">Share &rarr;</button>
    <a class="sharebtn" id="shareLinkedIn" target="_blank" rel="noopener">LinkedIn</a>
    <a class="sharebtn" id="shareTwitter" target="_blank" rel="noopener">X</a>
    <a class="sharebtn" id="shareEmail">Email</a>
    <button type="button" class="sharebtn" id="shareCopyBtn">Copy link</button>
  </div>

  <div class="callout"><b>The short version.</b> Every number Voltfield publishes is either worked out from a formula shown on the same page or taken from a published standard, and the page says which. Nothing here is a design you can build from without a qualified engineer, and nothing here is a price, a lead time or a quote.</div>

  <h2>Calculators and formulas</h2>
  <p>Each <a class="inline" href="engineering-calculators.html">calculator</a> states the formula it uses, defines every variable, and works an example you can check by hand. Constants that carry an assumption say what it is: K = 12.9 for copper conductors, 1.08 for standard air at sea level, 500 for plain water. The tables of common values on the calculator pages are produced by the same formulas and constants as the calculator, and where a table needs data, such as conductor ampacity or conduit areas, it reads the data the calculator itself uses, so the two cannot disagree.</p>
  <p>The calculators are for checking a number, early sizing and learning the method. They simplify on purpose. The voltage drop calculator, for example, uses conductor resistance and ignores reactance, and says so on the page. Final sizing belongs in a design by a qualified engineer, to the code edition adopted where the work is done.</p>

  <h2>Reference charts</h2>
  <p>The <a class="inline" href="reference-charts.html">reference charts</a> are computed from the formula printed on each one. Two are different: the wire ampacity chart and the motor full-load current chart carry values from NEC tables, and each says so and asks you to check it against the adopted code edition.</p>

  <h2>Guides, glossary and sector references</h2>
  <p>The guides, glossary entries and equipment references are written and maintained by the Voltfield editorial team from published standards, among them the NEC, NFPA 70E and 855, IEEE C37 and C57, UL 489, 1741 and 9540A, and IEC 60947 and 62040, and from manufacturers&rsquo; technical documentation. Every guide ends with a <b>Scope &amp; sources</b> section that lists what it is based on and what it is not, and shows when it was published and last updated.</p>
  <p>Code requirements are summarized, not reproduced. The published text governs, editions change, and the jurisdiction decides which edition applies. Figures such as typical efficiencies, capacity factors or impedances are given as typical ranges for orientation, not as data for a particular machine.</p>

  <h2>Drawings and templates</h2>
  <p>The single-line diagrams in the <a class="inline" href="drawings.html">drawings library</a> are typical arrangements drawn for learning. They carry no ratings on purpose, because a drawing with plausible numbers on it gets copied into real work. The <a class="inline" href="templates.html">procurement and logistics templates</a> are general layouts, not legal advice, and their examples use placeholder company names and round numbers.</p>

  <h2>What Voltfield does not publish</h2>
  <ul>
    <li><b>Prices, lead times or quotes.</b> The site stopped publishing equipment prices and lead times in November 2026.</li>
    <li><b>Vendor ratings or recommendations.</b> Voltfield does not rank, rate or endorse manufacturers or suppliers, and is not affiliated with any company it mentions.</li>
    <li><b>Anything for sale.</b> There is no catalog, cart or checkout, and Voltfield is not a route to buying anything.</li>
  </ul>

  <h2>Illustrations</h2>
  <p>Product images on the guides and equipment pages are illustrations made to show a type of equipment. They do not show a particular manufacturer&rsquo;s product, and each one is captioned as an illustration.</p>

  <h2>Corrections and updates</h2>
  <p>Found a mistake? <a class="inline" href="mailto:Help@voltfield.org">Tell us</a> and we will fix it. Changes that matter are logged with their date on <a class="inline" href="whats-new.html">What&rsquo;s new</a>, including corrections: in November 2026, for example, the NEC 110.26 guide was corrected to give the 601 to 1000 V working-space depths separately, and the transformer sizing calculator was corrected to round three-phase loads to three-phase ratings only.</p>
</div>
<section class="ctaband">
  <div class="ctaband-in">
    <div>
      <h3>Spotted something wrong?</h3>
      <p>Corrections are the most useful thing a reader can send. Tell us what you found and where.</p>
    </div>
    <a class="ctabtn" href="/contact.html">Contact Voltfield &rsaquo;</a>
  </div>
</section>
<div class="ad-unit" data-ad="footer"></div>
</main>`;

io('methodology.html', s => {
  s = s.replace(/<main id="main" tabindex="-1">[\s\S]*?<\/main>/, () => MAIN);
  s = s.replace(/<title>[^<]*<\/title>/, `<title>${TITLE} | Voltfield</title>`)
       .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${DESC}">`)
       .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${TITLE}">`)
       .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${DESC}">`)
       .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${TITLE}">`)
       .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${DESC}">`)
       .replace(/("@type":"Article","dateModified":")[^"]*(","headline":")[^"]*(","description":")[^"]*(")/, `$12026-11-30$2${TITLE}$3${DESC}$4`);
  return s;
});

/* sitemap dates */
const sm = path.join(root, 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8');
for (const u of ['guide-feoc-compliance.html', 'methodology.html']) x = x.replace(new RegExp(`(<loc>https://voltfield\\.org/${u.replace(/\./g, '\\.')}</loc>\\s*<lastmod>)[^<]*`), '$12026-11-30');
fs.writeFileSync(sm, x);
