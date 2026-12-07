#!/usr/bin/env python3
"""Tiny generator: writes the five HTML pages with a shared header, tab bar and footer.
Run `python3 gen.py` after editing. Output files are committed, so no build step is needed to host."""
import os
SITE = os.environ.get("SITE_URL", "https://maldives-storm-tracker.onrender.com").rstrip("/")
V = "6"

ICON = {
 "home": '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
 "map": '<path d="M9 4l6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/>',
 "atoll": '<circle cx="12" cy="10" r="3"/><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/>',
 "ready": '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
 "sos": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
}
def icon(k, cls=""):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="{cls}">{ICON[k]}</svg>'

TILE_ICON = {
 "wave": '<path d="M2 11c2-3 4-3 6 0s4 3 6 0 3-2 4-1M2 15c2-3 4-3 6 0s4 3 6 0 3-2 4-1"/>',
 "wind": '<path d="M3 8h9a2.5 2.5 0 1 0-2.5-2.5M3 12h13a2.5 2.5 0 1 1-2.5 2.5"/>',
 "rain": '<path d="M6 12a3.5 3.5 0 1 1 .8-6.9A4.6 4.6 0 0 1 16 7.5a2.7 2.7 0 0 1-.5 4.5H6zM7 15v2M10 15v2M13 15v2"/>',
 "info": '<path d="M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM10 9v5M10 6.2v.1"/>',
 "calendar": '<path d="M4 5h12v11H4zM4 9h12M7 3v3M13 3v3"/>',
 "shield": '<path d="M10 2.5l6 2v5c0 4-3 6.5-6 7.5-3-1-6-3.5-6-7.5v-5z"/>',
 "globe": '<path d="M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM2.5 10h15M10 2.5c2.5 2.5 2.5 12.5 0 15M10 2.5c-2.5 2.5-2.5 12.5 0 15"/>',
 "pin": '<circle cx="10" cy="8.5" r="2.5"/><path d="M10 17.5s-5.5-5-5.5-9a5.5 5.5 0 0 1 11 0c0 4-5.5 9-5.5 9z"/>',
 "clock": '<circle cx="10" cy="10" r="7.5"/><path d="M10 6v4l2.5 2"/>',
 "arrow": '<path d="M3 10h12M11 5l5 5-5 5"/>',
}
def ico(k):
    return f'<span class="ico"><svg viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{TILE_ICON[k]}</svg></span>'

PAGES = [
 ("index.html", "home", "Overview", "Home"),
 ("map.html", "map", "Storm map", "Map"),
 ("atoll.html", "atoll", "Your atoll", "Atoll"),
 ("ready.html", "ready", "Get ready", "Ready"),
 ("emergency.html", "sos", "Emergency", "Help"),
]

WAVES = '''<div class="waves" aria-hidden="true">
<svg class="w1" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="#38A8D8" fill-opacity=".25" d="M0 38c120-26 240-26 360 0s240 26 360 0 240-26 360 0 240 26 360 0v32H0z"/></svg>
<svg class="w2" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="#6B6BF0" fill-opacity=".25" d="M0 46c120 18 240 18 360 0s240-18 360 0 240 18 360 0 240-18 360 0v24H0z"/></svg>
<svg class="w3" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="#F4F8FB" d="M0 54c120-12 240-12 360 0s240 12 360 0 240-12 360 0 240 12 360 0v16H0z"/></svg>
</div>'''

def head(title, desc, page):
    url = SITE + "/" + ("" if page == "index.html" else page)
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0B0B3F">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Maldives Storm Tracker">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/assets/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Illustration of a small island under evening storm clouds over a calm teal ocean">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{SITE}/assets/og-image.jpg">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="stylesheet" href="assets/style.css?v={V}">
<script src="assets/data.js?v={V}" defer></script>
<script src="assets/app.js?v={V}" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
'''

def nav(page):
    links = "".join(f'<li><a href="{f}"{" aria-current=\"page\"" if f==page else ""}>{label}</a></li>' for f,_,label,_s in PAGES)
    return f'''<header class="site-header"><div class="wrap nav">
<a class="brand" href="index.html"><img src="assets/favicon.svg" alt="" width="30" height="30"><span>Storm Tracker<small>Maldives · Dec 2026</small></span></a>
<nav aria-label="Main"><ul class="nav-links">{links}</ul></nav>
</div></header>
'''

def foot(page):
    tabs = "".join(f'<a href="{f}"{" aria-current=\"page\"" if f==page else ""}>{icon(k)}<span>{label}</span></a>' for f,k,_l,label in PAGES)
    flinks = "".join(f'<a href="{f}">{label}</a>' for f,_,label,_s in PAGES)
    return f'''<footer class="site-footer"><div class="wrap">
<nav aria-label="Footer">{flinks}</nav>
<p>An independent summary of Maldives Meteorological Service and RSMC New Delhi bulletins, as of 5:30 PM MVT, 7 Dec 2026. Follow MMS for official warnings. Made by MYC2521.</p>
</div></footer>
<nav class="tabbar" aria-label="Pages">{tabs}</nav>
</body>
</html>
'''

def page_head(eyebrow, h1, lede):
    return f'''<section class="page-head"><div class="glow" aria-hidden="true"></div><div class="wrap">
<span class="eyebrow">{eyebrow}</span><h1>{h1}</h1><p>{lede}</p></div>{WAVES}</section>
'''

# ---------------- index ----------------
index = head("Maldives Storm Tracker · 10–14 December 2026",
  "A calm, plain-English guide to the depression east of Malé: what is expected, when, and exactly what to do. You have days to prepare.", "index.html") + nav("index.html") + f'''
<section class="hero"><div class="glow" aria-hidden="true"></div><div class="wrap">
<span class="eyebrow">Independent summary · as of 5:30 PM MVT, 7 Dec 2026</span>
<h1>Maldives Storm Tracker</h1>
<p class="lede">10–14 December 2026. A calm, plain-English guide to the depression east of Malé: what is expected, when, and exactly what to do. You have days to prepare.</p>
<div class="hero-media">
<div class="hero-img"><img src="assets/hero.jpg" srcset="assets/hero-800.jpg 800w, assets/hero.jpg 1280w" sizes="(max-width: 1040px) 100vw, 1008px" width="1280" height="720" alt="Illustration of a small island with palms under evening storm clouds over a teal ocean" fetchpriority="high"></div>
<div class="glass" id="dayCard">
<div class="glass-top"><span class="pill-ghost">Maldives waters · pick a day in December</span><span class="muted-w" data-f="long">Monday 7 December</span></div>
<div class="chips dark" style="margin-top:14px" role="group" aria-label="Choose a day"></div>
<div class="big-row" aria-live="polite"><span class="big" data-f="big">40–50</span><span class="unit" data-f="unit">km/h</span><span class="stage" data-f="stage">Depression (RSMC)</span></div>
<div class="tiny" style="margin-top:6px">Sustained wind · RSMC sea-area forecast, via MV+ · swipe to change day</div>
<div class="hair"></div>
<div class="stats">
<div><div class="tiny">Gusts</div><div class="v" data-f="gusts">60 km/h</div></div>
<div><div class="tiny">Sea</div><div class="v" data-f="seaShort">Slight, 2–4 ft</div></div>
<div><div class="tiny">Rain</div><div class="v" data-f="rainShort">Isolated showers</div></div>
<div><div class="tiny">MMS outlook</div><div class="v">10–14 Dec</div></div>
</div>
<div class="spark-row"><span class="muted-w">Wind outlook, 7–11 Dec</span><svg id="spark" viewBox="0 0 300 76" role="img" aria-label="Upper end of sustained wind rising from 50 to 90 km/h between 7 and 11 December"></svg></div>
</div>
<p class="caption">Illustration only. Not satellite imagery of this storm.</p>
</div></div>{WAVES}</section>
<main id="main"><div class="wrap stack">
<div class="strip reveal">
<div class="s"><div class="tiny">East of Malé</div><div class="n"><span data-count="1040">1,040</span><small>km</small></div></div>
<div class="s"><div class="tiny">Years of MMS records</div><div class="n">~<span data-count="80">80</span><small>yrs</small></div></div>
<div class="s"><div class="tiny">Calm on land until</div><div class="n">~10<small>Dec</small></div></div>
<div class="s"><div class="tiny">Crossing window</div><div class="n">10–12<small>Dec</small></div></div>
</div>
<section class="card reveal"><h2>First, the steady facts</h2><p class="sub">What the Maldives Meteorological Service and local authorities have said.</p>
<div class="grid two">
<div class="tile icon lift">{ico("globe")}<div><div class="t">Close to the equator</div><p>MMS says strong cyclones rarely threaten the Maldives. The islands sit so close to the equator that the spin that powers cyclones is practically absent.</p></div></div>
<div class="tile icon lift">{ico("calendar")}<div><div class="t">About 80 years of records</div><p>MMS's records show no cyclone passing directly over the Maldives in about 80 years.</p></div></div>
<div class="tile icon lift">{ico("wave")}<div><div class="t">A seasonal pattern</div><p>December starts the northeast monsoon, and westward-moving rain systems are a regular seasonal feature (MMS, via edition.mv).</p></div></div>
<div class="tile icon lift">{ico("shield")}<div><div class="t">Time to prepare</div><p>Conditions are expected to stay calm until about 10 December. NDMA, MNDF, Police, Red Crescent, the Health Protection Agency and MMS have already met to coordinate, and councils are preparing pumps and sandbags.</p></div></div>
</div>
<p class="note">It is still worth taking seriously: MMS expects widespread rain, strong winds and rough seas from 10 to 14 December, and some islands may flood. Being ready is the best way to feel at ease.</p>
</section>
<section class="card reveal"><h2>Latest status</h2><p class="sub">As of 5:30 PM MVT, 7 Dec 2026. No newer RSMC bulletin or MMS advisory than these had been published.</p>
<div class="grid">
<div class="tile"><div class="tiny">Position</div><p>Near 4.3°N, 82.9°E (RSMC), about 280 km southeast of Hambantota, Sri Lanka, and about 1,040 km east of Malé. From the 8:30 AM IST (8:00 AM MVT) bulletin.</p></div>
<div class="tile"><div class="tiny">Strength</div><p>Depression now. Likely to become a deep depression within 24 hours, then possibly a cyclonic storm around 9 December (RSMC and MMS). High confidence in the track, moderate in the strength.</p></div>
<div class="tile"><div class="tiny">Movement</div><p>West-southwest. RSMC: 12 km/h over the past 3 hours; MV+ reported about 7 km/h.</p></div>
<div class="tile"><div class="tiny">Expected arrival</div><p>MMS expects it to cross the Maldives 10–12 December, with rain, strong winds and rough seas across the country 10–14 December.</p></div>
</div>
<p class="note">MMS's outlook was updated today. On Sunday night an MMS meteorologist expected the system to cross without becoming a cyclone; today's update says it could become a cyclonic storm around 9 December. Models still differ on strength, so more updates will follow.</p>
</section>
<section class="grid cta-grid reveal" aria-label="Explore">
<a class="card lift" href="map.html"><div class="t"><h2>Storm map</h2>{ico("arrow")}</div><p class="sub" style="margin-bottom:0">Scrub through the days and watch the system's approximate path.</p></a>
<a class="card lift" href="atoll.html"><div class="t"><h2>Your atoll</h2>{ico("arrow")}</div><p class="sub" style="margin-bottom:0">What the north, central and south atolls should expect, and when.</p></a>
<a class="card lift" href="ready.html"><div class="t"><h2>Am I ready?</h2>{ico("arrow")}</div><p class="sub" style="margin-bottom:0">A simple checklist you can tick off at home.</p></a>
<a class="card lift" href="emergency.html"><div class="t"><h2>Emergency numbers</h2>{ico("arrow")}</div><p class="sub" style="margin-bottom:0">Tap to call police, coast guard, ambulance and NDMA.</p></a>
</section>
</div></main>
''' + foot("index.html")

# ---------------- map ----------------
mapp = head("Storm map · Maldives Storm Tracker",
  "Scrub through 7–14 December and see the depression's approximate path toward the Maldives, with the wind forecast for each day.", "map.html") + nav("map.html") + page_head(
  "Storm map", "The days ahead", "Swipe the day cards or drag the scrubber to move the storm marker along its approximate path.") + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal"><h2>Pick a day</h2><p class="sub">Swipe the cards, drag the scrubber, or tap a day marker on the map.</p>
<div class="rail" id="dayRail" aria-label="Days, 7 to 14 December"></div>
<p class="swipe-hint">Swipe for more days</p>
<div class="scrub-wrap"><label class="tiny" for="scrub">Timeline scrubber</label>
<input class="scrub" id="scrub" type="range" min="0" max="7" step="1" value="0">
<div class="ticks" aria-hidden="true"><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span><span>13</span><span>14</span></div></div>
<div class="map-bleed"><svg id="map" viewBox="0 0 520 340" role="img" aria-label="Schematic map of the depression's approximate track toward the Maldives"></svg></div>
<p class="note">Schematic only: approximate and not to scale. Only the 7 December position and the MMS 10–12 December crossing window come from bulletins; the day markers and the shaded band are drawn along the west-southwest heading to show the idea.</p>
</section>
<section class="card reveal" id="readout" aria-live="polite"><h2>What that day looks like</h2><p class="sub">From MMS and RSMC New Delhi bulletins.</p>
<span class="status-pill before" data-f="pill">Monday 7 December: Depression (RSMC)</span>
<div class="grid">
<div class="tile icon">{ico("rain")}<div><div class="tiny">Rain</div><p data-f="rain"></p></div></div>
<div class="tile icon">{ico("wind")}<div><div class="tiny">Wind</div><p data-f="wind"></p></div></div>
<div class="tile icon">{ico("wave")}<div><div class="tiny">Sea</div><p data-f="sea"></p></div></div>
<div class="tile icon">{ico("info")}<div><div class="tiny">What this means</div><p data-f="tip"></p></div></div>
</div></section>
<section class="card reveal"><h2>Wind forecast</h2><p class="sub">Hover or tap a day for its figures. RSMC sea-area forecast as reported by MV+; island conditions can differ.</p>
<svg id="chart" viewBox="0 0 520 220" role="img" aria-label="Forecast sustained wind range and gusts, 7 to 11 December" style="width:100%;display:block"></svg>
<p class="chart-tip" id="chartTip" aria-live="polite"></p>
<p class="note">No wind figures have been published yet for 12 to 14 December.</p>
</section>
</div></main>
''' + foot("map.html")

# ---------------- atoll ----------------
atoll = head("Your atoll · Maldives Storm Tracker",
  "What the northern, central and southern atolls of the Maldives should expect from the December depression, and when.", "atoll.html") + nav("atoll.html") + page_head(
  "Your atoll", "What to expect where you are", "Choose your region to see what MMS and its meteorologists have said for your area.") + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal" id="atoll"><h2>Choose your region</h2><p class="sub">Tap a region, then pick a day to see where it sits in the MMS weather window.</p>
<div class="tabs" role="tablist" aria-label="Region">
<button class="tab" role="tab" data-r="north" aria-controls="atollPanel">North</button>
<button class="tab" role="tab" data-r="central" aria-controls="atollPanel">Central</button>
<button class="tab" role="tab" data-r="south" aria-controls="atollPanel">South</button>
</div>
<div class="chips" id="atollDays" role="group" aria-label="Choose a day" style="margin:16px 0 14px"></div>
<span class="status-pill before" data-f="apill" aria-live="polite"></span>
<div class="grid" id="atollPanel" role="tabpanel" aria-live="polite">
<div class="tile icon">{ico("pin")}<div><div class="tiny" data-f="rlabel"></div><p data-f="expect"></p></div></div>
<div class="tile icon">{ico("clock")}<div><div class="tiny">When</div><p data-f="when"></p></div></div>
<div class="tile icon">{ico("info")}<div><div class="tiny">Good to know</div><p data-f="good"></p></div></div>
</div>
<p class="note">MMS has not published separate arrival times for each atoll.</p>
</section>
</div></main>
''' + foot("atoll.html")

# ---------------- ready ----------------
ready = head("Get ready · Maldives Storm Tracker",
  "A simple, calm checklist to prepare your home, family and boat for the rain, wind and rough seas expected in the Maldives on 10–14 December.", "ready.html") + nav("ready.html") + page_head(
  "Get ready", "Am I ready?", "Simple steps that cost little and are worth doing even if the weather turns out milder. You have days to do them.") + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal" id="readyCard"><h2>Your checklist</h2><p class="sub">Tap what you have already done. Your ticks stay on this device only.</p>
<div class="checks" id="checks"></div>
<div class="ready-head"><span class="ready-count" id="readyCount">0 of 8</span><span class="tiny">done</span></div>
<div class="progress" role="progressbar" aria-label="Checklist progress" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"><div id="progress"></div></div>
<p class="ready-msg" id="readyMsg" aria-live="polite"></p>
<button class="linkbtn" id="resetReady" type="button">Clear my ticks</button>
</section>
<section class="card reveal"><h2>At home</h2><p class="sub">From NDMA, the Maldivian Red Crescent and MMS guidance.</p>
<ol class="steps">
<li><b>Get sandbags ready</b>Place them at doorways and low spots now, not once water is at the door.</li>
<li><b>Move valuables up</b>Lift electrical appliances and valuables out of reach of floodwater.</li>
<li><b>Test water pumps</b>Check that pumps held by island councils or households work.</li>
<li><b>Secure roofs and loose items</b>Fasten roofing and bring in or tie down items on balconies, rooftops and yards. Keep windows and doors closed in high-rise buildings.</li>
<li><b>Trim trees and palms</b>Cut branches that could fall and cause damage.</li>
<li><b>Stock essentials</b>NDMA urges residents to make sure essential supplies are available. Keep phones charged.</li>
<li><b>Check on neighbours</b>Look in on elderly neighbours, people with disabilities and families in exposed areas, and pass accurate updates on in the languages spoken around you.</li>
</ol></section>
<section class="sand reveal"><div class="t">Fishermen and boat operators</div>
<p style="margin:6px 0 0">RSMC advises fishermen not to go out to sea; rough to high seas are forecast through 11 December. Check the latest MMS update before any sea trip, check moorings and safety equipment, secure vessels well before the weather changes, and follow NDMA and MNDF instructions.</p></section>
</div></main>
''' + foot("ready.html")

# ---------------- emergency ----------------
NUMS = [("119","Police Service"),("118","Fire and Rescue Service"),("100","National Ambulance Service"),("191","Coast Guard (MNDF)"),
        ("115","National Disaster Management Authority"),("3333456","NDMA landline"),("1425","Maldivian Red Crescent"),("1622","Malé City Council flood hotline (Malé)")]
tels = "".join(f'<a class="tel lift" href="tel:{n}"><span class="num">{n}</span><span class="name">{name}</span><span class="call">Tap to call</span></a>' for n,name in NUMS)
emerg = head("Emergency numbers · Maldives Storm Tracker",
  "Verified Maldives emergency numbers: police, fire and rescue, ambulance, coast guard, NDMA and the Maldivian Red Crescent. Tap to call.", "emergency.html") + nav("emergency.html") + page_head(
  "Emergency", "Help is a tap away", "Keep these handy. On a phone, tap a number to call it.") + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal"><h2>Emergency numbers</h2><p class="sub">Listed on the NDMA website (ndma.gov.mv), except the Malé City Council hotline.</p>
<div class="grid sm">{tels}</div>
<p class="note">The Malé City Council number is from its own 6 December post, as reported by Sun Online. Some foreign travel advice lists 102 for an ambulance; NDMA lists 100.</p>
</section>
</div></main>
''' + foot("emergency.html")

for name, html in [("index.html", index), ("map.html", mapp), ("atoll.html", atoll), ("ready.html", ready), ("emergency.html", emerg)]:
    with open(name, "w", encoding="utf-8") as f:
        f.write(html)
with open("site.webmanifest","w") as f:
    f.write('{"name":"Maldives Storm Tracker","short_name":"Storm Tracker","start_url":"index.html","display":"standalone","background_color":"#F4F8FB","theme_color":"#0B0B3F","icons":[{"src":"assets/apple-touch-icon.png","sizes":"180x180","type":"image/png"},{"src":"assets/icon-512.png","sizes":"512x512","type":"image/png"}]}\n')
print("generated", SITE)
