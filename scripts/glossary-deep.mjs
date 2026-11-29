/* Deep-reference content for the glossary terms that Search Console shows
 * being searched far more than a definition can serve (2026-11-29, 28 days):
 * MCCB 855 impressions at position 47, busway 641 at 53, K-factor 397 at 73,
 * derating 314 at 52, GSU 229 at 27, with almost no clicks.
 *
 * gen-glossary-pages.mjs merges an entry here into the term page: a
 * search-led title and description, extra sections after "In practice", and a
 * "Common questions" section with matching FAQPage JSON-LD. The definition,
 * "In practice" and "Worth knowing" still come from glossary.html and
 * glossary-terms.mjs. Code values quoted here are the well-established ones;
 * the adopted code edition governs.
 */
const tbl = (head, rows, cap) => `<div class="tt-wrap" style="overflow-x:auto"><table class="reftable">${cap ? `<caption style="text-align:left;font-weight:600;color:var(--ink);margin-bottom:6px">${cap}</caption>` : ''}
    <tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr>
    ${rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<td><b>${c}</b></td>` : `<td>${c}</td>`).join('')}</tr>`).join('\n    ')}
  </table></div>`;

/* K-factor worked example, computed so the page cannot disagree with itself */
const SPEC = [[1, 1], [3, 0.5], [5, 0.3], [7, 0.2], [9, 0.1]];
const sumI2 = SPEC.reduce((a, [, i]) => a + i * i, 0);
const sumI2h2 = SPEC.reduce((a, [h, i]) => a + i * i * h * h, 0);
const KEX = sumI2h2 / sumI2;
const KSTD = [1, 4, 9, 13, 20, 30, 40, 50];
const KPICK = KSTD.find(k => k >= KEX);

export const DEEP = {
'mccb': {
  date: '2026-11-29',
  title: 'MCCB (Molded Case Circuit Breaker): Ratings, Trip Units and How to Specify',
  desc: 'What a molded case circuit breaker (MCCB) is, frame and trip ratings, interrupting ratings, thermal-magnetic vs electronic LSIG trip units, MCB vs MCCB vs power breaker, and what to specify.',
  sections: [
    { id: 'ratings', h2: 'Frame, trip and interrupting ratings', html: `
  <p>An MCCB carries three ratings that are easy to confuse, and a specification has to state each one.</p>
  ${tbl(['Rating', 'What it means', 'Typical values'], [
    ['Frame size', 'The largest continuous current the breaker body is built for. It sets the physical size, the lugs and the interrupting ratings available.', '100, 125, 150, 250, 400, 600, 800, 1200 A and up to about 2500 A'],
    ['Trip rating', 'The current the breaker is set to carry: fixed on a thermal-magnetic unit, or set by a rating plug and dial on an electronic one. A 400 A frame can be fitted or set at 250 A.', 'Any standard rating at or below the frame'],
    ['Interrupting rating', 'The largest fault current it can safely interrupt at its rated voltage. NEC 110.9 requires it to be at least the fault current available at its line terminals.', '14 to 200 kA, lower at 480 V than at 240 V for the same breaker'],
    ['Voltage', 'The maximum system voltage. A slash rating such as 480Y/277 V is only for solidly grounded wye systems.', '240, 480Y/277, 480, 600 V AC'],
  ])}
  <p>In North America MCCBs are built and listed to UL 489. Elsewhere the equivalent standard is IEC 60947-2, which states breaking capacity as Icu (ultimate) and Ics (service), so a figure from one system cannot be compared directly with the other.</p>` },
    { id: 'trip-units', h2: 'Trip units: thermal-magnetic and electronic', html: `
  <p>The trip unit decides when the breaker opens. <b>Thermal-magnetic</b> units use a bimetal strip that bends with sustained overcurrent and a magnetic coil that trips instantly on a short circuit. They are simple and cheap, and offer little adjustment beyond the instantaneous pickup on larger frames.</p>
  <p><b>Electronic</b> trip units measure the current with sensors and apply adjustable functions, usually named by their initials:</p>
  ${tbl(['Function', 'Protects against', 'What it allows'], [
    ['L &mdash; long-time', 'Overload', 'Pickup and delay set to match the conductor and load'],
    ['S &mdash; short-time', 'Moderate faults', 'A deliberate delay so a downstream breaker clears first, for selective coordination'],
    ['I &mdash; instantaneous', 'Heavy faults', 'Pickup set above inrush and coordination limits'],
    ['G &mdash; ground fault', 'Arcing ground faults', 'Required on many 1000 A and larger services (NEC 230.95)'],
  ])}
  <p>A breaker described as &ldquo;LSIG&rdquo; has all four. Electronic units add metering and communication options, and they are how the arc energy reduction that NEC 240.87 requires on 1200 A and larger devices is usually provided, through a maintenance switch or zone-selective interlocking.</p>` },
    { id: 'mcb-mccb-power', h2: 'MCB vs. MCCB vs. power circuit breaker', html: `
  ${tbl(['', 'Miniature (MCB)', 'Molded case (MCCB)', 'Insulated case / power breaker'], [
    ['Typical range', 'Up to about 125 A', 'About 15 to 2500 A', 'About 800 to 6000 A'],
    ['Standard (US)', 'UL 489', 'UL 489', 'UL 489 (insulated case); UL 1066 / ANSI C37.13 (low-voltage power)'],
    ['Trip unit', 'Fixed thermal-magnetic', 'Fixed or electronic', 'Electronic, fully adjustable'],
    ['Maintenance', 'Replace', 'Sealed: test and replace, not repaired', 'Designed to be inspected and serviced'],
    ['Short-time rating', 'None', 'Limited', 'High, so it can hold through a fault for coordination'],
    ['Mounting', 'DIN rail or plug-in', 'Bolt-on or plug-in; some draw-out', 'Usually draw-out'],
  ])}
  <p>The practical dividing line is coordination and maintenance. Where a main must ride through a downstream fault so only the feeder trips, or must be racked out and serviced, a power breaker is the usual choice. For feeders and equipment disconnects, MCCBs do the job at a fraction of the size and cost. See <a class="inline" href="/guide-panelboard-vs-switchboard-vs-switchgear.html">panelboard vs. switchboard vs. switchgear</a>.</p>` },
    { id: 'specifying', h2: 'What to specify', html: `
  <ul>
    <li>Voltage, number of poles and frequency.</li>
    <li>Frame size and trip rating, and whether the breaker is listed for 100% continuous duty or the standard 80%.</li>
    <li>Interrupting rating at the system voltage, at least the available fault current. If a series combination rating is intended, name the tested upstream device. See <a class="inline" href="/guide-fully-rated-vs-series-rated.html">fully rated vs. series rated</a>.</li>
    <li>Trip unit type and functions (LSI, LSIG), and any metering or communication.</li>
    <li>Arc energy reduction method if the rating is 1200 A or more.</li>
    <li>Accessories: shunt trip, undervoltage release, auxiliary and alarm contacts, motor operator, padlock provisions.</li>
    <li>Lugs: conductor size range, number per pole, copper or aluminum, and a 75&deg;C rating.</li>
    <li>Mounting: bolt-on, plug-in or draw-out, and the panelboard or switchboard it goes into.</li>
  </ul>` },
  ],
  faq: [
    ['What is an MCCB?', 'A molded case circuit breaker: a circuit breaker whose contacts, mechanism and trip unit are housed in a sealed, molded insulating case. It protects feeders and equipment from about 15 A to around 2500 A and is the standard breaker in panelboards and switchboards.'],
    ['What is the difference between an MCB and an MCCB?', 'An MCB (miniature circuit breaker) is a small, fixed-trip breaker for branch circuits up to about 125 A. An MCCB covers higher currents, has higher interrupting ratings and can have an adjustable electronic trip unit.'],
    ['What does LSIG mean on a breaker?', 'The four protection functions of an electronic trip unit: long-time (overload), short-time (delayed fault protection for coordination), instantaneous (heavy faults) and ground fault.'],
    ['What sizes do molded case circuit breakers come in?', 'Frames commonly run 100, 125, 150, 250, 400, 600, 800 and 1200 A, with some manufacturers going to 2500 A or more. Within a frame the trip rating can be any standard rating up to the frame size.'],
    ['Can an MCCB carry 100% of its rating?', 'Only if it is listed and marked for 100% continuous operation and installed as that listing requires. Otherwise a continuous load is limited to 80% of the rating.'],
  ],
},

'busway': {
  date: '2026-11-29',
  title: 'Busway (Bus Duct): Types, Ratings, and Busway vs. Cable',
  desc: 'What busway (bus duct) is, feeder, plug-in and track busway, ratings from 225 A to 5000 A, busway vs. cable and conduit, how it feeds data center racks, and what to specify.',
  sections: [
    { id: 'types', h2: 'Types of busway', html: `
  ${tbl(['Type', 'What it does', 'Typical use'], [
    ['Feeder busway', 'Carries power from one point to another with no taps along the run.', 'Transformer to switchboard, switchboard to a distant panel or riser'],
    ['Plug-in busway', 'Has openings along its length where plug-in units (tap-off boxes with a breaker or fused switch) connect.', 'Industrial floors and vertical risers feeding loads along the route'],
    ['Track or overhead power busway', 'Low-to-medium ampacity busway designed for frequent, tool-free tap-off changes.', 'Data center rows, labs and light manufacturing'],
  ])}
  <p>Ratings for feeder and plug-in busway commonly run from about 225 A to 5000 A, in copper or aluminum. Track busway for data halls typically runs from about 100 A to 1200 A. In the United States busway is built to UL 857 and installed under NEC Article 368.</p>` },
    { id: 'vs-cable', h2: 'Busway vs. cable and conduit', html: `
  ${tbl(['', 'Busway', 'Cable in conduit or tray'], [
    ['Space', 'Compact at high current: one housing instead of several parallel sets', 'Several parallel sets above a few hundred amps'],
    ['Voltage drop', 'Low and published per 100 ft at rated current', 'Depends on size, sets and spacing'],
    ['Changes', 'Taps added or moved without new runs', 'New circuit pulled for each change'],
    ['Installed cost', 'Higher material cost, faster installation at high current', 'Lower at low current and short runs'],
    ['Maintenance', 'Joint torque checks and infrared scans', 'Terminations only'],
    ['Lead time', 'Made to order in measured lengths', 'Usually stock material'],
  ])}
  <p>The crossover is usually somewhere above 800 to 1000 A, or wherever loads move often. Below that, cable is normally cheaper. For long feeders, check the drop with the <a class="inline" href="/calculators/voltage-drop.html">voltage drop calculator</a> or the manufacturer&rsquo;s published figure.</p>` },
    { id: 'data-centers', h2: 'Busway in data centers', html: `
  <p>Overhead busway has largely replaced under-floor whips from remote power panels in new data halls. Each row has one or two runs, often an A and a B feed from separate sources, and each rack takes power from tap-off boxes plugged into them. The tap-off carries the rack&rsquo;s own breaker and often its metering, and a new rack is powered by fitting a tap-off, not by pulling a circuit back to a panel.</p>
  <p>Two details matter at the rack. Busway serving server power supplies carries harmonic current on the neutral, so neutrals are commonly specified at 200% of phase capacity. And each run needs an overcurrent device and a short-circuit rating that suits the fault current at its point of supply. See <a class="inline" href="/guide-rack-power-density.html">rack power density</a> and <a class="inline" href="/guide-415v-vs-480v-distribution.html">415 V vs. 480 V</a>.</p>` },
    { id: 'specifying', h2: 'What to specify', html: `
  <ul>
    <li>Type (feeder, plug-in or track), voltage, phases and current rating.</li>
    <li>Conductor material, copper or aluminum, and the temperature rise rating.</li>
    <li>Neutral capacity (none, 100% or 200%) and the ground path: housing only, or an internal ground bar.</li>
    <li>Short-circuit withstand rating, at least the available fault current where it is installed.</li>
    <li>Enclosure rating for indoor, outdoor or sprinklered spaces.</li>
    <li>Layout: measured lengths, elbows, tees, expansion fittings, fire barriers where it passes through rated walls and floors, and hangers.</li>
    <li>For plug-in and track types: opening spacing and the tap-off units, their breakers or fuses, and metering.</li>
  </ul>` },
  ],
  faq: [
    ['What is busway in electrical systems?', 'A prefabricated assembly of copper or aluminum bars in a grounded metal housing, delivered in sections that bolt together. It carries large currents in place of multiple cables and, in plug-in types, lets loads be connected anywhere along its length.'],
    ['Is bus duct the same as busway?', 'Yes. Bus duct, busway and busbar trunking (the usual British and IEC term) refer to the same kind of equipment.'],
    ['When is busway better than cable?', 'At high currents, usually above about 800 to 1000 A, where it is more compact and has lower voltage drop, and anywhere loads are added or moved often, because a tap-off is quicker than a new circuit.'],
    ['What NEC article covers busway?', 'Article 368, Busways. It covers where busway may be installed, support, overcurrent protection, and the conditions under which the rating of a run can be reduced.'],
  ],
},

'k-factor': {
  date: '2026-11-29',
  title: 'K-Factor Transformer: What K-4, K-13 and K-20 Mean and How to Size',
  desc: 'What a K-factor transformer is, how the K-factor of a load is calculated from its harmonics, what K-4, K-9, K-13 and K-20 mean, when a K-rated transformer is needed, and how to size one.',
  sections: [
    { id: 'what-k-measures', h2: 'What the K-factor measures', html: `
  <p>Harmonic currents heat a transformer more than their share of the total current suggests, because the eddy-current losses in the windings rise roughly with the square of the frequency. The K-factor puts a number on that extra heating:</p>
  <div class="formula">K = &Sigma; (I<sub>h</sub>&sup2; &times; h&sup2;) &divide; &Sigma; I<sub>h</sub>&sup2;</div>
  <p>where h is the harmonic number and I<sub>h</sub> the current at that harmonic. A purely linear load, with no harmonics, has K = 1. The more current a load draws at higher harmonics, the higher its K.</p>
  <p>A <b>K-rated transformer</b> is one built and tested to carry a load with that K-factor at its full nameplate rating without overheating. K-rated transformers are listed to UL 1561 (dry-type, general purpose) and UL 1562.</p>` },
    { id: 'worked-example', h2: 'Worked example', html: `
  <p>A load with this harmonic spectrum, each current given as a fraction of the fundamental:</p>
  ${tbl(['Harmonic h', 'I<sub>h</sub>', 'I<sub>h</sub>&sup2;', 'I<sub>h</sub>&sup2; &times; h&sup2;'], SPEC.map(([h, i]) => [h, i.toFixed(2), (i * i).toFixed(4), (i * i * h * h).toFixed(3)]).concat([['Sum', '', sumI2.toFixed(4), sumI2h2.toFixed(3)]]))}
  <p>K = ${sumI2h2.toFixed(3)} &divide; ${sumI2.toFixed(4)} = <b>${KEX.toFixed(2)}</b>. The next standard rating is <b>K-${KPICK}</b>.</p>` },
    { id: 'ratings', h2: 'K-4, K-13 and the other ratings', html: `
  ${tbl(['Rating', 'Typical load'], [
    ['K-1', 'Linear loads: motors without drives, resistance heating, incandescent lighting'],
    ['K-4', 'Mixed commercial loads with some electronic equipment and lighting ballasts or drivers'],
    ['K-9', 'Higher share of electronic load'],
    ['K-13', 'Loads dominated by single-phase switch-mode power supplies: older computer rooms, call centres, schools'],
    ['K-20 and above', 'Heavily nonlinear loads, such as large drive systems or test equipment'],
  ])}
  <p>The table is a guide only. The K-factor of an actual installation is best measured with a power quality analyser at the panel. Modern IT power supplies with active power factor correction draw far less harmonic current than the supplies these rules of thumb were written for, so a measured K-factor in a new data hall is often well below 13.</p>` },
    { id: 'how-built', h2: 'How a K-rated transformer differs', html: `
  <ul>
    <li><b>Windings</b> built from smaller parallel conductors or foil to limit eddy-current loss.</li>
    <li><b>Lower core flux density</b>, so the core runs cooler.</li>
    <li><b>Neutral terminal</b> rated for 200% of phase current, because triplen harmonics add in the neutral.</li>
    <li>Often an <b>electrostatic shield</b> between windings.</li>
  </ul>
  <p>The alternative to a K-rated unit is to derate a standard transformer for the harmonic load, using the method in IEEE C57.110, or to use a harmonic mitigating (phase-shifting) transformer that cancels some harmonics instead of just tolerating them. See <a class="inline" href="/guide-harmonics-ieee-519.html">harmonics and IEEE 519</a>.</p>
  <p>Do not confuse the UL K-factor with &ldquo;factor K&rdquo; used in European practice (BS 7821, IEC 61378), which is a derating factor for a standard transformer and a different number.</p>` },
  ],
  faq: [
    ['What is a K-factor transformer?', 'A transformer designed and listed to supply loads that draw harmonic current, such as computers and drives, at its full rating without overheating. The K number states how much harmonic heating it can tolerate.'],
    ['How do you calculate K-factor?', 'Square each harmonic current, multiply by the square of its harmonic number, add the results, and divide by the sum of the squared currents. A load with no harmonics has K = 1.'],
    ['What is the difference between K-4 and K-13?', 'K-13 is built to tolerate more than three times the harmonic heating of K-4. K-4 suits mixed commercial loads; K-13 was the usual choice for rooms full of computer power supplies.'],
    ['Do I need a K-rated transformer?', 'If the load is mostly electronic and its measured K-factor is above about 4, a K-rated or harmonic mitigating transformer, or a standard transformer derated per IEEE C57.110, is the safe choice. Measure before paying for a high K rating.'],
  ],
},

'derating': {
  date: '2026-11-29',
  title: 'Derating: Meaning, Derating Factors and Conductor Derating Tables',
  desc: 'What derating means, how derating factors work, the NEC adjustment factors for more than three conductors and the ambient temperature correction factors, with a worked example.',
  sections: [
    { id: 'conductors', h2: 'Derating conductors: the two NEC factors', html: `
  <p>A conductor&rsquo;s table ampacity assumes no more than three current-carrying conductors together and a 30&deg;C (86&deg;F) ambient. Two factors reduce it when conditions are worse, and they multiply.</p>
  ${tbl(['Current-carrying conductors', 'Adjustment factor'], [['4 to 6', '80%'], ['7 to 9', '70%'], ['10 to 20', '50%'], ['21 to 30', '45%'], ['31 to 40', '40%'], ['41 and above', '35%']], 'More than three current-carrying conductors in a raceway or cable, NEC 310.15(C)(1)')}
  ${tbl(['Ambient', '75&deg;C conductor', '90&deg;C conductor'], [['31 to 35&deg;C', '0.94', '0.96'], ['36 to 40&deg;C', '0.88', '0.91'], ['41 to 45&deg;C', '0.82', '0.87'], ['46 to 50&deg;C', '0.75', '0.82']], 'Ambient temperature correction, 30&deg;C base, NEC 310.15(B)(1)')}
  <p>Neutrals that carry only unbalanced current do not count as current-carrying, but a neutral serving mostly nonlinear load, such as IT power supplies, does. See <a class="inline" href="/guide-cable-ampacity-derating.html">cable ampacity derating</a>.</p>` },
    { id: 'worked-example', h2: 'Worked example', html: `
  <p>3/0 AWG copper THHN, six current-carrying conductors in one conduit, 40&deg;C ambient, 75&deg;C terminations.</p>
  <ul>
    <li>Start from the 90&deg;C column: 225 A.</li>
    <li>Adjust for six conductors: 225 &times; 0.80 = 180 A.</li>
    <li>Correct for 40&deg;C: 180 &times; 0.91 = <b>163.8 A</b>.</li>
    <li>Check against the 75&deg;C termination limit, 200 A: the derated 163.8 A is lower, so it governs.</li>
  </ul>
  <p>The conductor can carry 163.8 A in these conditions. The <a class="inline" href="/calculators/wire-size.html">wire size calculator</a> does both checks.</p>` },
    { id: 'equipment', h2: 'Derating equipment', html: `
  ${tbl(['Equipment', 'Derated for', 'Where the figures come from'], [
    ['Transformers, switchgear', 'Altitude above about 1,000 m (3,300 ft), high ambient', 'IEEE and IEC standards and the manufacturer'],
    ['Circuit breakers', 'Ambient above the calibration temperature, usually 40&deg;C', 'Manufacturer&rsquo;s temperature curves'],
    ['Generators', 'Altitude and inlet air temperature', 'Manufacturer&rsquo;s derate tables'],
    ['Solar modules and inverters', 'Cell and ambient temperature', 'Module temperature coefficients and inverter curves'],
    ['Batteries', 'Temperature and discharge rate', 'Manufacturer&rsquo;s capacity tables'],
    ['Motors', 'Voltage unbalance, altitude, ambient', 'NEMA MG 1'],
  ])}
  <p>Thin air cools less and insulates less, which is why altitude appears so often. Above roughly 1,000 m most electrical equipment loses some current rating, some dielectric strength, or both.</p>` },
  ],
  faq: [
    ['What does derating mean?', 'Operating a component below its nameplate rating because conditions are harsher than those it was rated for: higher temperature, more conductors bundled together, higher altitude, or harmonic current.'],
    ['What is a derating factor?', 'The multiplier applied to a rating to allow for those conditions. A 0.80 adjustment factor on a 225 A conductor gives 180 A.'],
    ['How do you derate wire for more than three conductors?', 'Multiply the table ampacity by 80% for 4 to 6 current-carrying conductors, 70% for 7 to 9, 50% for 10 to 20, and lower beyond that, per NEC 310.15(C)(1). Apply the ambient correction as well if the temperature is above 30&deg;C.'],
    ['Can you use the 90°C column for derating?', 'Yes, as the starting value for derating 90&deg;C-rated conductors such as THHN. The result must still not exceed the ampacity in the column matching the lowest-rated termination, usually 75&deg;C.'],
  ],
},

'gsu': {
  date: '2026-11-29',
  title: 'GSU Transformer (Generator Step-Up): How It Works and What to Specify',
  desc: 'What a generator step-up (GSU) transformer is, its delta-wye connection, impedance and cooling, how it differs from pad-mount and substation transformers, and what to specify.',
  sections: [
    { id: 'how-it-works', h2: 'How a GSU fits into a plant', html: `
  <p>A generator produces power at a voltage set by its design, commonly 13.8 to 25 kV for large machines. Transmission runs at 115 kV and above. The GSU sits between them, rated to match its generator, and it runs at or near full load for as long as the generator does.</p>
  <p>In solar, wind and battery plants the same role is played by the <b>main power transformer</b> in the collector substation, which steps the 34.5 kV collector system up to transmission voltage. Small pad-mounted transformers at each inverter do the first step up from low voltage. See <a class="inline" href="/drawings/solar-plant-single-line.html">the solar plant single-line</a>.</p>` },
    { id: 'design', h2: 'Design features', html: `
  ${tbl(['Feature', 'Typical choice', 'Why'], [
    ['Connection', 'Delta on the generator side, grounded wye on the high-voltage side (for example YNd1 or YNd11)', 'The delta blocks zero-sequence current, so a ground fault on the transmission side does not feed the generator, and triplen harmonics stay inside the delta'],
    ['Impedance', 'Higher than a distribution transformer, commonly around 8 to 15%', 'Limits the fault current the generator and grid feed into each other'],
    ['Cooling', 'Oil-immersed with fans and often pumps: ONAN/ONAF or OFAF stages', 'Continuous high loading'],
    ['Taps', 'Often off-circuit taps, with the generator&rsquo;s voltage regulator controlling voltage', 'Fewer moving parts; on-load tap changers are used where the grid requires'],
    ['Construction', 'Very large ratings as three single-phase units, sometimes with a spare', 'Shipping limits and faster replacement'],
  ])}
  <p>Because a GSU carries near-rated load continuously, its load losses cost real money over its life and are usually capitalized in the bid evaluation. See <a class="inline" href="/guide-how-to-compare-equipment-bids.html">how to compare equipment bids</a>.</p>` },
    { id: 'vs-others', h2: 'GSU vs. pad-mount vs. substation transformer', html: `
  ${tbl(['', 'GSU', 'Substation (step-down)', 'Pad-mount'], [
    ['Power flow', 'Generator to grid', 'Grid to distribution', 'Distribution to load, or inverter to collector'],
    ['Typical rating', 'Tens to hundreds of MVA', 'Several to tens of MVA', 'Up to a few MVA'],
    ['Loading', 'Near full load whenever the generator runs', 'Varies with demand', 'Varies with load or irradiance'],
    ['Low-voltage winding', 'Delta, connected to the generator', 'Usually wye, grounded', 'Delta or wye to suit'],
    ['Protection emphasis', 'Overexcitation (V/Hz), differential, sudden pressure', 'Differential, overcurrent', 'Fuses, overcurrent'],
  ])}
  <p>More in <a class="inline" href="/guide-pad-mount-vs-gsu-transformers.html">pad-mount vs. GSU transformers</a>.</p>` },
    { id: 'specifying', h2: 'What to specify', html: `
  <ul>
    <li>MVA rating at each cooling stage, and the generator rating it must match, including any uprate.</li>
    <li>Voltages, the tap range and whether taps are off-circuit or on-load.</li>
    <li>Vector group and the grounding of the high-voltage neutral.</li>
    <li>Impedance with tolerance, set with the system study.</li>
    <li>Guaranteed no-load and load losses, and the loss evaluation factors.</li>
    <li>BIL for each winding, sound level, and the overexcitation capability.</li>
    <li>Monitoring: dissolved gas, temperature and bushing monitoring.</li>
    <li>Shipping limits on weight and dimensions for the route to site. GSUs are among the longest-lead items on a project; see <a class="inline" href="/guide-transformer-lead-times.html">transformer lead times</a>.</li>
  </ul>` },
  ],
  faq: [
    ['What is a GSU transformer?', 'A generator step-up transformer: the transformer that raises a power plant generator&rsquo;s output voltage to the transmission voltage of the grid it connects to.'],
    ['Why is the generator side of a GSU connected in delta?', 'The delta winding blocks zero-sequence current, isolating the generator from ground faults on the transmission system, and keeps third-harmonic currents circulating inside the transformer.'],
    ['What is the difference between a GSU and a step-up transformer?', 'A GSU is a step-up transformer dedicated to a generator. The term emphasizes its duty: matched to one machine, loaded continuously, with protection for conditions such as overexcitation during start-up.'],
    ['What is the typical impedance of a GSU transformer?', 'Commonly around 8 to 15%, higher than distribution transformers, to limit fault current. The value is set by the system studies for the plant.'],
  ],
},
};
