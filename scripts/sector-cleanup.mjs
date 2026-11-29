#!/usr/bin/env node
/* Sector page cleanup, 2026-11-30.
 *
 * Search Console's Page indexing report (2026-11-29) showed Google crawling
 * dozens of noindexed voltfield-supply-catalog.html?q=... URLs. They were
 * reached from about 350 links on the indexable sector pages, which also still
 * carried catalog-era lead-time and price-band figures the site had otherwise
 * dropped. This script, run over the indexable pages only:
 *
 *   - removes the sector hubs' "Equipment families" sections and the category
 *     pages' "Family reference pages" blocks (both were catalog navigation);
 *   - removes the lead-time and price-band columns from the category tables,
 *     and the callouts that explained those figures;
 *   - replaces the hubs' lead-time, price and configuration-count hero stats;
 *   - repoints every remaining catalog link to the closest guide, glossary
 *     entry or calculator (FAMILY below), or unlinks it where nothing fits;
 *   - replaces the "Working through a build?" catalog banner with one for the
 *     specification checklist and templates;
 *   - takes "indicative lead times" out of meta descriptions.
 * Prose that discusses lead time as a scheduling fact is left alone.
 *
 *   node scripts/sector-cleanup.mjs      (idempotent)
 *
 * gen-category-pages.ps1 still renders the old columns and family blocks;
 * re-run this after regenerating any category page.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const ISO = '2026-11-30';

/* family name -> [page, label]; first match wins */
const FAMILY = [
  [/Gas Turbine/, '/power-generation/gas-turbines.html', 'Gas turbines and combined cycle'],
  [/Gensets|Alternators|Industrial Engines|Engine Cooling|Fuel & Starting|Genset Controls/, '/guide-generator-sizing.html', 'Generator sizing'],
  [/Static Transfer/, '/guide-ats-vs-sts-vs-static-bypass.html', 'ATS vs. STS vs. static bypass'],
  [/UPS/, '/guide-ups-topologies.html', 'UPS topologies'],
  [/GSU|Collector Substation/, '/glossary/gsu.html', 'GSU transformers'],
  [/Pad-Mount/, '/guide-pad-mount-vs-gsu-transformers.html', 'Pad-mount vs. GSU transformers'],
  [/Dry-Type/, '/glossary/dry-type.html', 'Dry-type transformers'],
  [/K-Rated|Isolation/, '/glossary/k-factor.html', 'K-factor transformers'],
  [/Transformer (Bushings|Gauges|Insulation|Radiators)|Insulating Oils|De-Energized Tap|Large Power Transformers|Electrical Steel|Magnet Wire/, '/guide-transformer-nameplate.html', 'Reading a transformer nameplate'],
  [/Protective Relays|Instrument Transformers/, '/guide-ansi-device-numbers.html', 'ANSI device numbers'],
  [/Molded-Case|Air Circuit Breakers|Breaker Trip Units|Breaker Repair/, '/glossary/mccb.html', 'Circuit breakers and trip units'],
  [/MV Switchgear/, '/glossary/metal-clad.html', 'Metal-clad vs. metal-enclosed switchgear'],
  [/LV Switchgear|Switchboard/, '/guide-panelboard-vs-switchboard-vs-switchgear.html', 'Panelboard vs. switchboard vs. switchgear'],
  [/Busway/, '/glossary/busway.html', 'Busway'],
  [/Busbar|Bus Insulators/, '/glossary/ampacity.html', 'Ampacity'],
  [/Power Cable|Collection Cable|PV Wire|Wiring Harnesses/, '/guide-cable-ampacity-derating.html', 'Cable ampacity derating'],
  [/Conduit/, '/calculators/conduit-fill.html', 'Conduit fill calculator'],
  [/Surge|EMI Filters/, '/guide-spd-types-1-2-3.html', 'SPD types 1, 2 and 3'],
  [/Ground Bars/, '/guide-grounding-bonding-basics.html', 'Grounding and bonding basics'],
  [/CRAH|CRAC/, '/guide-crac-vs-crah.html', 'CRAC vs. CRAH'],
  [/Coolant Distribution|Liquid Cooling|Rear-Door|Cold Plates/, '/guide-liquid-vs-air-cooling.html', 'Liquid vs. air cooling'],
  [/Dry Coolers|Chiller/, '/calculators/chilled-water-flow.html', 'Chilled water flow calculator'],
  [/PDU|RPP/, '/guide-rack-power-density.html', 'Rack power density'],
  [/Power Meters|Revenue Meters/, '/guide-pue-explained.html', 'PUE explained'],
  [/Server Rack/, '/voltfield-rack-builder.html', 'Rack elevation builder'],
  [/Central Inverters|String Inverters/, '/guide-inverter-clipping-ratio.html', 'Inverter clipping and DC/AC ratio'],
  [/Grid-Forming PCS|Grid-Following PCS/, '/guide-grid-forming-vs-grid-following.html', 'Grid-forming vs. grid-following'],
  [/PCS|Bi-Directional DC-DC/, '/glossary/pcs.html', 'Power conversion systems'],
  [/Battery Cells|DC Blocks|Battery Modules|Modular Battery Racks/, '/glossary/lfp-nmc.html', 'LFP vs. NMC'],
  [/Battery Management/, '/glossary/soc-soh.html', 'State of charge and state of health'],
  [/Containerized Enclosures|Fire Detection|Aerosol|Gas Detection|Battery Thermal/, '/guide-bess-fire-safety-nfpa-855.html', 'BESS fire safety and NFPA 855'],
  [/Bifacial/, '/glossary/bifacial-gain.html', 'Bifacial gain'],
  [/Trackers|Tracker Drives/, '/glossary/backtracking.html', 'Tracker backtracking'],
  [/Modules$|Combiner|Recombiners|PV & DC Fuses/, '/calculators/solar-string.html', 'Solar string sizing'],
  [/Motor Controls|AC Motors/, '/guide-vfd-vs-soft-starter.html', 'VFD vs. soft starter'],
  [/Electrical Enclosures/, '/guide-nema-enclosure-types.html', 'NEMA enclosure types'],
];
const decodeQ = q => decodeURIComponent(q.replace(/&amp;/g, '&')).replace(/&amp;/g, '&');
function mapFamily(href) {
  const m = /voltfield-supply-catalog\.html\?q=([^"&]+(?:&amp;[^"]*)?)/.exec(href.replace(/&amp;(?=sector|cat)/g, '&'));
  if (!m) return null;
  const name = decodeQ(m[1]);
  for (const [re, h, l] of FAMILY) if (re.test(name)) return { href: h, label: l, name };
  return null;
}

const HUBS = {
  'data-centers.html': { cats: 11, drawing: ['/drawings/data-center-single-line.html', 'Data center single-line'] },
  'renewables.html': { cats: 3, drawing: ['/drawings/solar-plant-single-line.html', 'Solar plant single-line'] },
  'battery-storage.html': { cats: 3, drawing: ['/drawings/bess-single-line.html', 'Battery storage single-line'] },
};
const CTA = `<section class="ctaband">
  <div class="ctaband-in">
    <div>
      <h3>Writing the specification?</h3>
      <p>The specification checklist covers what a complete equipment specification has to state. The templates cover the request for quotation, the bid tabulation and the purchase order.</p>
    </div>
    <a class="ctabtn" href="/specification-checklist.html">Open the checklist &rsaquo;</a>
  </div>
</section>`;

const files = Object.keys(HUBS).concat(
  ...['data-centers', 'renewables', 'battery-storage'].map(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html')).map(f => d + '/' + f)),
  fs.readdirSync(path.join(root, 'calculators')).filter(f => f.endsWith('.html')).map(f => 'calculators/' + f),
  ['glossary.html', 'data-center-electrical-equipment.html']);

const changed = [], unmapped = new Set();
for (const rel of files) {
  const file = path.join(root, rel);
  let s = fs.readFileSync(file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  const before = s;

  /* 1. hubs: families section, hero stats */
  if (HUBS[rel]) {
    const i = s.indexOf('<span class="section-eyebrow">Equipment families</span>');
    if (i >= 0) {
      const a = s.lastIndexOf('<details class="sec-fold">', i), b = s.indexOf('</details>', s.lastIndexOf('class="fr-card"')) + '</details>'.length;
      if (a < 0 || b < a) throw new Error(rel + ': families block bounds');
      s = s.slice(0, a).replace(/\s+$/, '\n') + s.slice(b).replace(/^\n/, '');
    }
    const h = HUBS[rel];
    s = s.replace(/(<div class="hero-stats">)[\s\S]*?(\n\s*<\/div>)/, (m, open, close) =>
      `${open}\n      <div class="hstat"><div class="k">${h.cats}</div><div class="l">Equipment categories</div></div>\n      <div class="hstat"><div class="k">6</div><div class="l">Guides &amp; tools for this sector</div></div>\n      <div class="hstat"><div class="k">43</div><div class="l">Free calculators</div></div>\n      <div class="hstat"><div class="k"><a href="${h.drawing[0]}" style="color:inherit">SLD</a></div><div class="l">${h.drawing[1]}</div></div>${close}`);
  }

  /* 2. category pages: family reference block, figure callouts, table columns */
  if (/^(data-centers|renewables|battery-storage)\//.test(rel)) {
    const i = s.indexOf('<h2 id="famref-block">');
    if (i >= 0) {
      const lastCard = s.lastIndexOf('<a class="speccard"'), end = s.indexOf('</div>', lastCard) + '</div>'.length;
      s = s.slice(0, i).replace(/\s+$/, '\n') + s.slice(end).replace(/^\s*\n/, '\n');
    }
    s = s.replace(/\n?\s*<div class="callout"><b>(On these figures\.|How to read these lead times\.|Turbine slots behave differently from lead times\.)<\/b>[\s\S]*?<\/div>\n?/g, '\n');
    s = s.replace(/<table[\s\S]*?<\/table>/g, t => {
      const ths = [...t.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
      const drop = ths.map((x, k) => /lead time|indicative band|price/i.test(x) ? k : -1).filter(k => k >= 0);
      if (!drop.length) return t;
      return t.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/g, tr => {
        let k = -1;
        return tr.replace(/\s*<(t[hd])\b[^>]*>[\s\S]*?<\/\1>/g, cell => { k++; return drop.includes(k) ? '' : cell; });
      });
    });
  }

  /* 3. banners that pointed at the catalog */
  s = s.replace(/<section class="ctaband">[\s\S]*?<\/section>/g, b => /voltfield-supply-catalog/.test(b) ? CTA : b);

  /* 4. related-link lists: repoint or drop */
  s = s.replace(/<div class="rel">[\s\S]*?<\/div>/g, block => {
    if (!/voltfield-supply-catalog/.test(block)) return block;
    const have = new Set([...block.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(h => !/voltfield-supply-catalog/.test(h)));
    return block.replace(/\n?(\s*)<a [^>]*href="(\/?voltfield-supply-catalog\.html[^"]*)"[^>]*>[\s\S]*?<\/a>/g, (m, ws, href) => {
      const f = mapFamily(href);
      if (!f) { unmapped.add(decodeQ((href.split('q=')[1] || href))); return ''; }
      if (have.has(f.href)) return '';
      have.add(f.href);
      return `\n${ws}<a href="${f.href}">${f.label}</a>`;
    });
  });

  /* 5. any other catalog link: repoint inline, or unwrap */
  s = s.replace(/<a [^>]*href="(\/?voltfield-supply-catalog\.html[^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (m, href, inner) => {
    const f = mapFamily(href);
    if (f) return `<a class="inline" href="${f.href}">${inner}</a>`;
    if (/q=/.test(href)) unmapped.add(decodeQ(href.split('q=')[1]));
    return inner;
  });
  /* sentences that only made sense with the catalog */
  s = s.replace(/<p class="sectiondek">[^<]*Each family opens in the[\s\S]*?<\/p>\n?/g, '');
  s = s.replace(/ ?Configure the exact spec for an indicative lead[^.<]*\./g, '');

  /* 6a. catalog configuration counts and the figures notes that went with them */
  s = s.replace(/\s*<p>[\d,]+ documented configurations in total[^<]*<\/p>/g, '')
       .replace(/(<\/b>)[\d,]+ documented configurations(<\/td>)/g, '$1$2')
       .replace(/ (?:&mdash;|—) [\d,]+ documented configurations across \d+ families/g, '')
       .replace(/<li>Published market ranges for the price bands and lead times<\/li>/g, '')
       .replace(/\s*(?:&mdash;|—)\s*[\d,]+ (?:documented )?configurations(?: across \d+ equipment families| including FEOC-clean options| with \$\/kWh benchmark ranges)?(?=[."<])/g, '')
       .replace(/ (?:&mdash;|—) [\d,]+ configurations built to/g, ', built to')
       .replace(/ (?:&middot;|·) [\d,]+ configurations/g, '');

  /* 6. meta descriptions */
  const md = d => d.replace(/,? (with |and )?(indicative )?lead times( and scope-split guidance)?/g, m => / and scope-split guidance/.test(m) ? ' and scope-split guidance' : '')
    .replace(/,\s*\./g, '.').replace(/\s{2,}/g, ' ');
  s = s.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")([^"]*)(")/g, (m, a, d, c) => a + md(d) + c);
  s = s.replace(/("@type":"(?:WebPage|CollectionPage|Article)"[^}]*?"description":")([^"]*)(")/g, (m, a, d, c) => a + md(d) + c);

  if (s !== before) {
    fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s);
    changed.push(rel);
  }
}

/* sitemap dates for changed pages */
const sm = path.join(root, 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8');
for (const u of changed) x = x.replace(new RegExp(`(<loc>https://voltfield\\.org/${u.replace(/[./]/g, m => '\\' + m)}</loc>\\s*<lastmod>)[^<]*`), `$1${ISO}`);
fs.writeFileSync(sm, x);

console.log('changed', changed.length, 'pages');
if (unmapped.size) console.log('unlinked (no matching page):', [...unmapped].join(' | '));
