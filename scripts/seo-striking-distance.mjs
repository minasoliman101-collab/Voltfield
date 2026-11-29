#!/usr/bin/env node
/* Striking-distance pass, 2026-11-29.
 *
 * The ten guides below ranked between positions 6 and 22 in Search Console
 * (28 days to 2026-11-27) and had the most impressions of any pages in that
 * range. They already covered their topics; what they lacked was titles led
 * by the phrases people actually search, and direct answers to the
 * exam-style questions that make up a large share of their queries.
 *
 * For each page this sets the title and description (plus og/twitter copies),
 * inserts a "Quick answers" section and any extra section, adds the new
 * questions to the FAQPage JSON-LD, adds the sections to "On this page", and
 * moves the dateModified and the citation date.
 *
 *   node scripts/seo-striking-distance.mjs
 *
 * Idempotent: a page that already has a section is left alone for that
 * section. Re-run it after regenerating any of these guides with
 * gen-guides.mjs, which does not know about these sections.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const ISO = '2026-11-29';
const LONG = 'November 29, 2026';

const P = {
'guide-ansi-device-numbers': {
  title: 'ANSI Device Numbers List: 50, 51, 52a vs 52b, 86, 87',
  desc: 'ANSI / IEEE C37.2 device numbers list with meanings: 50 and 51 overcurrent, 52 breaker and 52a vs 52b contacts, 86 lockout, 87 differential, 51G, and the suffix letters.',
  before: 'common-mistakes',
  qa: [
    ['What is the difference between 52a and 52b contacts?', 'Both are auxiliary contacts on circuit breaker 52. A <b>52a</b> contact follows the breaker: open when the breaker is open, closed when it is closed. A <b>52b</b> contact does the opposite: closed when the breaker is open. The trip coil is wired in series with a 52a contact, so the coil is de-energized as soon as the breaker opens; close circuits and &ldquo;breaker open&rdquo; indication typically use 52b.'],
    ['What do ANSI 50 and 51 mean?', '<b>50</b> is instantaneous overcurrent: it operates with no intentional delay above a set current. <b>51</b> is AC time overcurrent: it operates after a delay that shortens as the current rises, along an inverse-time curve. A relay marked <b>50/51</b> provides both, usually per phase.'],
    ['What do 50N, 51N, 50G and 51G mean?', 'The same functions applied to ground fault current. <b>N</b> denotes neutral and <b>G</b> ground. In common use, 51N is fed from the residual connection of the three phase CTs, and 51G from a separate CT in the neutral-to-ground connection or a ground sensor around all the conductors. Check the drawing&rsquo;s CT arrangement, because usage varies between companies.'],
    ['What does ANSI 86 mean?', 'A <b>lockout relay</b>: a hand-reset auxiliary relay that trips one or more breakers and holds them from closing until someone resets it on purpose. It is used after faults, such as a transformer differential trip, where reclosing without an inspection would be dangerous.'],
    ['What does ANSI 87 mean?', '<b>Differential</b> protection: it compares the current entering and leaving a defined zone and trips when they differ by more than the setting, which means a fault inside the zone. A letter names the zone: 87T transformer, 87B bus, 87G generator, 87M motor, 87L line.'],
    ['What do ANSI 26 and 62 mean?', '<b>26</b> is an apparatus thermal device, which operates on the temperature of the protected equipment, such as a transformer winding or oil temperature switch. <b>62</b> is a time-delay stopping or opening relay, which adds a deliberate delay before an opening or shutdown operation.'],
  ],
},
'guide-continuous-load-80-percent-rule': {
  title: 'NEC Continuous Load: 3-Hour Definition, 125% Sizing and the 80% Rule',
  desc: 'A continuous load runs at maximum current for three hours or more (NEC Article 100). How 125% sizing and the 80% rule work, the two conductor checks, and 100%-rated breakers.',
  before: 'common-mistakes',
  qa: [
    ['A continuous load is one where the maximum current is expected to continue for how long?', '<b>Three hours or more.</b> That is the definition in NEC Article 100. In the familiar multiple-choice version of the question, the answer is &ldquo;three hours or more&rdquo;.'],
    ['What overcurrent protection rating is required for a continuous load?', 'Not less than <b>125% of the continuous load plus 100% of the noncontinuous load</b>, for branch circuits (210.20(A)), feeders (215.3) and services. The exception is an assembly, including its overcurrent device, that is listed for operation at 100% of its rating.'],
    ['At what percentage are continuous loads calculated?', 'At <b>125%</b> for sizing overcurrent devices and, before derating, the conductors. Noncontinuous loads are taken at 100%.'],
    ['What is the NEC 80% rule?', 'The same requirement read from the other side. If a device must be rated at 125% of the continuous load, the continuous load can be at most 1 / 1.25 = <b>80%</b> of the device rating. A 20 A circuit can carry 16 A continuously; a 30 A circuit, 24 A.'],
    ['Does the 80% rule apply to conductors too?', 'Yes, as one of two checks. The conductor&rsquo;s table ampacity at the termination temperature must be at least 125% of the continuous load plus the noncontinuous load, and separately its ampacity after correction and adjustment must carry the actual load. Both must pass; the factors are not multiplied together.'],
  ],
},
'guide-nec-110-26-working-space': {
  title: 'NEC 110.26 Working Space: Clearance Depth, 30 in. Width, 6.5 ft Height',
  desc: 'NEC 110.26 working space: the depth table by voltage and condition, the 30-inch width, the 6.5-foot height, dedicated equipment space, entrances and illumination.',
  before: 'common-mistakes',
  fix: [['For nominal voltage to ground of 151 to 1000 volts those give 3 feet, 3 feet 6 inches and 4 feet respectively.',
    'For nominal voltage to ground of 151 to 600 volts those give 3 feet, 3 feet 6 inches and 4 feet respectively. For 601 to 1000 volts, a row the table has carried since the 2020 edition, they are 3 feet, 4 feet and 5 feet.']],
  qa: [
    ['How wide must the working space be?', '<b>30 inches (762 mm) or the width of the equipment, whichever is greater</b> (110.26(A)(2)). The equipment does not have to be centered in it, but the space must allow equipment doors and hinged panels to open at least 90 degrees.'],
    ['What is the minimum depth of working space for 0 to 150 volts to ground?', '<b>3 feet (900 mm)</b> in all three conditions. Condition only changes the depth from 151 volts to ground upward.'],
    ['What is the full working space depth table?', 'For nominal voltage to ground: 0&ndash;150 V, 3 ft for Conditions 1, 2 and 3. 151&ndash;600 V, 3 ft, 3 ft 6 in and 4 ft. 601&ndash;1000 V, 3 ft, 4 ft and 5 ft. Depth is measured from the exposed live parts, or from the enclosure front if they are enclosed.'],
    ['How high must the working space be?', '<b>6.5 feet (2.0 m) or the height of the equipment, whichever is greater</b>, measured from the floor or platform (110.26(A)(3)).'],
    ['What is the minimum height of the dedicated equipment space above switchboards, panelboards and motor control centers?', 'Indoors, the dedicated space is the width and depth of the equipment and extends from the floor to <b>6 feet (1.8 m) above the equipment</b>, or to the structural ceiling if that is lower (110.26(E)(1)). Pipes, ducts and other foreign systems may not be installed in it.'],
    ['What must be provided in all working spaces about service equipment, switchboards, panelboards and motor control centers installed indoors?', '<b>Illumination</b> (110.26(D)). The lighting may not be controlled only by automatic means.'],
    ['What access to the working space is required?', 'At least one entrance of sufficient area, not less than <b>24 inches wide and 6.5 feet high</b> (110.26(C)(1)). Large equipment, over 6 feet wide and rated 1200 A or more, generally needs an entrance at each end, as 110.26(C)(2) sets out.'],
  ],
},
'guide-415v-vs-480v-distribution': {
  title: '415V vs 480V: 415/240V Data Center Power and the 480-to-415V Transformer',
  desc: '415 V vs 480 V compared: what 415Y/240 V is, how a 480-to-415 V transformer feeds servers without a PDU step-down, power per circuit, fault current, neutrals and connectors.',
  before: 'common-mistakes',
  qa: [
    ['What is 415 V power?', 'A three-phase, four-wire wye system at <b>415 V line-to-line and 240 V line-to-neutral</b> (415 &divide; &radic;3 = 240). Each server power supply connects line-to-neutral at 240 V, which is inside the range IT power supplies accept, so no further step-down transformer is needed at the rack.'],
    ['How do you get 415 V from 480 V?', 'With a transformer: <b>480 V delta primary to 415Y/240 V secondary</b>. It can be one larger unit feeding a 415 V distribution system, or built into the power distribution unit. On new campuses the medium-voltage transformer can also be wound for 415Y/240 V directly, which removes the 480 V stage altogether.'],
    ['What is the difference between 400 V, 415 V and 480 V?', '<b>400/230 V</b> is the standard nominal voltage across most of the world under IEC 60038. <b>415/240 V</b> is the North American data center choice that gives 240 V to the server, close to the 230 V the same power supplies see elsewhere. <b>480/277 V</b> is the standard North American commercial and industrial distribution voltage.'],
    ['Why do data centers use 415 V instead of 480 V?', 'To deliver power to the rack at a voltage the servers can use directly. That removes the PDU transformer and its losses, and a 415 V three-phase circuit carries about twice the power of a 208 V circuit of the same amperage. The trade-offs are higher fault current at the rack and the need for equipment listed for 415 V.'],
  ],
},
'guide-uptime-institute-tiers': {
  title: 'Uptime Institute Tier Standard: Tier I to IV Topology and Redundancy',
  desc: 'Uptime Institute Tier Standard: Topology explained: Tiers I to IV, redundant capacity, concurrent maintainability, fault tolerance, Tier III UPS redundancy, and the availability figures.',
  before: 'common-mistakes',
  qa: [
    ['What UPS redundancy does an Uptime Institute Tier III topology require?', 'Tier III requires <b>redundant capacity components</b> and <b>concurrent maintainability</b>: every component and distribution path can be taken out of service for planned work without affecting the IT load. In practice that usually means N+1 UPS modules and a second distribution path that can carry the load. It does not require 2N UPS, and it does not require surviving an unplanned failure; that is Tier IV.'],
    ['What does Tier IV require that Tier III does not?', '<b>Fault tolerance</b>: the facility must withstand any single unplanned failure of a component or path without affecting the IT load, and systems must be compartmentalized so a fire or failure in one cannot take down the other. That is usually met with 2N or 2(N+1) UPS and fully independent distribution paths.'],
    ['What is the Uptime Institute Tier Standard: Topology?', 'The document that defines the four Tier levels by design outcome, not by component count. Uptime also publishes Tier Standard: Operational Sustainability, which covers how a facility is staffed and run. Certification is awarded separately for design documents, for the constructed facility and for operational sustainability.'],
    ['What are the Tier I, II, III and IV availability percentages?', 'The figures usually quoted are <b>99.671%</b>, <b>99.741%</b>, <b>99.982%</b> and <b>99.995%</b>. They come from older Uptime material and are not part of the current Tier Standard, which defines Tiers by topology and behavior, not by a predicted availability.'],
    ['How can I check whether a data center is Tier certified?', 'Uptime Institute publishes the certifications it has awarded on its website, listed by facility and by type. A facility described as &ldquo;Tier III&rdquo; with no listed certification is stating a design intent, and &ldquo;Tier III design&rdquo; and &ldquo;Tier III constructed facility&rdquo; are different awards.'],
  ],
},
'guide-ground-fault-protection': {
  title: 'NEC 230.95 Ground-Fault Protection of Equipment (GFPE) Rules',
  desc: 'When NEC 230.95 requires ground-fault protection of equipment (GFPE): 1,000 A or more, over 150 V to ground. Settings, second-level GFP, exceptions and exam-style questions answered.',
  /* its "NEC 230.95 questions, answered" section already covers the question queries */
},
'guide-grid-interconnection-process': {
  title: 'Interconnection Studies: Grid Interconnection Process, Fees and Timeline',
  desc: 'Interconnection studies explained: feasibility, system impact and facilities studies, cluster studies under FERC Order 2023, deposits and fees, and why connecting takes years.',
  extra: [{ id: 'interconnection-studies-compared', label: 'Interconnection studies compared', before: 'quick-answers', html: `
  <h2 id="interconnection-studies-compared">Interconnection studies compared</h2>
  <p>The names differ by region, and cluster processes fold some steps together, but every interconnection process asks the same three questions in the same order.</p>
  <table class="reftable">
    <tr><th scope="col">Study</th><th scope="col">Question it answers</th><th scope="col">What it produces</th></tr>
    <tr><td><b>Feasibility study</b></td><td>Is there an obvious problem with connecting here?</td><td>A first screen of thermal and short-circuit impacts, and a rough cost range. Many cluster processes skip it or merge it into the first cluster phase.</td></tr>
    <tr><td><b>System impact study</b> (or cluster study)</td><td>What does this project, together with the others in its cohort, do to the grid?</td><td>Power flow, voltage, stability and short-circuit analysis, and the list of network upgrades each project is assigned.</td></tr>
    <tr><td><b>Facilities study</b></td><td>What exactly has to be built, and what will it cost?</td><td>Engineering scope and a firmer cost estimate and schedule for the interconnection facilities and network upgrades.</td></tr>
    <tr><td><b>Interconnection agreement</b></td><td>Who builds and pays for what, and when can the project energize?</td><td>The executed contract, with the upgrade costs and milestones the developer commits to.</td></tr>
  </table>
  <p>Each study is paid for by the projects being studied, through deposits set in the transmission provider&rsquo;s tariff. Under FERC Order 2023 the deposits scale with project size, readiness deposits rise at each decision point, and a project that withdraws late forfeits more of them. The order also set target durations for each study and made transmission providers liable for penalties when studies run late, so the published schedule in your region&rsquo;s tariff is the place to look for current figures.</p>` }],
},
'guide-interrupting-rating-vs-sccr': {
  title: 'SCCR vs AIC: Interrupting Rating vs. Short-Circuit Current Rating',
  desc: 'SCCR vs AIC explained: interrupting rating under NEC 110.9, short-circuit current rating under 110.10, why a panelboard SCCR depends on its lowest-rated breaker, and series ratings.',
  before: 'common-mistakes',
  qa: [
    ['What is the difference between SCCR and AIC?', '<b>AIC</b>, or interrupting rating, is the highest fault current a protective device can safely <i>interrupt</i> at its rated voltage. <b>SCCR</b>, short-circuit current rating, is the fault current a component or assembly can <i>withstand</i> until the protective device clears it, without extensive damage. AIC belongs to breakers and fuses; SCCR belongs to equipment such as panelboards, control panels and motor controllers.'],
    ['What must the interrupting rating be to comply with NEC 110.9?', 'At least equal to the <b>fault current available at the line terminals of the equipment</b>, at nominal circuit voltage. That applies to any equipment intended to interrupt current at fault levels.'],
    ['What does the SCCR of a circuit breaker panelboard depend on?', 'On the interrupting rating of the <b>lowest-rated breaker installed in it</b>, unless the panelboard is marked with a tested series combination rating, and on the panelboard&rsquo;s own bus bracing. One 10 kA branch breaker in a panel full of 65 kA breakers makes it a 10 kA panelboard.'],
    ['Is a 65 kA breaker the same as a 65 kA SCCR?', 'No. The breaker&rsquo;s 65 kA interrupting rating says it can clear that fault. The assembly it sits in has its own SCCR, set by its weakest component and how it was tested, and that is the figure 110.10 checks against the available fault current.'],
  ],
},
'guide-interconnection-miso': {
  title: 'MISO DPP Schedule and Interconnection Process Explained',
  desc: 'MISO interconnection explained: the Definitive Planning Phase (DPP), its three phases and decision points, where to find the DPP schedule, why cycles ran late, and sub-regions.',
  extra: [{ id: 'dpp-phases-and-the-schedule', label: 'DPP phases and the schedule', before: 'why-dpp-cycles-ran-so-far-behind-schedule', html: `
  <h2 id="dpp-phases-and-the-schedule">DPP phases and the schedule</h2>
  <p>A DPP cycle takes the requests filed in one application window and moves them through <b>three study phases</b>. Each phase refines the system impact analysis and the list of network upgrades assigned to each project. Between phases sit <b>decision points</b>, where every project either pays a larger milestone payment to stay in or withdraws. The deposits rise at each step on purpose: the point is to clear out speculative requests before the expensive studies, so the projects left in the cycle are the ones that will be built.</p>
  <ul>
    <li><b>Phase I</b> gives a first set of results and an initial upgrade cost, with the first decision point after it.</li>
    <li><b>Phase II</b> re-runs the study with the withdrawals removed, so costs can shift up or down for the projects that remain.</li>
    <li><b>Phase III</b> produces final results and the facilities scope, leading to the generator interconnection agreement.</li>
  </ul>
  <p>Each cycle is named for the year its requests were filed and is studied separately for each of MISO&rsquo;s study regions. <b>MISO publishes the schedule for every active cycle and region</b> on its generator interconnection queue pages, with the target date for each phase and decision point. Treat those dates as targets: the next section explains why past cycles finished well behind them.</p>` }],
},
'guide-ups-topologies': {
  title: 'UPS Eco Mode vs Double Conversion: UPS Topologies Explained',
  desc: 'UPS eco mode vs double conversion: how eco mode works, efficiency and transfer time, when it is safe, plus IEC 62040-3 VFI, VI and VFD classes, line-interactive and rotary UPS.',
  before: 'common-mistakes',
  qa: [
    ['What is UPS eco mode?', 'An operating mode of a double-conversion UPS in which the load runs on the <b>static bypass</b>, directly from the utility, while the inverter stands by. When the input goes out of tolerance the UPS transfers the load to the inverter. It is also called high-efficiency mode or economy mode, and in IEC 62040-3 terms the UPS is running as VFD or VI rather than VFI.'],
    ['How much more efficient is eco mode?', 'Typically around <b>99%</b>, against roughly 94 to 97% for the same unit in double conversion. On 1 MW of IT load a three-point gain is about 30 kW less loss, before the cooling energy saved. The manufacturer&rsquo;s efficiency curve at your actual load is the number to use.'],
    ['How fast does a UPS transfer out of eco mode?', 'Within a few milliseconds on most current designs. Whether that is fast enough depends on the load: most IT power supplies ride through a short interruption, but the guarantee comes from the power supply&rsquo;s hold-up time and the UPS&rsquo;s detection and transfer time together, so check both.'],
    ['Is eco mode safe for a data center?', 'Many large operators use it, usually with the UPS set to return to double conversion on any disturbance and with the risk assessed for the site&rsquo;s utility quality. The trade-off is that while on bypass the load sees utility disturbances until the transfer, and the UPS no longer isolates the load&rsquo;s harmonics from the upstream system. Some sites run eco mode only when the grid is stable and switch it off during storms or generator testing.'],
    ['What is a double-conversion UPS?', 'One that converts all incoming AC to DC and back to AC continuously, so the load is always fed from the inverter and isolated from the utility&rsquo;s voltage and frequency. It is classified <b>VFI</b> (voltage and frequency independent) in IEC 62040-3, and is the standard choice for data centers.'],
  ],
},
};

/* --------------------------------------------------------------- edit ---- */
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&rsquo;/g, '’')
  .replace(/&ldquo;|&rdquo;/g, '"').replace(/&divide;/g, '÷').replace(/&radic;/g, '√').replace(/&amp;/g, '&');
const unesc = s => s.replace(/&amp;/g, '&');
const sitemapUrls = [];

for (const [slug, p] of Object.entries(P)) {
  const f = path.join(root, slug + '.html');
  let s = fs.readFileSync(f, 'utf8');
  const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  const one = (re, to, label) => { if (!re.test(s)) throw new Error(`${slug}: no ${label}`); s = s.replace(re, to); };

  one(/<title>[^<]*<\/title>/, `<title>${esc(unesc(p.title))} | Voltfield</title>`, 'title');
  one(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(unesc(p.title))}">`, 'og:title');
  s = s.replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(unesc(p.title))}">`);
  one(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`, 'description');
  s = s.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`)
       .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(p.desc)}">`);

  for (const [a, b] of p.fix || []) if (s.includes(a)) s = s.replace(a, b);

  const added = [];
  const insert = (id, label, before, html) => {
    if (s.includes(`id="${id}"`)) return;
    const at = s.indexOf(`<h2 id="${before}"`);
    if (at < 0) throw new Error(`${slug}: no h2 #${before}`);
    s = s.slice(0, at) + html.trim() + '\n\n  ' + s.slice(at);
    const li = `<li><a href="#${before}">`;
    if (s.includes(li)) {
      s = s.replace(li, `<li><a href="#${id}">${label}</a></li>\n      ${li}`);
      s = s.replace(/(<summary>On this page &middot; )(\d+)( sections<\/summary>)/, (m, a, n, b) => a + (+n + 1) + b);
    }
  };
  for (const x of p.extra || []) insert(x.id, x.label, x.before, x.html);
  if (p.qa) {
    const html = `<h2 id="quick-answers">Quick answers</h2>\n` + p.qa.map(([q, a]) => `  <h3>${q}</h3>\n  <p>${a}</p>`).join('\n');
    if (!s.includes('id="quick-answers"')) { insert('quick-answers', 'Quick answers', p.before, html); added.push(...p.qa); }
  }

  /* JSON-LD: new questions into FAQPage, dateModified forward */
  s = s.replace(/(<script type="application\/ld\+json">\n?)([\s\S]*?)(\n?<\/script>)/, (m, a, body, c) => {
    const j = JSON.parse(body);
    const walk = o => {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      if (o['@type'] === 'FAQPage' && Array.isArray(o.mainEntity)) {
        const have = new Set(o.mainEntity.map(q => q.name));
        for (const [q, ans] of added) if (!have.has(plain(q))) o.mainEntity.push({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(ans) } });
        if ('dateModified' in o) o.dateModified = ISO;
      }
      if (/Article/.test(o['@type'] || '') && 'dateModified' in o) o.dateModified = `${ISO}T00:00:00-05:00`;
      Object.values(o).forEach(walk);
    };
    walk(j);
    return a + JSON.stringify(j) + c;
  });
  s = s.replace(/(<i>Voltfield<\/i>, updated )[A-Z][a-z]+ \d{1,2}, 20\d\d/, `$1${LONG}`);

  fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s);
  sitemapUrls.push(slug + '.html');
  console.log(`${slug}: +${added.length} answers${(p.extra || []).length ? ', +section' : ''}`);
}

/* sitemap lastmod */
const sm = path.join(root, 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8');
for (const u of sitemapUrls) x = x.replace(new RegExp(`(<loc>https://voltfield\\.org/${u.replace(/\./g, '\\.')}</loc>\\s*<lastmod>)[^<]*`), `$1${ISO}`);
fs.writeFileSync(sm, x);
