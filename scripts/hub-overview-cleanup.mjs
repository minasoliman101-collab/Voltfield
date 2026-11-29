#!/usr/bin/env node
/* Removes lead-time and price figures from the written overviews and FAQs of
 * the three sector hubs (2026-11-30), at the owner's request, following
 * sector-cleanup.mjs. Each edit names the exact text it replaces and the run
 * fails if a page has changed underneath it, except where the replacement is
 * already in place (so it is safe to re-run).
 *
 *   node scripts/hub-overview-cleanup.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

const EDITS = {
'data-centers.html': [
  ['Lead times on the largest units are stretching toward four years industry-wide, and utilities are now bidding against hyperscale developers for the same limited pool of transformers and switchgear — pushing some orders three to five years out. Specifying data center power equipment has become as much a lead-time exercise as a spec exercise. Current figures across every category on this sector are tracked live on the <a href="lead-time-index.html" style="color:var(--link);font-weight:600;text-decoration:underline">Lead-Time Index</a>.',
   'Utilities and hyperscale developers are competing for the same limited manufacturing capacity for transformers and switchgear, so those items have to be specified, and ordered, before the rest of the design has settled. Getting the specification right early matters more than it ever has.'],
  [' — it\'s the workhorse spec that shows up dozens of times across a large campus, currently quoting around 85 weeks.', ' — it\'s the workhorse spec that shows up dozens of times across a large campus.'],
  ['it\'s typically the single highest-value, longest-lead item on the whole electrical BOM — current lead times run past 140 weeks.', 'it\'s typically the single highest-value item on the whole electrical BOM.'],
  [' Diesel generator lead times are running around 90 weeks industry-wide.', ''],
  [' — the liquid cooling market is on pace for roughly $29B by 2033 as this shift plays out —', ' —'],
  ['DETAILS:How long is the lead time for a data center transformer?', ''],
  ['FAQLD:How long is the lead time for a data center transformer?', ''],
],
'renewables.html': [
  ['Section 301 tariffs and domestic-content incentives are pulling inverter manufacturing toward the US, and utility-scale module pricing has climbed as buyers weigh tariff exposure against domestic-content bonuses. Both trends show up directly in the lead times and pricing on this catalog.',
   'Section 301 tariffs and domestic-content incentives are pulling inverter and module manufacturing toward the US, which makes country of origin a specification item as much as a commercial one. See <a class="inline" href="guide-feoc-compliance.html">FEOC compliance</a> and <a class="inline" href="guide-buy-america-iija.html">Buy America</a>.'],
  ['but the same equipment class and the same multi-year lead times;', 'but the same equipment class;'],
  ['DETAILS:How long is the lead time for a FEOC-clean inverter?', ''],
  ['FAQLD:How long is the lead time for a FEOC-clean inverter?', ''],
],
'battery-storage.html': [
  ['Turnkey pricing keeps falling — BloombergNEF\'s latest survey put the global average around $117/kWh, down roughly 31% year over year — though FEOC-compliant sourcing for US buyers chasing tax credits still carries a premium over that global average. At the same time, operators say',
   'For US buyers chasing tax credits, FEOC-compliant sourcing is now part of the specification. At the same time, operators say'],
  ['built to NFPA 855 and UL 9540A, configured and quoted against current lead times.', 'built to NFPA 855 and UL 9540A.'],
  ['Grid-forming PCS currently quotes around 32 weeks and is increasingly specified', 'Grid-forming PCS is increasingly specified'],
  ['DETAILS:What\'s the current price range for BESS DC blocks?', ''],
  ['FAQLD:What\'s the current price range for BESS DC blocks?', ''],
],
};

let changedFiles = 0;
for (const [rel, edits] of Object.entries(EDITS)) {
  const f = path.join(root, rel);
  let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  const before = s;
  for (const [from, to] of edits) {
    if (from.startsWith('DETAILS:')) {
      /* a visible FAQ entry: <details ...><summary ...>Q</summary><p ...>A</p></details> */
      const q = from.slice(8).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "(?:'|&rsquo;|&#39;)");
      const re = new RegExp(`\\n?\\s*<details[^>]*>\\s*<summary[^>]*>${q}</summary>[\\s\\S]*?</details>`);
      s = s.replace(re, '');
      continue;
    }
    if (from.startsWith('FAQLD:')) {
      const q = from.slice(6);
      s = s.replace(/(<script type="application\/ld\+json">\n?)([\s\S]*?)(\n?<\/script>)/g, (m, a, body, c) => {
        let j; try { j = JSON.parse(body); } catch { return m; }
        let hit = false;
        const walk = o => { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== 'object') return;
          if (o['@type'] === 'FAQPage' && Array.isArray(o.mainEntity)) { const n = o.mainEntity.length; o.mainEntity = o.mainEntity.filter(x => x.name !== q); hit = hit || o.mainEntity.length !== n; }
          Object.values(o).forEach(walk); };
        walk(j);
        return hit ? a + JSON.stringify(j) + c : m;
      });
      continue;
    }
    if (s.includes(from)) s = s.replace(from, to);
    else if (to && !s.includes(to)) throw new Error(`${rel}: text not found: ${from.slice(0, 70)}`);
  }
  if (s !== before) { fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); changedFiles++; }
}
console.log('hubs changed:', changedFiles);
