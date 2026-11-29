#!/usr/bin/env node
/* Voltage drop page upgrade, 2026-11-29.
 *
 * Search Console had calculators/voltage-drop.html at position 74 to 90 for
 * "voltage drop calculator" and its variants (722 impressions in 28 days, no
 * clicks). The pages that rank answer three questions, not one: how much drop,
 * what wire size do I need, and how far can I run it. This script:
 *   - adds "Parallel sets" and "Drop limit" fields to the tool (template and page),
 *   - inserts computed tables of the longest run for 3% drop by wire size and load,
 *   - adds three worked questions to the visible FAQ and the FAQPage JSON-LD,
 *   - sets the title and description.
 * The new results (smallest conductor, longest run) are computed in
 * voltfield-calculators.js, in the voltage drop handler.
 *
 * Every number here uses the same K-factor method and constants as the tool
 * (K = 12.9 copper, 21.2 aluminum, 2 for single-phase, 1.732 for three-phase),
 * so the tables and the calculator agree. Load limits for the tables use the
 * site's own NEC 310.16 75 C ampacities and the 240.4(D) limits for 14-10 AWG.
 *
 *   node scripts/vd-page-upgrade.mjs     (idempotent)
 *
 * calculators/voltage-drop.html is hand-maintained (gen-calc-pages.ps1 would
 * drop these sections); run this again after any regeneration of that page.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const PAGE = path.join(root, 'calculators/voltage-drop.html');
const TPL = path.join(root, 'scripts/tpl/calc-tools/voltage-drop.html');

const AWG = { '14 AWG': 4110, '12 AWG': 6530, '10 AWG': 10380, '8 AWG': 16510, '6 AWG': 26240, '4 AWG': 41740, '3 AWG': 52620,
  '2 AWG': 66360, '1 AWG': 83690, '1/0 AWG': 105600, '2/0 AWG': 133100, '3/0 AWG': 167800, '4/0 AWG': 211600,
  '250 kcmil': 250000, '300 kcmil': 300000, '350 kcmil': 350000, '400 kcmil': 400000, '500 kcmil': 500000 };
/* copper, 75 C column of NEC 310.16 as carried in voltfield-calculators.js; 14-10 AWG capped by 240.4(D) */
const MAXA = { '14 AWG': 15, '12 AWG': 20, '10 AWG': 30, '8 AWG': 50, '6 AWG': 65, '4 AWG': 85, '3 AWG': 100, '2 AWG': 115,
  '1 AWG': 130, '1/0 AWG': 150, '2/0 AWG': 175, '3/0 AWG': 200, '4/0 AWG': 230, '250 kcmil': 255, '300 kcmil': 285,
  '350 kcmil': 310, '400 kcmil': 335, '500 kcmil': 380 };
const K_CU = 12.9, K_AL = 21.2;
const len = (V, phase, cm, I, K = K_CU, pct = 3) => (pct / 100) * V * cm / ((phase === 3 ? 1.732 : 2) * K * I);
const r5 = x => x >= 200 ? Math.round(x / 5) * 5 : Math.round(x);
const n = x => x.toLocaleString('en-US');

function table(caption, V, phase, sizes, loads) {
  const head = `<tr><th scope="col">Wire (copper)</th>${loads.map(a => `<th scope="col">${a} A</th>`).join('')}</tr>`;
  const rows = sizes.map(s => `<tr><td><b>${s}</b></td>${loads.map(a => a > MAXA[s] ? '<td>&mdash;</td>' : `<td>${n(r5(len(V, phase, AWG[s], a)))}</td>`).join('')}</tr>`).join('\n    ');
  return `<div class="tt-wrap" style="overflow-x:auto"><table class="reftable">\n    <caption style="text-align:left;font-weight:600;color:var(--ink);margin-bottom:6px">${caption}</caption>\n    ${head}\n    ${rows}\n  </table></div>`;
}

/* the questions people search, answered with the tool's own arithmetic */
const q1 = len(120, 1, AWG['12 AWG'], 20);
const need = (V, phase, I, L, K) => Object.keys(AWG).find(s => (phase === 3 ? 1.732 : 2) * K * I * L / AWG[s] / V * 100 <= 3);
const cu100 = need(240, 1, 100, 200, K_CU), al100 = need(240, 1, 100, 200, K_AL);
const pctAt = (V, phase, I, L, K, s) => (phase === 3 ? 1.732 : 2) * K * I * L / AWG[s] / V * 100;
const smaller = Object.keys(AWG)[Object.keys(AWG).indexOf(cu100) - 1];
const QA = [
  ['How far can you run 12 AWG wire at 20 amps?', `On a 120 V single-phase circuit, about <b>${Math.round(q1)} feet</b> one way before the drop reaches 3%, using copper and the K-factor method (2 &times; 12.9 &times; 20 &times; L &divide; 6,530 = 3.6 V). At 240 V the same wire and current reach about ${Math.round(q1 * 2)} feet. Past that, go up to 10 AWG.`],
  ['What size wire do I need for 100 amps at 200 feet?', `For 3% drop on a 240 V single-phase feeder, <b>${cu100} copper</b> or <b>${al100} aluminum</b>. The next size down in copper, ${smaller}, gives ${pctAt(240, 1, 100, 200, K_CU, smaller).toFixed(1)}%. That answers voltage drop only; the conductor must also be rated for the current and its overcurrent device, which these sizes are at 75&deg;C.`],
  ['What is the formula for voltage drop?', 'Single-phase: VD = 2 &times; K &times; I &times; L &divide; CM. Three-phase: VD = 1.732 &times; K &times; I &times; L &divide; CM. K is 12.9 for copper and 21.2 for aluminum (ohm-circular mils per foot), I is the load current, L the one-way length in feet and CM the conductor area in circular mils. Percent drop is VD divided by the source voltage, times 100.'],
];

const SECTION = `<h2 id="max-distance">How far can you run each wire size?</h2>
  <p>The longest one-way run, in feet, before voltage drop reaches 3%, for copper conductors, from the same formula the calculator uses. A dash means the load is more than the conductor&rsquo;s 75&deg;C ampacity, or more than the 15, 20 and 30 A limits of NEC 240.4(D) for 14, 12 and 10 AWG.</p>
  ${table('120 V single-phase, 3% drop (3.6 V), feet one way', 120, 1, ['14 AWG', '12 AWG', '10 AWG', '8 AWG', '6 AWG', '4 AWG', '3 AWG', '2 AWG', '1 AWG'], [10, 15, 20, 30, 40, 50, 60])}
  <p>For other single-phase voltages, scale by the voltage: at 240 V the distances double, and at 277 V they are 2.31 times these figures.</p>
  ${table('480 V three-phase, 3% drop (14.4 V), feet one way', 480, 3, ['12 AWG', '10 AWG', '8 AWG', '6 AWG', '4 AWG', '2 AWG', '1/0 AWG', '2/0 AWG', '3/0 AWG', '4/0 AWG', '250 kcmil', '350 kcmil', '500 kcmil'], [20, 50, 100, 150, 200, 300, 400])}
  <p>At 208 V three-phase multiply these by 0.433, and at 600 V by 1.25. Two parallel sets per phase double the distance. For 5% instead of 3%, multiply by 1.67. Aluminum runs about 61% as far as copper of the same size (12.9 &divide; 21.2). Above about 250 kcmil, conductor reactance starts to add noticeably to the drop, particularly in steel conduit, so treat the large-conductor figures as optimistic and check them with the impedance method.</p>`;

let s = fs.readFileSync(PAGE, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const one = (re, to, label) => { if (!re.test(s)) throw new Error('page: no ' + label); s = s.replace(re, to); };

/* title and description */
const TITLE = 'Voltage Drop Calculator: Percent Drop, Wire Size and Max Distance';
const DESC = 'Free voltage drop calculator: volts and percent drop for any wire size, the smallest conductor that meets 3% or 5%, and the longest run, with distance tables. Copper or aluminum.';
one(/<title>[^<]*<\/title>/, `<title>${TITLE} | Voltfield</title>`, 'title');
one(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${DESC}">`, 'description');
s = s.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${TITLE}">`)
     .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${TITLE}">`)
     .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${DESC}">`)
     .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${DESC}">`);

/* tool fields: same markup in the page and the template */
const FIELDS = `      <div class="est-field"><label for="vdSets">Parallel sets per phase</label><select id="vdSets"><option value="1" selected>1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option></select></div>
      <div class="est-field"><label for="vdLimit">Drop limit</label><select id="vdLimit"><option value="3" selected>3% (branch or feeder)</option><option value="5">5% (total)</option><option value="2">2%</option></select></div>
`;
const addFields = t => {
  if (t.includes('id="vdSets"')) return t;
  const a = '      <div class="est-field"><button type="button" id="vdBtn">Calculate</button></div>';
  if (!t.includes(a)) throw new Error('no vdBtn field');
  return t.replace(a, FIELDS + a);
};
s = addFields(s);
let tpl = fs.readFileSync(TPL, 'utf8'); const tcrlf = tpl.includes('\r\n'); tpl = addFields(tpl.replace(/\r\n/g, '\n'));
fs.writeFileSync(TPL, tcrlf ? tpl.replace(/\n/g, '\r\n') : tpl);

/* distance tables, before the formula */
if (!s.includes('id="max-distance"')) one(/  <h2>The formula<\/h2>/, '  ' + SECTION + '\n\n  <h2>The formula</h2>', 'formula h2');

/* visible FAQ */
const DET = (q, a) => `  <details style="background:var(--card);border:1px solid var(--line-dark);padding:14px 18px;margin-bottom:10px">
    <summary style="font-family:var(--disp);font-weight:600;font-size:15.5px;cursor:pointer">${q}</summary>
    <p style="margin-top:10px">${a}</p>
  </details>
`;
const add = QA.filter(([q]) => !s.includes(`>${q}</summary>`));
if (add.length) one(/\n  <h2 id="embed">/, '\n' + add.map(([q, a]) => DET(q, a)).join('') + '\n  <h2 id="embed">', 'embed h2');

/* FAQPage JSON-LD */
const plain = t => t.replace(/<[^>]+>/g, '').replace(/&times;/g, '×').replace(/&divide;/g, '÷').replace(/&deg;/g, '°').replace(/&rsquo;/g, '’').replace(/&amp;/g, '&');
s = s.replace(/(<script type="application\/ld\+json">\n?)([\s\S]*?)(\n?<\/script>)/, (m, a, body, c) => {
  const j = JSON.parse(body);
  const walk = o => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    if (o['@type'] === 'FAQPage' && Array.isArray(o.mainEntity)) {
      const have = new Set(o.mainEntity.map(x => x.name));
      for (const [q, ans] of QA) if (!have.has(q)) o.mainEntity.push({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(ans) } });
      if ('dateModified' in o) o.dateModified = '2026-11-29';
    }
    Object.values(o).forEach(walk);
  };
  walk(j);
  return a + JSON.stringify(j, null, 1) + c;
});

fs.writeFileSync(PAGE, crlf ? s.replace(/\n/g, '\r\n') : s);
console.log('voltage-drop page upgraded;', 'q1', q1.toFixed(1), 'cu100', cu100, 'al100', al100, 'smaller', smaller);
