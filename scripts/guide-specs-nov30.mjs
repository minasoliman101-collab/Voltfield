/* Guides for searches Search Console showed the site appearing for with no page
 * that answered them (28 days to 2026-11-27): "liquid to air sidecar" (117
 * impressions at position 52) and "dry type vs liquid filled transformer" (54
 * at position 51). Imported by gen-guides.mjs. */
const DATE = '2026-11-30';

export const NOV30 = [
{
  slug: 'guide-liquid-to-air-cdu',
  date: DATE,
  eyebrow: 'Data center cooling',
  crumb: 'Liquid-to-Air CDUs',
  h1: 'Liquid-to-Air CDUs (Sidecar Coolers): How They Work and When to Use One',
  title: 'Liquid-to-Air CDU (Sidecar) Explained',
  headline: 'Liquid-to-Air CDUs and Sidecar Coolers: Liquid Cooling Without Facility Water',
  dek: 'A liquid-to-air coolant distribution unit lets you run direct-to-chip liquid-cooled racks in a hall that has no facility water loop. It is the quickest way to get liquid cooling into an air-cooled room, and the heat still ends up in the room air.',
  description: 'What a liquid-to-air CDU (sidecar cooler) is, how it differs from a liquid-to-liquid CDU and a rear-door heat exchanger, how to size one, and when it is the right choice for liquid-cooled racks.',
  ogDesc: 'Liquid cooling without facility water: how sidecar CDUs work, how to size them, and where the heat really goes.',
  keywords: 'liquid to air CDU, sidecar CDU, liquid to air sidecar, rack sidecar cooler, coolant distribution unit, direct to chip cooling, liquid to liquid CDU, TCS loop',
  photo: { src: 'images/parts/dc-coolant-distribution-units-cdu', alt: 'A coolant distribution unit', caption: 'Coolant distribution unit (illustration)' },
  takeaways: [
    'A CDU pumps coolant through the cold plates in liquid-cooled servers and rejects the heat somewhere else. A liquid-to-air CDU rejects it to the room air through a coil and fans; a liquid-to-liquid CDU rejects it to a facility water loop.',
    'A "sidecar" is a liquid-to-air CDU that stands in a rack position beside the IT racks it serves.',
    'It needs no facility water, which is why it is the usual way to add liquid-cooled racks to an existing air-cooled hall.',
    'The heat still goes into the room. The room&rsquo;s air cooling has to absorb it, and the CDU&rsquo;s fans and the extra rack position are the price.',
  ],
  sections: [
    { id: 'what-a-cdu-does', h2: 'What a CDU does', html: `
  <p><b>A coolant distribution unit (CDU) circulates coolant through the cold plates mounted on the processors and accelerators in liquid-cooled servers, and moves the heat it collects to somewhere it can be rejected.</b> The loop through the servers is called the technology cooling system (TCS) loop, a term from ASHRAE TC 9.9. The CDU keeps that loop clean, at a controlled temperature and pressure, and separate from whatever carries the heat away.</p>
  <p>CDUs differ mainly in where they send that heat:</p>
  <table class="reftable">
    <tr><th scope="col">Type</th><th scope="col">Rejects heat to</th><th scope="col">Needs</th></tr>
    <tr><td><b>Liquid-to-liquid</b></td><td>A facility water loop, through a plate heat exchanger</td><td>Facility water (chilled or warm water) piped to the row</td></tr>
    <tr><td><b>Liquid-to-air</b></td><td>The room air, through a finned coil and fans</td><td>Power, and room cooling with spare capacity</td></tr>
  </table>
  <p>A liquid-to-liquid CDU can sit at the end of a row or in a mechanical room and serve many racks. A liquid-to-air unit is usually rack-sized and serves the racks next to it, which is where the name <b>sidecar</b> comes from.</p>` },
    { id: 'how-it-works', h2: 'How a sidecar works', html: `
  <p>Warm coolant returns from the servers&rsquo; cold plates to the sidecar. Pumps, usually duplicated so one can fail, push it through a large coil. Fans draw room air across the coil, the coolant gives up its heat, and the cooled coolant goes back to the servers. The air leaving the sidecar is warmer than the air entering it, and it goes into the hot aisle like any other rack exhaust.</p>
  <p>The coolant is commonly water with a propylene glycol mix, such as PG25, for corrosion and biological control. The unit carries controls for flow, temperature and pressure, filtration, an expansion tank, and leak detection, and it normally reports alarms to the facility monitoring system.</p>` },
    { id: 'where-the-heat-goes', h2: 'Where the heat actually goes', html: `
  <p>This is the point most often missed. A liquid-to-air CDU moves heat from the chip into the coolant efficiently, but it then puts all of that heat into the room air. Nothing leaves the building through the CDU. The room&rsquo;s existing air cooling, the CRAHs, CRACs or fan walls, has to remove it, along with the share of server heat that cold plates do not capture (memory, storage, power supplies), which still leaves through the server fans.</p>
  <p>So a sidecar does not reduce the room&rsquo;s cooling load. What it changes is where the heat is concentrated: a rack that would be impossible to air-cool becomes a rack plus a sidecar whose combined heat the room can handle. The air-side check is the same as for any rack, using the <a class="inline" href="calculators/airflow-cfm.html">airflow calculator</a>.</p>` },
    { id: 'sizing', h2: 'Sizing one', html: `
  <ul>
    <li><b>Heat to liquid.</b> Start with the heat the cold plates capture, not the rack&rsquo;s total power. The share depends on the server design; the manufacturer states it. The rest is air heat and is handled by the room as usual.</li>
    <li><b>Capacity at your room conditions.</b> A liquid-to-air CDU&rsquo;s capacity depends on the temperature of the air entering its coil. Ask for the rating at your actual cold-aisle temperature, not at a favorable test condition.</li>
    <li><b>Coolant temperature and flow.</b> The server maker specifies the supply temperature and flow per server. Check the CDU can deliver both at the full load. Flow from heat and temperature rise is worked out in the <a class="inline" href="calculators/chilled-water-flow.html">chilled water flow calculator</a>; a glycol mix needs somewhat more flow than plain water for the same heat.</li>
    <li><b>Redundancy.</b> Pumps and fans are commonly N+1 within the unit. Decide whether one sidecar failing may take its racks down, or whether racks are served by two.</li>
    <li><b>Power and space.</b> The sidecar takes a rack position and needs its own power feed, usually from both A and B paths.</li>
  </ul>
  <p>Unit capacities run from a few tens of kilowatts to over a hundred per unit, depending on the design and the room air temperature. The manufacturer&rsquo;s rating at your conditions is the number to use.</p>` },
    { id: 'when-to-use', h2: 'When a sidecar is the right choice', html: `
  <table class="reftable">
    <tr><th scope="col">Situation</th><th scope="col">Usual choice</th></tr>
    <tr><td>A few liquid-cooled racks in an existing air-cooled hall</td><td>Liquid-to-air sidecars</td></tr>
    <tr><td>A pilot or proof of concept</td><td>Liquid-to-air sidecars</td></tr>
    <tr><td>Many liquid-cooled racks, or a new build</td><td>Liquid-to-liquid CDUs on a facility water loop</td></tr>
    <tr><td>Rack heat high enough that the room air cannot absorb it</td><td>Liquid-to-liquid; the heat must leave by water</td></tr>
    <tr><td>Air-cooled racks that are too dense for the room</td><td>Rear-door heat exchangers (these cool rack exhaust air, not cold plates)</td></tr>
  </table>
  <p>The longer-term direction for high-density halls is facility water to the rows. Sidecars are how sites bridge to that, or serve a small number of racks where it will never be worth it. See <a class="inline" href="guide-liquid-vs-air-cooling.html">liquid vs. air cooling</a> for the wider comparison.</p>` },
    { id: 'common-mistakes', h2: 'Common mistakes', html: `
  <ul>
    <li><b>Treating a sidecar as extra cooling capacity.</b> It moves heat into the room; it does not remove it.</li>
    <li><b>Using the rating at a cool test condition</b> when the cold aisle runs warmer.</li>
    <li><b>Sizing the sidecar for total rack power</b> instead of the heat the cold plates actually capture, or forgetting the air heat that remains.</li>
    <li><b>A single power feed</b> to a unit that keeps several racks alive.</li>
    <li><b>Skipping coolant quality.</b> Filtration, fluid chemistry and leak detection are part of the system, not options.</li>
  </ul>` },
  ],
  faqs: [
    { q: 'What is a liquid-to-air CDU?', a: 'A coolant distribution unit that pumps coolant through the cold plates in liquid-cooled servers and rejects the heat to the room air through a coil and fans, so it needs no facility water connection.' },
    { q: 'What is a sidecar CDU?', a: 'A liquid-to-air CDU built to stand in a rack position next to the IT racks it serves. It is the common way to add a small number of liquid-cooled racks to an air-cooled data hall.' },
    { q: 'Does a liquid-to-air CDU need chilled water?', a: 'No. It rejects heat to the room air. The room&rsquo;s air cooling, which may itself use chilled water, then has to remove that heat.' },
    { q: 'What is the difference between a liquid-to-air and a liquid-to-liquid CDU?', a: 'A liquid-to-liquid CDU transfers the heat to a facility water loop through a heat exchanger, so the heat leaves the room by water. A liquid-to-air CDU puts the heat into the room air, so the room cooling has to handle it.' },
  ],
  nextIntro: 'The airflow and water flow behind these checks are in the calculators below. The cooling units that remove the heat from the room are compared in <a class="inline" href="guide-crac-vs-crah.html">CRAC vs. CRAH</a>.',
  calcs: [
    ['calculators/airflow-cfm.html', 'Airflow (CFM) Calculator', 'Air needed to carry a heat load at a temperature rise.'],
    ['calculators/chilled-water-flow.html', 'Chilled Water Flow Calculator', 'Flow from heat load and temperature difference.'],
    ['calculators/pue.html', 'PUE Calculator', 'Facility overhead and its yearly cost.'],
  ],
  guides: [
    ['guide-liquid-vs-air-cooling.html', 'Liquid vs. Air Cooling'],
    ['guide-crac-vs-crah.html', 'CRAC vs. CRAH'],
    ['guide-hot-aisle-vs-cold-aisle-containment.html', 'Hot Aisle vs. Cold Aisle Containment'],
    ['guide-rack-power-density.html', 'Rack Power Density'],
  ],
  covers: 'What a coolant distribution unit does, liquid-to-air and liquid-to-liquid types, how a rack sidecar works, where its heat goes, how to size one, and when it is the right choice compared with facility water and rear-door heat exchangers.',
  basedOn: ['ASHRAE TC 9.9 &mdash; liquid cooling guidelines for datacom equipment, including the TCS and FWS loop terminology', 'Open Compute Project &mdash; advanced cooling solutions work on coolant distribution units', 'Manufacturer documentation for rack-mounted liquid-to-air CDUs'],
  notThis: 'A cooling design or a CDU selection. Capacities depend on the unit, the coolant, the server design and the room conditions, and come from the manufacturer.',
},
{
  slug: 'guide-dry-type-vs-liquid-filled-transformers',
  date: DATE,
  eyebrow: 'Transformers',
  crumb: 'Dry-Type vs. Liquid-Filled Transformers',
  h1: 'Dry-Type vs. Liquid-Filled Transformers: Differences and How to Choose',
  title: 'Dry-Type vs. Liquid-Filled Transformers',
  headline: 'Dry-Type vs. Liquid-Filled Transformers: Fire Safety, Losses, Size and Where Each Belongs',
  dek: 'The choice usually comes down to where the transformer goes. Dry-type units can sit inside a building with little more than clearance; liquid-filled units are smaller, more efficient and more tolerant of overload, but the liquid brings fire and containment rules with it.',
  description: 'Dry-type vs. liquid-filled transformers compared: construction, cast resin and VPI, mineral oil and ester fluids, efficiency, overload, fire safety and NEC Article 450 rules, and how to choose.',
  ogDesc: 'Cast resin and VPI against oil and ester: losses, overload, size, fire rules and where each type belongs.',
  keywords: 'dry type vs liquid filled transformer, dry type transformer, liquid filled transformer, cast resin transformer, VPI transformer, oil filled transformer, natural ester transformer, NEC 450',
  photo: { src: 'images/parts/dc-dry-type-cast-resin-transformers', alt: 'A dry-type cast-resin transformer', caption: 'Dry-type transformer (illustration)' },
  takeaways: [
    'A dry-type transformer is cooled by air and insulated with solid materials. A liquid-filled one sits in a tank of oil or another dielectric fluid that both insulates and cools.',
    'Dry-type units are the usual choice indoors, because there is no liquid to contain or to burn.',
    'Liquid-filled units are generally smaller, more efficient and better at carrying short overloads, and they usually last longer. They are the usual choice outdoors and at higher ratings.',
    'Less-flammable fluids such as natural esters relax the fire rules for liquid-filled units and allow some of them indoors without a vault.',
  ],
  sections: [
    { id: 'how-they-differ', h2: 'How they differ', html: `
  <p><b>Both types do the same job. The difference is how the windings are insulated and cooled.</b> In a <b>liquid-filled</b> transformer the core and windings sit in a sealed tank of dielectric fluid. The fluid insulates the windings and carries heat to radiators on the tank, where it is lost to the air. In a <b>dry-type</b> transformer the windings are insulated with solid materials and cooled directly by air passing over them, sometimes helped by fans.</p>
  <p>Dry-type construction comes in two main forms. <b>Vacuum pressure impregnated (VPI)</b> windings are coated with varnish or resin under vacuum. <b>Cast resin</b> (cast coil) windings are fully encapsulated in epoxy, which makes them more resistant to moisture, dust and contamination, at a higher cost.</p>
  <p>Liquid-filled units use <b>mineral oil</b>, or a <b>less-flammable fluid</b> such as a natural ester (made from vegetable oil) or silicone, with a much higher fire point.</p>` },
    { id: 'comparison', h2: 'Side by side', html: `
  <table class="reftable">
    <tr><th scope="col"></th><th scope="col">Dry-type</th><th scope="col">Liquid-filled</th></tr>
    <tr><td><b>Typical location</b></td><td>Indoors: electrical rooms, data halls, near loads</td><td>Outdoors on a pad or in a substation; indoors in a vault or with less-flammable fluid</td></tr>
    <tr><td><b>Fire and containment</b></td><td>No liquid; low fire risk</td><td>Liquid must be contained; fire separation or a vault may be required</td></tr>
    <tr><td><b>Size and weight for the rating</b></td><td>Larger</td><td>Smaller</td></tr>
    <tr><td><b>Efficiency</b></td><td>Generally higher losses</td><td>Generally lower losses</td></tr>
    <tr><td><b>Overload capability</b></td><td>Limited</td><td>Better: the fluid&rsquo;s thermal mass absorbs short overloads</td></tr>
    <tr><td><b>Sound</b></td><td>Often louder</td><td>Often quieter</td></tr>
    <tr><td><b>Maintenance</b></td><td>Cleaning, connection checks</td><td>Fluid sampling and testing, gaskets, gauges</td></tr>
    <tr><td><b>Temperature rise ratings</b></td><td>80, 115 or 150&deg;C rise</td><td>55 or 65&deg;C rise</td></tr>
    <tr><td><b>Standards (US)</b></td><td>IEEE C57.12.01</td><td>IEEE C57.12.00</td></tr>
  </table>
  <p>A lower temperature-rise rating on a dry-type unit, 80&deg;C instead of 150&deg;C, means the windings run cooler at full load, with lower losses and longer life, at a higher price. See <a class="inline" href="guide-transformer-nameplate.html">how to read a transformer nameplate</a>.</p>` },
    { id: 'fire-rules', h2: 'Fire rules: NEC Article 450', html: `
  <p>Where a transformer may be installed is where the two types part company. NEC Article 450 sets the rules for each kind of insulation:</p>
  <ul>
    <li><b>Dry-type</b> transformers indoors need clearance from combustible material, and larger or higher-voltage units need a fire-resistant room. They are the simplest to place inside a building.</li>
    <li><b>Less-flammable liquid-insulated</b> transformers can be installed indoors in some cases without a vault, subject to the conditions in 450.23, such as listing, liquid confinement and automatic fire suppression.</li>
    <li><b>Oil-insulated</b> transformers installed indoors generally have to be in a vault (450.26), with limited exceptions. Outdoors, they need separation from buildings and openings.</li>
  </ul>
  <p>Insurers, often working from FM Global data sheets, and local fire codes can add requirements on top of the NEC. Check them early: the room or pad the transformer needs can decide the choice on its own.</p>` },
    { id: 'how-to-choose', h2: 'How to choose', html: `
  <ul>
    <li><b>Inside an occupied building, close to the loads:</b> dry-type, or less-flammable liquid-filled where a vault is not wanted and the extra efficiency matters.</li>
    <li><b>Outdoors, on a pad or in a substation:</b> liquid-filled. It is smaller, more efficient and better at overload.</li>
    <li><b>Harsh environments</b> with moisture, dust or chemicals: cast resin dry-type, or a sealed liquid-filled unit.</li>
    <li><b>Loads that run near rating for long periods:</b> compare losses. Over decades the energy cost can outweigh the price difference; see <a class="inline" href="guide-how-to-compare-equipment-bids.html">how to compare equipment bids</a>.</li>
    <li><b>Harmonic-rich loads:</b> either type can be built K-rated. See <a class="inline" href="glossary/k-factor.html">K-factor transformers</a>.</li>
  </ul>
  <p>In a typical data center campus, liquid-filled pad-mounted transformers step utility voltage down outdoors, and dry-type units serve distribution inside the building. See <a class="inline" href="guide-pad-mount-vs-gsu-transformers.html">pad-mount vs. GSU transformers</a>.</p>` },
    { id: 'common-mistakes', h2: 'Common mistakes', html: `
  <ul>
    <li><b>Choosing dry-type for an outdoor pad</b> without an enclosure rated for the environment.</li>
    <li><b>Placing a mineral-oil unit indoors</b> without allowing for the vault the code requires.</li>
    <li><b>Comparing purchase price alone</b> and ignoring losses over the service life.</li>
    <li><b>Assuming a dry-type unit can carry the same overload</b> as a liquid-filled one of the same rating.</li>
    <li><b>Forgetting sound</b> in a building where people work near the transformer.</li>
  </ul>` },
  ],
  faqs: [
    { q: 'What is the difference between a dry-type and a liquid-filled transformer?', a: 'A dry-type transformer is insulated with solid materials and cooled by air. A liquid-filled transformer sits in a tank of oil or another dielectric fluid that insulates and cools it. Dry-type units suit indoor locations; liquid-filled units are smaller, more efficient and better at overload.' },
    { q: 'Can a liquid-filled transformer be installed indoors?', a: 'Yes, under conditions. Under NEC Article 450, oil-insulated transformers indoors generally need a vault, while transformers filled with a listed less-flammable liquid can be installed indoors without one when the conditions in 450.23 are met.' },
    { q: 'Which is more efficient, dry-type or liquid-filled?', a: 'Liquid-filled transformers generally have lower losses for the same rating. Dry-type units with a lower temperature-rise rating narrow the gap at a higher price.' },
    { q: 'What is a cast resin transformer?', a: 'A dry-type transformer whose windings are fully encapsulated in epoxy resin, which protects them from moisture, dust and contamination. It costs more than a VPI dry-type unit and suits harsh or damp locations.' },
  ],
  nextIntro: 'Once the type is chosen, size it and check its fault current with the calculators below.',
  calcs: [
    ['calculators/transformer-sizing.html', 'Transformer Sizing Calculator', 'kVA for a load, to the next standard rating.'],
    ['calculators/kva-to-amps.html', 'kVA to Amps Calculator', 'Full-load amps on either winding.'],
    ['calculators/fault-current.html', 'Fault Current Calculator', 'Available fault current from kVA and impedance.'],
  ],
  guides: [
    ['guide-transformer-nameplate.html', 'How to Read a Transformer Nameplate'],
    ['guide-pad-mount-vs-gsu-transformers.html', 'Pad-Mount vs. GSU Transformers'],
    ['guide-transformer-impedance.html', 'Transformer Impedance'],
    ['guide-how-to-compare-equipment-bids.html', 'How to Compare Equipment Bids'],
  ],
  covers: 'Construction of dry-type (VPI and cast resin) and liquid-filled (mineral oil, natural ester, silicone) transformers, a side-by-side comparison, the NEC Article 450 installation rules for each, and how to choose between them.',
  basedOn: ['IEEE C57.12.00 and C57.12.01 &mdash; general requirements for liquid-immersed and dry-type transformers', 'NFPA 70 (NEC), Article 450 &mdash; transformers and transformer vaults', 'IEC 60076-11 &mdash; dry-type power transformers', 'FM Global property loss prevention data sheets on transformers'],
  notThis: 'An installation design or a code interpretation for a particular site. Placement rules depend on the adopted code edition, the fluid listing, local fire codes and the insurer.',
},
{
  slug: 'guide-commissioning-levels',
  date: DATE,
  eyebrow: 'Data center commissioning',
  crumb: 'Commissioning Levels L1 to L5',
  h1: 'Data Center Commissioning Levels L1 to L5, Explained',
  title: 'Data Center Commissioning Levels (L1 to L5)',
  headline: 'Commissioning Levels 1 to 5: From the Factory Test to Integrated Systems Testing',
  dek: 'Data center commissioning is usually run in five levels, each one a gate for the next: factory testing, delivery and installation, pre-functional checks and start-up, functional testing of each system, and finally integrated testing of everything together under failure.',
  description: 'Data center commissioning levels explained: L1 factory testing, L2 delivery and installation, L3 pre-functional checks and start-up, L4 functional performance testing and L5 integrated systems testing.',
  ogDesc: 'What happens at each commissioning level, who runs it, what it proves and what has to be finished before the next one starts.',
  keywords: 'commissioning levels, data center commissioning, level 1 to level 5 commissioning, L5 integrated systems test, IST, functional performance test, pre-functional checklist, commissioning agent',
  photo: null,
  takeaways: [
    'Level 1 is the factory acceptance test; Level 2 is delivery, receipt and installation; Level 3 is pre-functional checks and start-up; Level 4 is functional testing of each system; Level 5 is integrated systems testing of the whole facility.',
    'Each level is a gate. Equipment should not move to the next level with open issues from the last one.',
    'Level 5 tests the facility the way it will fail: utility loss, equipment failures and maintenance modes, with the data halls loaded by load banks.',
    'The exact definitions vary between owners and commissioning firms. Agree them in the commissioning plan before the project starts.',
  ],
  sections: [
    { id: 'what-commissioning-is', h2: 'What commissioning is for', html: `
  <p><b>Commissioning is the process of proving that a facility does what its owner asked for, by testing it against the design intent before it is handed over.</b> In a data center that means proving that the power and cooling systems carry the load, switch between sources, and survive the failures and maintenance activities the design says they will, before any customer equipment depends on them.</p>
  <p>The process is led by a commissioning agent or authority, often independent of the contractors, working from the owner&rsquo;s project requirements and the design team&rsquo;s basis of design. ASHRAE Guideline 0 and Standard 202 describe the general process. Data center projects add the leveled structure below, because the systems are tested in a sequence where each step depends on the last.</p>` },
    { id: 'the-five-levels', h2: 'The five levels', html: `
  <table class="reftable">
    <tr><th scope="col">Level</th><th scope="col">What happens</th><th scope="col">Led by</th><th scope="col">Typical evidence</th></tr>
    <tr><td><b>L1 &mdash; Factory testing</b></td><td>Major equipment is tested at the manufacturer against the specification before it ships</td><td>Manufacturer, witnessed by owner or agent</td><td>Factory test reports, witnessed test records, release for shipment</td></tr>
    <tr><td><b>L2 &mdash; Delivery and installation</b></td><td>Equipment is received, inspected for damage and checked against submittals; installation is inspected</td><td>Contractor, verified by agent</td><td>Receiving inspection, installation checklists, photographs</td></tr>
    <tr><td><b>L3 &mdash; Pre-functional and start-up</b></td><td>Pre-functional checklists, electrical acceptance tests, manufacturer start-up and energization</td><td>Contractor and manufacturers, spot-checked by agent</td><td>Completed pre-functional checklists, acceptance test reports, start-up reports</td></tr>
    <tr><td><b>L4 &mdash; Functional performance testing</b></td><td>Each system is tested through all its operating modes on its own: UPS transfers, generator load tests, transfer switch operations, cooling sequences</td><td>Commissioning agent, with contractors operating</td><td>Executed test scripts with recorded results</td></tr>
    <tr><td><b>L5 &mdash; Integrated systems testing</b></td><td>All systems together, at design load, through utility failure, equipment failures and maintenance scenarios</td><td>Commissioning agent, with owner and operations staff</td><td>Integrated test report, trend data, final commissioning report</td></tr>
  </table>
  <p>Some owners add a Level 0 for design review, and some split Level 2 or Level 3 differently. What matters is that the commissioning plan defines each level, its entry and exit criteria, and who signs it off.</p>` },
    { id: 'levels-1-to-3', h2: 'Levels 1 to 3: getting to energization', html: `
  <p>The first three levels are about the equipment itself. <b>Level 1</b> catches manufacturing problems while they can still be fixed in the factory; it is covered in <a class="inline" href="guide-fat-vs-sat.html">FAT vs. SAT</a>. <b>Level 2</b> catches shipping damage and installation errors before anything is energized, and the receiving checks are in the <a class="inline" href="templates/proof-of-delivery.html">proof of delivery template</a>.</p>
  <p><b>Level 3</b> is where most of the paperwork is. Each piece of equipment gets a pre-functional checklist covering installation, connections and the tests needed to start it safely, the electrical gear gets its acceptance tests, and the manufacturers start up their equipment. A system is ready for Level 4 when every checklist line is complete and every issue is closed. Checklists for <a class="inline" href="templates/transformer-prefunctional-checklist.html">transformers</a>, <a class="inline" href="templates/switchgear-prefunctional-checklist.html">switchgear</a>, <a class="inline" href="templates/ups-prefunctional-checklist.html">UPS systems</a> and <a class="inline" href="templates/generator-prefunctional-checklist.html">generators</a> are free to download.</p>` },
    { id: 'level-4', h2: 'Level 4: each system on its own', html: `
  <p>Functional performance testing proves that each system does everything its sequence of operation says it will. The agent writes a test script for each system, step by step, with the expected result for each step, and the contractors operate the equipment while the agent records what actually happens.</p>
  <ul>
    <li><b>Generators:</b> start on loss of utility, accept load in the designed steps, run on a load bank for the specified time, and shut down and cool down correctly.</li>
    <li><b>Transfer switches:</b> transfer and retransfer with the right time delays, in every mode, including test and bypass.</li>
    <li><b>UPS systems:</b> transfers to battery, to static bypass and to maintenance bypass, battery runtime under load, and alarms to the monitoring system.</li>
    <li><b>Switchgear and protection:</b> breaker operations, interlocks, automatic throw-over schemes and trips from the protective relays.</li>
    <li><b>Cooling:</b> each unit and plant sequence, including restart after a power loss and failover between redundant units.</li>
  </ul>` },
    { id: 'level-5', h2: 'Level 5: integrated systems testing', html: `
  <p>Integrated systems testing proves the facility works as a whole. Load banks are placed in the data halls to draw the design IT load and produce the matching heat, and then the facility is put through the events it was designed to survive:</p>
  <ul>
    <li>loss of utility, with generators starting, transfer switches operating, UPS systems carrying the load and cooling restarting, and the reverse when utility returns;</li>
    <li>failure of a single component or path, to prove the redundancy claimed, such as N+1 or 2N (see <a class="inline" href="guide-n-plus-1-vs-2n-redundancy.html">N+1 vs. 2N</a>);</li>
    <li>maintenance scenarios, taking each component out of service as operations will, to prove concurrent maintainability where the design claims it (see <a class="inline" href="guide-uptime-institute-tiers.html">Uptime Institute tiers</a>);</li>
    <li>temperature and humidity in the halls held within limits throughout, with trend data recorded.</li>
  </ul>
  <p>Level 5 is also where operations staff learn the facility. Having them operate the equipment during testing is the best training they will get before it carries live load.</p>` },
    { id: 'issues', h2: 'Issues, retests and handover', html: `
  <p>Every failed step becomes an entry in the issues log, with an owner and a date. It is fixed and then retested, and the retest is recorded. The agent should not let a system move to the next level with open issues that affect it, which is the main reason commissioning schedules slip: a Level 3 problem found during Level 5 costs far more time than it would have at Level 3.</p>
  <p>The process closes with a commissioning report, the systems manual, training records and the record of every test. For a facility seeking certification, such as an Uptime Institute Tier Certification of the constructed facility, the integrated testing is also what the certifier observes.</p>` },
    { id: 'common-mistakes', h2: 'Common mistakes', html: `
  <ul>
    <li><b>Starting Level 4 with Level 3 incomplete.</b> Functional tests then find installation problems, and every retest repeats the whole script.</li>
    <li><b>Not defining the levels in the commissioning plan.</b> Contractors and agents then argue about what was supposed to be finished.</li>
    <li><b>Running Level 5 without enough load.</b> A facility tested at a fraction of design load has not proved its cooling or its generators.</li>
    <li><b>Writing test scripts late.</b> Scripts written during construction miss sequences; they should be reviewed against the design well before testing.</li>
    <li><b>Leaving operations staff out</b> until handover.</li>
  </ul>` },
  ],
  faqs: [
    { q: 'What are the five levels of data center commissioning?', a: 'Level 1 is factory acceptance testing, Level 2 is delivery, receipt and installation inspection, Level 3 is pre-functional checks and start-up, Level 4 is functional performance testing of each system, and Level 5 is integrated systems testing of the whole facility under load and simulated failures.' },
    { q: 'What is an integrated systems test (IST)?', a: 'The final commissioning level, where all power and cooling systems are tested together at design load, usually with load banks, through utility failure, equipment failures and maintenance scenarios, to prove the facility works as designed.' },
    { q: 'What is the difference between Level 4 and Level 5 commissioning?', a: 'Level 4 tests each system on its own through its operating modes. Level 5 tests all systems together, so it proves the interactions between them, such as generators, transfer switches, UPS systems and cooling responding correctly to a utility failure.' },
    { q: 'Who performs data center commissioning?', a: 'A commissioning agent or authority leads it, usually independent of the installing contractors. Contractors and equipment manufacturers operate and start up the equipment, and the owner&rsquo;s operations staff take part, especially in Level 5.' },
  ],
  nextIntro: 'The checklists and plans for each level are free to fill in, print or download as Word and Excel.',
  calcsHead: 'Use the templates',
  calcs: [
    ['templates/inspection-test-plan.html', 'Inspection and Test Plan Template', 'Level 1: hold, witness and review points at the factory.'],
    ['templates/proof-of-delivery.html', 'Proof of Delivery Template', 'Level 2: receiving inspection at the truck.'],
    ['templates/switchgear-prefunctional-checklist.html', 'Switchgear Pre-Functional Checklist', 'Level 3: checks before energization.'],
  ],
  guides: [
    ['guide-fat-vs-sat.html', 'FAT vs. SAT'],
    ['guide-n-plus-1-vs-2n-redundancy.html', 'N+1 vs. 2N Redundancy'],
    ['guide-uptime-institute-tiers.html', 'Uptime Institute Tiers'],
    ['guide-generator-sizing.html', 'Generator Sizing'],
  ],
  covers: 'What data center commissioning is for, the five commissioning levels from factory testing to integrated systems testing, what happens at each, who leads it and what it produces, issues and retests, and handover.',
  basedOn: ['ASHRAE Guideline 0 &mdash; the commissioning process', 'ASHRAE Standard 202 &mdash; commissioning process for buildings and systems', 'ANSI/NETA ATS &mdash; acceptance testing specifications for electrical power equipment', 'Common data center commissioning practice for leveled commissioning plans'],
  notThis: 'A commissioning plan or a set of test scripts for a particular facility. Level definitions, scope and acceptance criteria are set in each project&rsquo;s commissioning plan.',
},
];
