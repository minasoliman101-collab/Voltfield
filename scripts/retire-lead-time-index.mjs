#!/usr/bin/env node
/* Retires the Lead-Time Index (2026-11-30), at the owner's request.
 *
 * lead-time-index.html stays reachable for anyone with an old link, but is
 * noindexed, carries a notice that it is no longer maintained, and is taken out
 * of the sitemap, the search index and llms.txt. Every link to it from other
 * pages is removed: link-list entries and cards are dropped, sentences that
 * existed only to point at it are removed or rewritten (EDITS), and anything
 * left is unlinked. Sentences around those links that described the retired
 * configurable catalog ("configure it ... and check its indicative lead time")
 * are rewritten in the same pass.
 *
 *   node scripts/retire-lead-time-index.mjs     (idempotent)
 *
 * gen-leadtime-table.ps1 and gen-leadtime-json.js still build the page and its
 * JSON; re-run this after either.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const A = '(<a [^>]*>[^<]*</a>)';
const LTI = '<a class="inline" href="lead-time-index.html">Lead-Time Index</a>';
const CTA = `<section class="ctaband">
  <div class="ctaband-in">
    <div>
      <h3>Writing the specification?</h3>
      <p>The specification checklist covers what a complete equipment specification has to state. The templates cover the request for quotation, the bid tabulation and the purchase order.</p>
    </div>
    <a class="ctabtn" href="/specification-checklist.html">Open the checklist &rsaquo;</a>
  </div>
</section>`;

/* exact rewrites: [file, from, to]; a from that is a RegExp may match zero times once applied */
const EDITS = [
  ['about.html', /<p>A configurable equipment catalog, the <a class="inline" href="lead-time-index\.html">Lead-Time Index<\/a>,[^<]*(?:<a [^>]*>[^<]*<\/a>[^<]*)*<\/p>/,
    '<p>Reference pages for the equipment in each sector, covering data centers, renewables, battery storage, and power generation and grid: how each kind of equipment is specified and the standards it is built to. All of it is reference material, not live inventory or quotes.</p>'],
  ['about.html', ` The ${LTI} is also published as a <a class="inline" href="lead-time-index.json">JSON feed</a>, with each figure labeled by its basis, and as an embeddable widget.`, ''],
  ['contact.html', `, and the ${LTI} has a widget of its own`, ''],
  ['embed-calculators.html', `The ${LTI} has an embeddable widget of its own, and the <a class="inline" href="reference-charts.html">reference charts</a> are free to print and reproduce.`, 'The <a class="inline" href="reference-charts.html">reference charts</a> are free to print and reproduce.'],
  ['engineering-calculators.html', 'Once you have a size in hand, look the part up against real specifications: <a class="inline" href="voltfield-supply-catalog.html?sector=dc">transformers and switchgear</a>', 'Once you have a size in hand, read how the equipment is specified: <a class="inline" href="data-centers.html">transformers and switchgear</a>'],
  ['engineering-calculators.html', ` The ${LTI} shows current lead times across major equipment categories before you commit to a design.`, ''],
  ['guide-bess-fire-safety-nfpa-855.html', `, or see current BESS equipment lead times on the ${LTI}.`, '.'],
  ['guide-feoc-compliance.html', `These estimators use the same indicative equipment pricing published in the ${LTI} — they estimate`, 'These estimators use indicative equipment pricing — they estimate'],
  ['guide-grid-interconnection-process.html', `, and the ${LTI} shows current equipment lead times to plan alongside your queue timeline.`, ', and the <a class="inline" href="templates/expediting-log.html">expediting log</a> tracks each equipment order against its milestones.'],
  ['guide-interconnection-ercot.html', ` — and check the ${LTI} before assuming equipment will keep pace with ERCOT's queue.`, '.'],
  ['guide-interconnection-miso.html', ` The ${LTI} tracks current equipment lead times to plan alongside a DPP cycle timeline, and the `, ' The '],
  ['guide-interconnection-pjm.html', ` The ${LTI} tracks current equipment lead times to plan alongside a PJM cycle timeline, and the `, ' The '],
  ['guide-pad-mount-vs-gsu-transformers.html', /\n?\s*<p[^>]*>Lead times reflect current indicative market figures — see the <a class="inline" href="lead-time-index\.html">Lead-Time Index<\/a> for the live reference table\.<\/p>/, ''],
  ['guide-switchgear-compartments.html', ` Current MV switchgear lead time is tracked on the ${LTI}; as of this writing it's effectively sold out through 2028 across the market, which makes getting the compartment-type spec right the first time more important than usual — a respec`, ' That makes getting the compartment type right the first time important — a respec'],
  ['guide-transformer-nameplate.html', `, or see current <a class="inline" href="lead-time-index.html">transformer lead times</a> across cooling classes and voltage tiers.`, '.'],
  ['guide-transformer-nameplate.html', new RegExp(`Every configurable transformer on the ${A} and ${A} sectors exposes cooling class, voltage class, and lead time at the configuration stage — no need to wait for a nameplate to know what you(?:'|&rsquo;)re ordering\\.`), 'The $1 and $2 references explain how cooling class and voltage class are specified for each transformer type.'],
  ['methodology.html', /\n?\s*<h2>How the Lead-Time Index is compiled<\/h2>[\s\S]*?(?=\n\s*<h2>)/, ''],
  ['terms.html', 'The Lead-Time Index dataset is published under the licence stated on <a class="inline" href="lead-time-index.html">its page</a>, and the embeddable calculators and widget may be used on other sites as described where they are offered.', 'The embeddable calculators may be used on other sites as described where they are offered.'],
  ['data-center-electrical-equipment.html', /\n?\s*<div class="callout"><b>What the lead times look like right now\.<\/b>[\s\S]*?<\/div>/, ''],
];
/* catalog-era next-step sentences in the interconnection and fire-safety guides */
const CONFIGURE = new RegExp(`configure it (?:directly )?on the ${A} or ${A} reference and check its indicative lead time(?: before (?:that estimate is locked into a facilities-study cost|you're locked into a facilities-study cost estimate))?`, 'g');

const files = [];
const walk = d => { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
  const r = d ? d + '/' + e.name : e.name;
  if (e.isDirectory()) { if (!/^(\.git|node_modules|vendor|images|fonts|icons|social|netlify|app-wrapper|marketing)$/.test(e.name)) walk(r); }
  else if (e.name.endsWith('.html') && r !== 'lead-time-index.html') files.push(r);
} };
walk('');

const changed = [], review = [];
for (const rel of files) {
  const f = path.join(root, rel);
  let s = fs.readFileSync(f, 'utf8');
  if (!s.includes('lead-time-index') && !EDITS.some(e => e[0] === rel)) continue;
  const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  const before = s;

  for (const [file, from, to] of EDITS) if (file === rel) s = typeof from === 'string' ? s.split(from).join(to) : s.replace(from, to);
  s = s.replace(CONFIGURE, 'see the $1 and $2 references for how each piece is specified');

  /* category-page and pillar provenance sentences */
  s = s.replace(/ ?(?:Lead times shown are|All figures here are|All figures are|Every figure is) (?:an )?indicative modeled positions? for North America, reviewed monthly,? (?:and )?published with (?:their|its) basis on the <a [^>]*lead-time-index\.html"[^>]*>[^<]*<\/a>\./g, '');
  /* list entries, cards, link-list lines */
  s = s.replace(/\n?[ \t]*<li><a [^>]*href="\/?lead-time-index\.html"[^>]*>[^<]*<\/a><\/li>/g, '');
  s = s.replace(/\n?[ \t]*<a class="toolcard" href="\/?lead-time-index\.html">[\s\S]*?<\/a>/g, '');
  /* block-level link cards (tool pages, insights): drop the whole card */
  s = s.replace(/\n?[ \t]*<a href="\/?lead-time-index\.html"[^>]*>\s*<(?:span|div)\b[\s\S]*?<\/a>/g, '');
  s = s.replace(/\n[ \t]*<a [^>]*href="\/?lead-time-index\.html[^"]*"[^>]*>[^<]*<\/a>(?=\n)/g, '');
  /* banners */
  s = s.replace(/\n?<section class="ctaband">[\s\S]*?<\/section>/g, b => {
    if (!/lead-time-index/.test(b)) return b;
    const others = (s.match(/<section class="ctaband">/g) || []).length > 1;
    return others ? '' : '\n' + CTA;
  });
  /* anything left: unlink, and note it for review */
  s = s.replace(/<a [^>]*href="\/?lead-time-index\.(?:html|json)[^"]*"[^>]*>([\s\S]*?)<\/a>/g, (m, t) => { review.push(rel + ': ' + t.replace(/<[^>]+>/g, '')); return t; });

  if (s !== before) { fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); changed.push(rel); }
}

/* the page itself */
const ltiFile = path.join(root, 'lead-time-index.html');
let p = fs.readFileSync(ltiFile, 'utf8'); const pcrlf = p.includes('\r\n'); p = p.replace(/\r\n/g, '\n');
if (!/name="robots"/.test(p)) p = p.replace(/(<meta name="viewport"[^>]*>)/, '$1\n<meta name="robots" content="noindex,follow">');
const NOTE = '<div class="callout" id="retired-note"><b>This index is no longer maintained.</b> Voltfield stopped publishing equipment lead times in November 2026. The figures below are an archived snapshot and should not be used for planning. For specifying equipment, see the <a class="inline" href="/specification-checklist.html">specification checklist</a> and the <a class="inline" href="/templates.html">procurement templates</a>.</div>';
if (!p.includes('id="retired-note"')) {
  if (/<div class="artwrap">/.test(p)) p = p.replace(/<div class="artwrap">/, m => m + '\n  ' + NOTE);
  else p = p.replace(/(<main[^>]*>)/, `$1\n<div style="max-width:880px;margin:24px auto 0;padding:0 24px">${NOTE}</div>`);
}
fs.writeFileSync(ltiFile, pcrlf ? p.replace(/\n/g, '\r\n') : p);

/* registries */
const edit = (rel, fn) => { const f = path.join(root, rel); const s = fs.readFileSync(f, 'utf8'); const t = fn(s); if (t !== s) fs.writeFileSync(f, t); };
edit('sitemap.xml', s => s.replace(/\s*<url>\s*<loc>https:\/\/voltfield\.org\/lead-time-index\.html<\/loc>[\s\S]*?<\/url>/, ''));
edit('search-index.json', s => { const t = s.replace(/\n\s*\{"title": "Lead-Time Index", "url": "lead-time-index\.html"[^\n]*/, ''); JSON.parse(t.replace(/,(\s*\])/, '$1')); return t; });
edit('llms.txt', s => s.replace(/\r?\n- \[[^\]]*lead-time index\]\(https:\/\/voltfield\.org\/lead-time-index\.html\)[^\r\n]*/i, ''));

console.log('pages changed:', changed.length);
if (review.length) console.log('unlinked in place (check wording):\n  ' + review.join('\n  '));
