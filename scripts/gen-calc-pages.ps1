# Generates a landing page per calculator from calc-content.txt.
#
# WHY: 20 calculators live on one page, reachable only by anchor. "Voltage drop
# calculator" and "transformer sizing calculator" are among the highest-volume
# queries this site could plausibly rank for, and all of them pointed at a
# single 96KB URL whose title mentions none of them.
#
# Each page opens with the working calculator (Oct 2026). Its markup comes from
# scripts/tpl/calc-tools/<slug>.html and its logic from /voltfield-calculators.js,
# which every calculator shares. Before that, the tools all lived on the hub and
# these pages only linked to them, so a reader who searched for a calculator
# landed on a page without one. Below the tool, each page explains the
# calculation properly -- formula, variables, a worked example the reader can
# check against the tool, the governing standard, what the method does not
# account for, and the mistakes it invites.
#
# That is the difference between a landing page and a doorway page: this one
# answers the question on its own.
#
# Since 2026-11-29 EVERY calculator page also carries a table, Common questions
# and a new title from scripts/calc-upgrades.mjs: re-run it after regenerating.
# Since 2026-11-29 the voltage drop page also carries a distance-table section, three more FAQ
# entries and new title and description from scripts/vd-page-upgrade.mjs:
# re-run that script after regenerating the page.
# HAND EDITS NOT IN calc-content.txt: calculators/voltage-drop.html carries an
# 'NEC 3% and 5% rule' section and a visible FAQ (with matching FAQPage entries)
# that this generator has no record type for. Port them before regenerating, or
# they will be lost.
# -Only <slug[,slug]> writes just those pages. It exists because of the hand
# edits noted above: calculators/voltage-drop.html carries sections this
# generator has no record type for, so a full run silently destroys them.
# Generating one new page should not require risking twelve working ones.
param([string[]]$Only)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
$em   = [char]0x2014

# The date shown on every page is the real last-commit date of the content these
# pages are generated from. A hand-typed "updated" date is decoration; this one
# cannot be wrong without the content actually changing.
Push-Location $root
$dataDateRaw = (git log -1 --format=%cs -- scripts/calc-content.txt 2>$null)
Pop-Location
if (-not $dataDateRaw) { $dataDateRaw = (Get-Date).ToString('yyyy-MM-dd') }
$dataDateISO = $dataDateRaw.Trim()
$dataDate    = ([datetime]::ParseExact($dataDateISO, 'yyyy-MM-dd', $null)).ToString('MMMM d, yyyy')
Write-Host ("content date: {0}" -f $dataDate)

$top   = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'tpl\chrome-top.html'), [System.Text.Encoding]::UTF8)
$hTail = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'tpl\head-tail.html'), [System.Text.Encoding]::UTF8)
$bot   = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'tpl\chrome-bot.html'), [System.Text.Encoding]::UTF8)
$embedTpl = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'tpl\calc-embed.html'), [System.Text.Encoding]::UTF8)

function EscJson([string]$s) {
  if ($null -eq $s) { return '' }
  $s = $s -replace '<[^>]+>','' -replace '&mdash;',[char]0x2014 -replace '&minus;','-' -replace '&times;','x' -replace '&asymp;','~'
  $s = $s -replace '&amp;','&' -replace '&lt;','<' -replace '&gt;','>' -replace '&deg;',[char]0x00B0 -replace '&middot;',[char]0x00B7
  $s = $s -replace '&[a-z]+;',''
  $s = $s -replace '\\','\\\\' -replace '"','\"'
  return ($s -replace '\s+',' ').Trim()
}

# ---- parse the content file into records ----
$lines = [System.IO.File]::ReadAllLines((Join-Path $PSScriptRoot 'calc-content.txt'), [System.Text.Encoding]::UTF8)
$recs = New-Object System.Collections.ArrayList
$cur = $null; $sect = $null
foreach ($ln in $lines) {
  if ($ln -match '^\s*#') { continue }
  if ($ln -match '^===(.+)$') {
    if ($cur) { [void]$recs.Add($cur) }
    $p = $Matches[1].Split('|')
    $cur = [ordered]@{ slug=$p[0]; anchor=$p[1]; h1=$p[2]; title=$p[3]; desc=$p[4];
                       intro=@(); formula=@(); vars=@(); example=@(); standard=@(); limits=@(); mistakes=@(); related=@(); viz=@() }
    $sect = $null; continue
  }
  if ($ln -match '^--([a-z]+)\s*$') { $sect = $Matches[1]; continue }
  if ($cur -and $sect -and $ln.Trim() -ne '') { $cur[$sect] += $ln.Trim() }
}
if ($cur) { [void]$recs.Add($cur) }
Write-Host ("records parsed: {0}" -f $recs.Count)

$outDir = Join-Path $root 'calculators'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory $outDir | Out-Null }

$written = 0
$skipped = 0
foreach ($r in $recs) {
  if ($Only -and ($Only -notcontains $r.slug)) { $skipped++; continue }
  $url = "https://voltfield.org/calculators/$($r.slug).html"
  $tool = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot "tpl\calc-tools\$($r.slug).html"), [System.Text.Encoding]::UTF8)
  $tool = ($tool -replace '^<!--.*?-->\r?\n','').TrimEnd()
  $short = $r.desc -replace '\s*Free, no signup\.?\s*$',''

  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine('<!DOCTYPE html>')
  [void]$sb.AppendLine('<html lang="en">')
  [void]$sb.AppendLine('<head>')
  [void]$sb.AppendLine('<meta charset="UTF-8">')
  [void]$sb.AppendLine('<meta name="viewport" content="width=device-width, initial-scale=1.0">')
  # The site suffix is appended here rather than carried in the content file:
  # the record header is pipe-delimited and a title containing " | Voltfield"
  # split into an extra field, which silently pushed " Voltfield" into every
  # meta description.
  [void]$sb.AppendLine("<title>$($r.title) | Voltfield</title>")
  [void]$sb.AppendLine("<link rel=""canonical"" href=""$url"">")
  [void]$sb.AppendLine("<meta name=""description"" content=""$($r.desc)"">")
  [void]$sb.AppendLine('<meta name="robots" content="index,follow">')
  [void]$sb.AppendLine('<meta property="og:type" content="article">')
  [void]$sb.AppendLine('<meta property="og:site_name" content="Voltfield">')
  [void]$sb.AppendLine("<meta property=""og:title"" content=""$($r.h1)"">")
  [void]$sb.AppendLine("<meta property=""og:description"" content=""$($r.desc)"">")
  [void]$sb.AppendLine('<meta name="twitter:card" content="summary_large_image">')
  # og:url and the card tags used to be added by hand after generation, so a
  # regenerated page lost them. The card itself is drawn by gen-social-cards.ps1.
  [void]$sb.AppendLine("<meta property=""og:url"" content=""$url"">")
  [void]$sb.AppendLine("<meta property=""og:image"" content=""https://voltfield.org/social/social-$($r.slug).jpg"">")
  [void]$sb.AppendLine('<meta property="og:image:width" content="1200">')
  [void]$sb.AppendLine('<meta property="og:image:height" content="630">')
  [void]$sb.AppendLine("<meta name=""twitter:image"" content=""https://voltfield.org/social/social-$($r.slug).jpg"">")
  [void]$sb.AppendLine('<script type="application/ld+json">')
  [void]$sb.AppendLine('{"@context":"https://schema.org","@graph":[')
  [void]$sb.AppendLine(' {"@type":"BreadcrumbList","itemListElement":[')
  [void]$sb.AppendLine('   {"@type":"ListItem","position":1,"name":"Home","item":"https://voltfield.org/"},')
  [void]$sb.AppendLine('   {"@type":"ListItem","position":2,"name":"Calculators","item":"https://voltfield.org/engineering-calculators.html"},')
  [void]$sb.AppendLine("   {""@type"":""ListItem"",""position"":3,""name"":""$(EscJson $r.h1)"",""item"":""$url""}")
  [void]$sb.AppendLine(' ]},')
  [void]$sb.AppendLine(" {""@type"":""WebPage"",""name"":""$(EscJson $r.h1)"",""description"":""$(EscJson $r.desc)"",""url"":""$url"",""dateModified"":""$dataDateISO"",""isPartOf"":{""@type"":""WebSite"",""name"":""Voltfield"",""url"":""https://voltfield.org/""},""publisher"":{""@type"":""Organization"",""name"":""Voltfield"",""url"":""https://voltfield.org/""}},")
  # The working tool is on this page, so the WebApplication node points here.
  # No aggregateRating: there are no ratings to report, and inventing them would
  # be a spam signal.
  [void]$sb.AppendLine(" {""@type"":""WebApplication"",""name"":""$(EscJson $r.h1)"",""description"":""$(EscJson $r.desc)"",""url"":""$url"",""applicationCategory"":""UtilitiesApplication"",""operatingSystem"":""Any (runs in a web browser)"",""browserRequirements"":""Requires JavaScript"",""isAccessibleForFree"":true,""offers"":{""@type"":""Offer"",""price"":""0"",""priceCurrency"":""USD""},""publisher"":{""@type"":""Organization"",""name"":""Voltfield"",""url"":""https://voltfield.org/""}},")
  [void]$sb.AppendLine(' {"@type":"FAQPage","mainEntity":[')
  [void]$sb.AppendLine("   {""@type"":""Question"",""name"":""What does the $(EscJson $r.h1.Replace(' Calculator','')) calculation account for?"",""acceptedAnswer"":{""@type"":""Answer"",""text"":""$(EscJson ($r.intro -join ' '))""}},")
  [void]$sb.AppendLine("   {""@type"":""Question"",""name"":""What does it not account for?"",""acceptedAnswer"":{""@type"":""Answer"",""text"":""$(EscJson ($r.limits -join ' '))""}}")
  [void]$sb.AppendLine(' ]}')
  [void]$sb.AppendLine(']}')
  [void]$sb.AppendLine('</script>')
  $vizCss = ''; $vizJs = ''
  if ($r.viz.Count -gt 0) {
    $vizCss = "`n<link rel=""stylesheet"" href=""/voltfield-component-viz.css"">"
    $vizJs  = "<script src=""/voltfield-component-viz.js"" defer></script>`n"
  }
  [void]$sb.Append($hTail.Replace('<link rel="stylesheet" href="/voltfield-core.css">', "<link rel=""stylesheet"" href=""/voltfield-core.css"">`n<link rel=""stylesheet"" href=""/voltfield-calculators.css"">$vizCss"))
  [void]$sb.Append($top)
  [void]$sb.AppendLine('<main id="main" tabindex="-1">')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('<section class="artban">')
  [void]$sb.AppendLine('  <div class="artban-in">')
  [void]$sb.AppendLine("    <nav aria-label=""Breadcrumb"" class=""crumbnav"" style=""font-family:var(--mono);font-size:11px;color:var(--slate);margin-bottom:12px""><a href=""/"" style=""color:var(--slate);text-decoration:none"">Home</a> / <a href=""/engineering-calculators.html"" style=""color:var(--slate);text-decoration:none"">Calculators</a> / <span style=""color:var(--ink)"">$($r.h1)</span></nav>")
  [void]$sb.AppendLine('    <div class="eyebrow">Free Calculator &middot; No Signup</div>')
  [void]$sb.AppendLine("    <h1>$($r.h1)</h1>")
  [void]$sb.AppendLine("    <p class=""dek"">$short</p>")
  [void]$sb.AppendLine('  </div>')
  [void]$sb.AppendLine('</section>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('<div class="artwrap">')
  [void]$sb.AppendLine("  <section class=""calc-tool"" id=""calculator"" aria-label=""$([System.Net.WebUtility]::HtmlEncode([System.Net.WebUtility]::HtmlDecode($r.h1)))"">")
  [void]$sb.AppendLine($tool)
  [void]$sb.AppendLine('  </section>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine("  <p>$($r.intro[0])</p>")
  if ($r.intro.Count -gt 1) { foreach ($p in $r.intro[1..($r.intro.Count-1)]) { [void]$sb.AppendLine("  <p>$p</p>") } }
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <h2>The formula</h2>')
  [void]$sb.AppendLine("    <div class=""formula"">$($r.formula -join '<br>')</div>")
  [void]$sb.AppendLine('    <div class="tblwrap"><table class="famtable"><tbody>')
  foreach ($v in $r.vars) {
    $i = $v.IndexOf(' :: ')
    if ($i -lt 0) { continue }
    [void]$sb.AppendLine("      <tr><td class=""num""><b>$($v.Substring(0,$i))</b></td><td>$($v.Substring($i+4))</td></tr>")
  }
  [void]$sb.AppendLine('    </tbody></table></div>')
  [void]$sb.AppendLine('')
  # Optional equipment card (a --viz section naming one id from the component
  # registry in voltfield-component-viz.js). Filled in by voltfield-calculators.js,
  # which also fetches the 3D library only when "View in 3D" is pressed.
  if ($r.viz.Count -gt 0) {
    [void]$sb.AppendLine('  <h2>The equipment</h2>')
    [void]$sb.AppendLine("  <div data-vfcv-slot=""$($r.viz[0])""></div>")
    [void]$sb.AppendLine('')
  }
  [void]$sb.AppendLine('  <h2>Worked example</h2>')
  foreach ($p in $r.example) { [void]$sb.AppendLine("  <p>$p</p>") }
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <h2>Which standard governs this</h2>')
  foreach ($p in $r.standard) { [void]$sb.AppendLine("  <p>$p</p>") }
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <h2>What this calculation does not account for</h2>')
  foreach ($p in $r.limits) { [void]$sb.AppendLine("  <p>$p</p>") }
  [void]$sb.AppendLine("    <div class=""callout""><b>This is a screening estimate.</b> It is here to get you to the right order of magnitude and the right conversation $em not to replace a stamped calculation by a qualified engineer.</div>")
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <h2>Common mistakes</h2>')
  foreach ($p in $r.mistakes) { [void]$sb.AppendLine("  <p>$p</p>") }
  [void]$sb.AppendLine('')
  # Every calculator is embeddable: embed/calculator-widget.js is generated from
  # these pages by scripts/gen-embed-widget.mjs, which has to be re-run after a
  # new calculator is added.
  [void]$sb.Append($embedTpl.Replace('{{SLUG}}', $r.slug).Replace('{{TITLE}}', $r.h1))
  [void]$sb.AppendLine('  <h2>Related</h2>')
  [void]$sb.AppendLine('    <div class="rel">')
  foreach ($l in $r.related) {
    $i = $l.IndexOf(' :: ')
    if ($i -lt 0) { continue }
    $href = $l.Substring(0,$i)
    # Related links used to be emitted unchecked, and 22 of them pointed at the
    # /parts/ pages retired in August -- the content file kept them long after
    # the pages were gone. A path-shaped target is now resolved on disk before
    # it ships; a query string is stripped first, since those address a page
    # plus a filter, not a file.
    $probe = ($href -split '[?#]')[0]
    if ($probe.StartsWith('/') -and -not (Test-Path (Join-Path $root $probe.TrimStart('/')))) {
      Write-Host ("  SKIPPED dead related link on {0}: {1}" -f $r.slug, $href)
      continue
    }
    [void]$sb.AppendLine("      <a href=""$href"">$($l.Substring($i+4))</a>")
  }
  [void]$sb.AppendLine("      <a href=""/engineering-calculators.html"">All calculators</a>")
  [void]$sb.AppendLine('    </div>')
  [void]$sb.AppendLine('')
  # Provenance block, matching the pattern the guides use. The "what it is not"
  # line matters most here: a calculator page that does not state where its
  # method stops being valid invites a screening number into a real design.
  # Email updates signup (Netlify form "site-updates", wired by voltfield-updates.js).
  # The same block is on every guide and both hubs; keep the field names identical.
  [void]$sb.AppendLine('  <div class="vf-updates">')
  [void]$sb.AppendLine('    <p class="vfu-h"><b>Get new calculators and guides by email</b></p>')
  [void]$sb.AppendLine('    <p class="vfu-p">One short email when a new guide or calculator is published, at most once a month. Your address is used for nothing else.</p>')
  [void]$sb.AppendLine('    <form class="vfu-form" name="site-updates" method="POST" data-netlify="true" netlify-honeypot="bot-field">')
  [void]$sb.AppendLine('      <input type="hidden" name="form-name" value="site-updates">')
  [void]$sb.AppendLine("      <input type=""hidden"" name=""source"" value=""/calculators/$($r.slug).html"">")
  [void]$sb.AppendLine('      <p class="vfu-hp"><label>Leave this empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>')
  [void]$sb.AppendLine('      <label class="vfu-sr" for="vfu-email">Email address</label>')
  [void]$sb.AppendLine('      <input id="vfu-email" type="email" name="email" required placeholder="you@company.com" autocomplete="email">')
  [void]$sb.AppendLine('      <button type="submit">Subscribe</button>')
  [void]$sb.AppendLine('      <p class="vfu-msg" role="status" aria-live="polite"></p>')
  [void]$sb.AppendLine('    </form>')
  [void]$sb.AppendLine('  </div>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('  <aside class="provenance" aria-labelledby="prov-h">')
  [void]$sb.AppendLine('    <h2 id="prov-h">Scope &amp; sources</h2>')
  [void]$sb.AppendLine('    <dl>')
  [void]$sb.AppendLine("      <dt>What this covers</dt>")
  [void]$sb.AppendLine("      <dd>$($r.desc)</dd>")
  [void]$sb.AppendLine("      <dt>Based on</dt>")
  [void]$sb.AppendLine("      <dd><ul>$(($r.standard | ForEach-Object { "<li>$_</li>" }) -join '')</ul></dd>")
  [void]$sb.AppendLine("      <dt>What it is not</dt>")
  [void]$sb.AppendLine("      <dd>$($r.limits -join ' ') This is a screening estimate, not a stamped calculation.</dd>")
  [void]$sb.AppendLine("      <dt>Provenance</dt>")
  [void]$sb.AppendLine("      <dd>Last reviewed $dataDate. Written and maintained by the Voltfield editorial team &mdash; a small team rather than a named author, which is why estimates are attributed to Voltfield and labelled as estimates. Worked examples are arithmetic you can reproduce against the <a href=""#calculator"">calculator at the top of this page</a>. See the <a href=""/methodology.html"">methodology page</a>.</dd>")
  [void]$sb.AppendLine('    </dl>')
  [void]$sb.AppendLine('  </aside>')
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('</div>')
  [void]$sb.AppendLine('</main>')
  # Only the calculator pages carry the signup form, so the script is added here
  # rather than in the shared chrome-bot template.
  [void]$sb.Append($bot.Replace('<script src="/voltfield-site-config.js"></script>', "$vizJs<script src=""/voltfield-calculators.js"" defer></script>`n<script src=""/voltfield-site-config.js""></script>`n<script src=""/voltfield-updates.js"" defer></script>"))

  [System.IO.File]::WriteAllText((Join-Path $outDir "$($r.slug).html"), $sb.ToString(), $utf8)
  $written++
}
Write-Host ("calculator pages written: {0}" -f $written)
