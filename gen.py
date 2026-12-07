#!/usr/bin/env python3
"""Tiny generator: writes the five HTML pages with a shared header, tab bar and footer.
Run `python3 gen.py` after editing. Output files are committed, so no build step is needed to host."""
import os, json, re, sys
SITE = os.environ.get("SITE_URL", "https://maldives-storm-tracker.onrender.com").rstrip("/")
# Public brand name — change this one string (and ST.siteName in assets/data.js) when a new name is chosen.
SITE_NAME = "Kanduhiyaa"
SITE_TAGLINE = "Maldives Storm Tracker"
V = "20"

def updated_label():
    raw = "5:30 PM MVT, 7 Dec 2026"
    try:
        m = re.search(r'asOf:\s*"([^"]+)"', open("assets/data.js", encoding="utf-8").read())
        if m: raw = m.group(1)
    except OSError:
        pass
    s = raw.replace(" MVT", "")
    s = re.sub(r",?\s*\d{4}$", "", s).strip()
    s = re.sub(r"\s+,", ",", s)
    return "Updated " + s
UPDATED = updated_label()

# ---- site variant: national (root) or the separate Sh. Milandhoo copy in /milandhoo/ ----
MIL = len(sys.argv) > 1 and sys.argv[1] == "milandhoo"
MIL_ATTR = ' data-site="milandhoo"' if MIL else ""
AP = "../assets/" if MIL else "assets/"          # shared assets live at the root for both copies
TAG = "Sh. Milandhoo Storm Tracker" if MIL else SITE_TAGLINE
# Sh. Milandhoo: 6°17'10"N 73°14'40"E (atolls of Maldives, atollsofmaldives.gov.mv).
# System: near 4.2°N 82.9°E, "1040 km east of Malé" (RSMC New Delhi, 0600 UTC 7 Dec 2026) — the position behind the national "1,040 km" tile.
def _hav(a, b):
    import math
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))
MIL_DIST = int(round(_hav((6 + 17/60 + 10/3600, 73 + 14/60 + 40/3600), (4.2, 82.9)) / 10.0) * 10)
MIL_DIST_TXT = f"{MIL_DIST:,}"
SCALE = """<div class="scale" role="img" aria-label="Wind colour scale from calm at 0 to strong at 100 kilometres per hour"><div class="scale-bar"></div><div class="scale-ticks"><span>0</span><span>40</span><span>70</span><span>100 km/h</span></div></div>"""

THEME = {"index.html": "home", "map.html": "map", "atoll.html": "atoll", "ready.html": "ready", "emergency.html": "help"}
FX_SUN = '<div class="fx-sun" aria-hidden="true"></div>'
FX_BEAM = '<div class="fx-beam" aria-hidden="true"><i class="tower"></i><i class="lamp"></i><b class="beam"></b></div>'
SEA = '<div class="sea" aria-hidden="true">' + "".join(
    f'<i class="wv" style="--t:{i*11}%;--d:{18+(i*5)%17}s;--o:{0.30+0.05*(i%4):.3f};--dir:{"normal" if i%2==0 else "reverse"}"></i>' for i in range(9)) + '</div>'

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
<svg class="w1" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="#1AA6A8" fill-opacity=".25" d="M0 38c120-26 240-26 360 0s240 26 360 0 240-26 360 0 240 26 360 0v32H0z"/></svg>
<svg class="w2" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="#2ECF9A" fill-opacity=".25" d="M0 46c120 18 240 18 360 0s240-18 360 0 240 18 360 0 240-18 360 0v24H0z"/></svg>
<svg class="w3" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="#E7F3F4" d="M0 54c120-12 240-12 360 0s240 12 360 0 240-12 360 0 240 12 360 0v16H0z"/></svg>
</div>'''

def head(title, desc, page):
    url = SITE + "/" + ("milandhoo/" if MIL else "") + ("" if page == "index.html" else page)
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#071B2C">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE_NAME}">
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
<link rel="icon" href="{AP}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{AP}favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{AP}apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="stylesheet" href="{AP}style.css?v={V}">
<script src="{AP}data.js?v={V}" defer></script>
<script src="{AP}app.js?v={V}" defer></script>
</head>
<body data-theme="{THEME[page]}"{MIL_ATTR}>
<a class="skip" href="#main">Skip to content</a>
'''

def nav(page):
    links = "".join(f'<li><a href="{f}"{" aria-current=\"page\"" if f==page else ""}>{label}</a></li>' for f,_,label,_s in PAGES)
    return f'''<header class="site-header"><div class="wrap nav">
<a class="brand" href="index.html"><img src="{AP}favicon.svg" alt="" width="30" height="30"><span class="wordmark"><span class="wordmark-name">{SITE_NAME}</span><small>{TAG}</small></span></a>
<nav aria-label="Main"><ul class="nav-links">{links}</ul></nav>
</div></header>
'''

def foot(page):
    tabs = "".join(f'<a href="{f}"{" aria-current=\"page\"" if f==page else ""}>{icon(k)}<span>{label}</span></a>' for f,k,_l,label in PAGES)
    return f'''<footer class="site-footer"><div class="wrap">
<p>Created by YAVE 🌊</p>
</div></footer>
<nav class="tabbar" aria-label="Pages"><span class="tab-pill" aria-hidden="true"></span>{tabs}</nav>
</body>
</html>
'''

def page_head(eyebrow, h1, lede, fx=""):
    return f'''<section class="page-head"><canvas class="wind-field" aria-hidden="true"></canvas>{fx}<div class="glow" aria-hidden="true"></div><div class="wrap">
<span class="eyebrow">{eyebrow}</span><h1>{h1}</h1><p>{lede}</p></div>{WAVES}</section>
'''

WINDY_Q = ("lat=6.29&amp;lon=73.24&amp;zoom=7&amp;overlay=wind&amp;product=ecmwf&amp;level=surface&amp;metricWind=km%2Fh&amp;marker=true" if MIL
           else "lat=3.5&amp;lon=73.3&amp;zoom=5&amp;overlay=wind&amp;product=ecmwf&amp;level=surface&amp;metricWind=km%2Fh&amp;marker=false")
DIST_TILE = (f'<div class="tiny">From Sh. Milandhoo (approx.)</div><div class="n">~<span data-count="{MIL_DIST}">{MIL_DIST_TXT}</span><small>km</small></div>' if MIL
             else '<div class="tiny">East of Malé</div><div class="n"><span data-count="1040">1,040</span><small>km</small></div>')
# Northern atolls outlook: text comes from ST.regions.north in assets/data.js at runtime, so the 3-hourly refresh keeps it current.
NORTH_CARD = '''<section class="card reveal north-card" id="northOutlook">
<h2>Northern atolls outlook</h2>
<p class="sub">Sh. Milandhoo is in Shaviyani, one of the northern atolls. This is the MMS outlook for the northern atolls — not a separate forecast for Milandhoo.</p>
<ul class="bits">
<li data-r="expect"></li>
<li data-r="when"></li>
<li data-r="good"></li>
</ul>
<p class="note">Distance is approximate, measured from Sh. Milandhoo to the system's 7 December position.</p>
</section>
''' if MIL else ""
# ---------------- index ----------------
index = head(f"{SITE_NAME} · Milandhoo" if MIL else f"{SITE_NAME} · {SITE_TAGLINE}",
  "A calm, plain-English guide for Sh. Milandhoo to the depression east of the Maldives: what is expected, when, and exactly what to do. Based on the MMS northern atolls outlook." if MIL else
  "A calm, plain-English guide to the depression east of Malé: what is expected, when, and exactly what to do. You have days to prepare.", "index.html") + nav("index.html") + f'''
<section class="hero"><canvas class="wind-field" aria-hidden="true"></canvas><canvas class="rain-field" aria-hidden="true"></canvas><div class="glow" aria-hidden="true"></div><div class="wrap">
<span class="eyebrow">{UPDATED}</span>
<h1 class="wordmark-name">{SITE_NAME}</h1>
<p class="hero-tag">{TAG}</p>
<p class="lede">{"What is expected for Sh. Milandhoo, when, and what to do — 10–14 December 2026." if MIL else "What is expected, when, and what to do — 10–14 December 2026."}</p>
<div class="glass" id="dayCard">
<div class="glass-top"><span class="pill-ghost">{"Sh. Milandhoo · pick a day in December" if MIL else "Maldives waters · pick a day in December"}</span><span class="muted-w" data-f="long">Monday 7 December</span></div>
<div class="chips dark" style="margin-top:14px" role="group" aria-label="Choose a day"></div>
<div class="big-row" aria-live="polite"><span class="big" data-f="big">40–50</span><span class="unit" data-f="unit">km/h</span><span class="stage" data-f="stage">Depression (RSMC)</span></div>
<div class="tiny" style="margin-top:6px">Sustained wind · RSMC sea-area forecast, via MV+ · swipe to change day</div>
<div class="scale" role="img" aria-label="Wind colour scale from calm at 0 to strong at 100 kilometres per hour"><div class="scale-bar"></div><div class="scale-ticks"><span>0</span><span>40</span><span>70</span><span>100 km/h</span></div></div>
<div class="hair"></div>
<div class="stats">
<div><div class="tiny">Gusts</div><div class="v" data-f="gusts">60 km/h</div></div>
<div><div class="tiny">Sea</div><div class="v" data-f="seaShort">Slight, 2–4 ft</div></div>
<div><div class="tiny">Rain</div><div class="v" data-f="rainShort">Isolated showers</div></div>
<div><div class="tiny">MMS outlook</div><div class="v">10–14 Dec</div></div>
</div>
<div class="spark-row"><span class="muted-w">Wind outlook, 7–11 Dec</span><svg id="spark" viewBox="0 0 300 76" role="img" aria-label="Upper end of sustained wind rising from 50 to 90 km/h between 7 and 11 December"></svg></div>
</div>
</div>{WAVES}</section>
<main id="main"><div class="wrap stack">
{NORTH_CARD}<div class="strip reveal">
<div class="s">{DIST_TILE}</div>
<div class="s"><div class="tiny">Years of MMS records</div><div class="n">~<span data-count="80">80</span><small>yrs</small></div></div>
<div class="s"><div class="tiny">Calm on land until</div><div class="n">~10<small>Dec</small></div></div>
<div class="s"><div class="tiny">Crossing window</div><div class="n">10–12<small>Dec</small></div></div>
</div>
<section class="card reveal"><h2>First, the steady facts</h2><p class="sub">From MMS and local authorities.</p>
<div class="grid two">
<div class="tile icon lift">{ico("globe")}<div><div class="t">Close to the equator</div><ul class="bits"><li>Strong cyclones rarely threaten the Maldives (MMS).</li><li>The islands sit so close to the equator that the spin that powers cyclones is practically absent.</li></ul></div></div>
<div class="tile icon lift">{ico("calendar")}<div><div class="t">About 80 years of records</div><p>No cyclone has passed directly over the Maldives in about 80 years (MMS).</p></div></div>
<div class="tile icon lift">{ico("wave")}<div><div class="t">A seasonal pattern</div><ul class="bits"><li>December starts the northeast monsoon.</li><li>Westward-moving rain systems are a regular seasonal feature (MMS, via edition.mv).</li></ul></div></div>
<div class="tile icon lift">{ico("shield")}<div><div class="t">Time to prepare</div><ul class="bits"><li>Calm conditions expected until about 10 December.</li><li>NDMA, MNDF, Police, Red Crescent, the Health Protection Agency and MMS have already met to coordinate.</li><li>Councils are preparing pumps and sandbags.</li></ul></div></div>
</div>
<p class="note">MMS expects widespread rain, strong winds and rough seas from 10 to 14 December. Some islands may flood.</p>
</section>
</div></main>
''' + foot("index.html")

# ---------------- map ----------------
mapp = head(f"{SITE_NAME} · Milandhoo · Storm map" if MIL else f"{SITE_NAME} · Storm map",
  "Scrub through 7–14 December and see the depression's approximate path toward the Maldives, with Sh. Milandhoo marked and the wind forecast for each day." if MIL else
  "Scrub through 7–14 December and see the depression's approximate path toward the Maldives, with the wind forecast for each day.", "map.html") + nav("map.html") + page_head(
  "Storm map", "The days ahead", "Swipe the day cards or drag the scrubber to move the marker. Sh. Milandhoo is marked on the map." if MIL else "Swipe the day cards or drag the scrubber to move the marker.") + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal" id="liveWind">
<h2>Live wind map</h2>
<div class="windy-wrap">
<iframe title="Live ECMWF surface wind forecast for the Maldives, from Windy.com" src="https://embed.windy.com/embed.html?type=map&amp;location=coordinates&amp;{WINDY_Q}&amp;calendar=now" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allow="fullscreen" allowfullscreen></iframe>
</div>
<p class="note">Live forecast model by Windy.com (ECMWF). Model guidance, not an official warning.</p>
</section>
<section class="card reveal"><h2>Pick a day</h2><p class="sub">Swipe the cards, drag the scrubber, or tap a day marker on the map.</p>
<div class="rail" id="dayRail" aria-label="Days, 7 to 14 December"></div>
<p class="swipe-hint">Swipe for more days</p>
<div class="scrub-wrap"><label class="tiny" for="scrub">Timeline scrubber</label>
<div class="scrub-ui">
<div class="scrub-track" aria-hidden="true"><div class="scrub-fill" id="scrubFill"></div></div>
<input class="scrub" id="scrub" type="range" min="0" max="7" step="1" value="0">
</div>
<div class="ticks" aria-hidden="true"><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span><span>13</span><span>14</span></div></div>
<div class="map-bleed"><svg id="map" viewBox="0 0 520 340" role="img" aria-label="Schematic map of the depression's approximate track toward the Maldives"></svg></div>
<ul class="bits note-bits"><li>Schematic only: approximate and not to scale.</li><li>Only the 7 December position and the MMS 10–12 December crossing window come from bulletins.</li><li>Day markers and the shaded band follow the west-southwest heading, to show the idea.</li></ul>
</section>
<section class="card reveal"><h2>Wind forecast</h2><p class="sub">Tap a day for its figures. RSMC sea-area forecast as reported by MV+; island conditions can differ.</p>
<div class="scale" role="img" aria-label="Wind colour scale from calm at 0 to strong at 100 kilometres per hour"><div class="scale-bar"></div><div class="scale-ticks"><span>0</span><span>40</span><span>70</span><span>100 km/h</span></div></div>
<svg id="chart" viewBox="0 0 520 220" role="img" aria-label="Forecast sustained wind range and gusts, 7 to 11 December" style="width:100%;display:block"></svg>
<p class="chart-tip" id="chartTip" aria-live="polite"></p>
<p class="note">No wind figures have been published yet for 12 to 14 December.</p>
</section>
</div></main>
''' + foot("map.html")

# ---------------- atoll ----------------
atoll = head(f"{SITE_NAME} · Milandhoo · Your atoll" if MIL else f"{SITE_NAME} · Your atoll",
  "Sh. Milandhoo on a stylised chain of Maldives atolls, with the MMS northern atolls outlook for 7–14 December." if MIL else
  "Find your island on a stylised chain of Maldives atolls and see the MMS regional outlook for 7–14 December.", "atoll.html") + nav("atoll.html") + page_head(
  "Your atoll", "Sh. Milandhoo on the chain" if MIL else "Find your place on the chain",
  "Shaviyani is selected, with Milandhoo marked. Tap a neighbouring atoll to compare. Colours follow the MMS outlook for the north, centre and south — not a separate forecast for each atoll." if MIL else
  "Search for an island, or tap an atoll. Colours follow the MMS outlook for the north, centre and south — not a separate forecast for each atoll.") + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal" id="atollApp">
<h2>The atoll chain</h2>
<p class="sub">{"Pick a day. Shaviyani opens with Milandhoo marked; tap another atoll or search for an island." if MIL else "Pick a day, then tap an atoll or search for an inhabited island."}</p>
<label class="tiny" for="islandFind">Find my island</label>
<div class="find">
<input class="find-input" id="islandFind" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="{"Try Milandhoo, Funadhoo, Kulhudhuffushi…" if MIL else "Try Malé, Kulhudhuffushi, Hithadhoo…"}" aria-autocomplete="list" aria-controls="islandSugs" aria-expanded="false">
<ul class="sugs" id="islandSugs" role="listbox" hidden></ul>
</div>
<div class="chips" id="atollDays" role="group" aria-label="Choose a day"></div>
<div class="scrub-wrap">
<label class="tiny" for="atollScrub">Timeline scrubber</label>
<div class="scrub-ui">
<div class="scrub-track" aria-hidden="true"><div class="scrub-fill" id="atollScrubFill"></div></div>
<input class="scrub" id="atollScrub" type="range" min="0" max="7" step="1" value="0">
</div>
<div class="ticks" aria-hidden="true"><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span><span>13</span><span>14</span></div>
</div>
<div class="atoll-layout">
<div class="chain-wrap">
<div class="sea-frame">{SEA}<svg id="atollChain" viewBox="0 0 360 980" role="img" aria-label="Stylised north-to-south chain of Maldives atolls"></svg></div>
<div class="scale scale-outlook" role="img" aria-label="Colour scale for the MMS regional outlook, from not yet or calm through to higher expected weather">
<div class="scale-bar"></div>
<div class="scale-ticks"><span>Calm / not yet</span><span>Higher outlook</span></div>
</div>
<p class="note">Colours inherit the north, central or south outlook already published. MMS has not issued a separate day-by-day forecast for each atoll.</p>
</div>
<div class="sheet-backdrop" id="sheetBackdrop" hidden></div>
<aside class="sheet" id="atollSheet" hidden role="dialog" aria-labelledby="sheetTitle" aria-modal="true">
<div class="sheet-head">
<h3 id="sheetTitle">Choose an atoll</h3>
<button type="button" class="sheet-close" id="sheetClose" aria-label="Close atoll details">Close</button>
</div>
<p class="tiny" id="sheetRegion"></p>
<span class="status-pill before" id="sheetPill"></span>
<ul class="bits" id="sheetBits"></ul>
<p class="sheet-safe">Stay safe: <a href="ready.html">Get ready</a> · <a href="emergency.html">Emergency numbers</a></p>
</aside>
</div>
</section>
</div></main>
''' + foot("atoll.html")

# ---------------- ready ----------------
ready = head(f"{SITE_NAME} · Milandhoo · Get ready" if MIL else f"{SITE_NAME} · Get ready",
  "A simple, calm checklist to prepare your home, family, harbour and boats on Sh. Milandhoo for the rain, wind and rough seas expected on 10–14 December." if MIL else
  "A simple, calm checklist to prepare your home, family and boat for the rain, wind and rough seas expected in the Maldives on 10–14 December.", "ready.html") + nav("ready.html") + page_head(
  "Get ready", "Am I ready?", "Simple, low-cost steps for island life on Sh. Milandhoo. Worth doing even if the weather turns out milder." if MIL else "Simple, low-cost steps. Worth doing even if the weather turns out milder.", fx=FX_SUN) + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal" id="readyCard"><h2>{"Your checklist for Milandhoo" if MIL else "Your checklist"}</h2><p class="sub">Tap what you have already done. Your ticks stay on this device only.</p>
<div class="checks" id="checks"></div>
<div class="ready-head"><span class="ready-count" id="readyCount">0 of 8</span><span class="tiny">done</span></div>
<div class="progress" role="progressbar" aria-label="Checklist progress" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"><div id="progress"></div></div>
<p class="ready-msg" id="readyMsg" aria-live="polite"></p>
<button class="linkbtn" id="resetReady" type="button">Clear my ticks</button>
</section>
<section class="card reveal"><h2>At home</h2><p class="sub">From NDMA, the Maldivian Red Crescent and MMS guidance.</p>
<ol class="steps">
<li><b>Get sandbags ready</b>{"Place them at doorways and low-lying spots on the island now, not once water is at the door." if MIL else "Place them at doorways and low spots now, not once water is at the door."}</li>
<li><b>Move valuables up</b>Lift electrical appliances and valuables off the floor, out of reach of floodwater.</li>
<li><b>Test water pumps</b>{"Check pumps held by the island council or households." if MIL else "Check pumps held by island councils or households."}</li>
<li><b>Secure roofs and loose items</b>{"Fasten roofing; bring in or tie down rooftop and yard items, and anything loose near the shore." if MIL else "Fasten roofing; bring in or tie down balcony, rooftop and yard items. Keep windows and doors closed in high-rises."}</li>
<li><b>Trim trees and palms</b>Cut branches that could fall and cause damage.</li>
<li><b>Stock essentials</b>Keep essential supplies on hand and phones charged (NDMA).</li>
<li><b>Check on neighbours</b>Look in on elderly neighbours, people with disabilities and families in exposed areas. Pass on accurate updates in the languages spoken around you.</li>
</ol></section>
<section class="sand reveal"><div class="t">{"Harbour, fishermen and boat operators" if MIL else "Fishermen and boat operators"}</div>
<ul class="bits">
{"<li>Secure boats in the harbour and check moorings well before the weather changes.</li>" if MIL else ""}<li>RSMC: do not go out to sea.</li>
<li>Rough to high seas are forecast through 11 December.</li>
<li>Check the latest MMS update before any sea trip.</li>
<li>Check moorings and safety equipment.</li>
<li>Secure vessels well before the weather changes.</li>
<li>Follow NDMA and MNDF instructions.</li>
</ul></section>
</div></main>
''' + foot("ready.html")

# Milandhoo-local contacts: from the emergency-contacts graphic Mohamed provided (user-provided, not checked online).
MIL_LOCAL = [
  ("Milandhoo Council", ["7993116", "7382743", "9337722"]),
  ("STELCO (electricity)", ["7300805", "7774658"]),
  ("Milandhoo Police", ["9183997", "9935502"]),
  ("Health Centre", ["6540519", "9990542", "7734558"]),
  ("Milandhoo School", ["7577978", "7747677", "9888345"]),
  ("MTCC", ["7903795", "7535565"]),
  ("RDC", ["7795015", "9702000", "9923405"]),
]
def _mil_tile(name, nums):
    rows = "".join(f'<a class="numline" href="tel:+960{n}" aria-label="Call {name}, {n}"><span class="num">{n}</span><span class="call">Tap to call</span></a>' for n in nums)
    return f'<div class="tel local lift">{rows}<span class="name">{name}</span></div>'
MIL_CONTACTS = ('''<section class="card reveal" id="milContacts"><h2>Milandhoo</h2><p class="sub">Local contacts on Sh. Milandhoo. Tap a number to call it.</p>
<div class="grid sm local-grid">''' + "".join(_mil_tile(n, nums) for n, nums in MIL_LOCAL) + "</div>\n</section>\n") if MIL else ""
# ---------------- emergency ----------------
NUMS = [("119","Police Service"),("118","Fire and Rescue Service"),("100","National Ambulance Service"),("191","Coast Guard (MNDF)"),
        ("115","National Disaster Management Authority"),("3333456","NDMA landline"),("1425","Maldivian Red Crescent"),("1622","Malé City Council flood hotline (Malé)")]
tels = "".join(f'<a class="tel lift" href="tel:{n}"><span class="num">{n}</span><span class="name">{name}</span><span class="call">Tap to call</span></a>' for n,name in NUMS)
emerg = head(f"{SITE_NAME} · Milandhoo · Emergency numbers" if MIL else f"{SITE_NAME} · Emergency numbers",
  "Verified Maldives emergency numbers: police, fire and rescue, ambulance, coast guard, NDMA and the Maldivian Red Crescent. Tap to call.", "emergency.html") + nav("emergency.html") + page_head(
  "Emergency", "Help is a tap away", "Keep these handy. On a phone, tap a number to call it.", fx=FX_BEAM) + f'''
<main id="main"><div class="wrap stack">
{MIL_CONTACTS}<section class="card reveal"><h2>{"National emergency numbers" if MIL else "Emergency numbers"}</h2><p class="sub">Listed on the NDMA website (ndma.gov.mv), except the Malé City Council hotline.</p>
<div class="grid sm">{tels}</div>
</section>
</div></main>
''' + foot("emergency.html")

OUT = "milandhoo" if MIL else "."
os.makedirs(OUT, exist_ok=True)
for name, html in [("index.html", index), ("map.html", mapp), ("atoll.html", atoll), ("ready.html", ready), ("emergency.html", emerg)]:
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(html)
with open(os.path.join(OUT, "site.webmanifest"), "w") as f:
    _nm = SITE_NAME + (" · Milandhoo" if MIL else "")
    f.write('{"name":' + json.dumps(_nm) + ',"short_name":' + json.dumps(SITE_NAME) + ',"start_url":"index.html","display":"standalone","background_color":"#E7F3F4","theme_color":"#071B2C","icons":[{"src":"' + AP + 'apple-touch-icon.png","sizes":"180x180","type":"image/png"},{"src":"' + AP + 'icon-512.png","sizes":"512x512","type":"image/png"}]}\n')
print("generated", SITE)

# Running `python3 gen.py` builds the national site and then the separate /milandhoo/ copy,
# so a data.js refresh that regenerates the site keeps both copies current.
if not MIL and "--national-only" not in sys.argv:
    import subprocess
    subprocess.run([sys.executable, os.path.abspath(__file__), "milandhoo"], check=True)
