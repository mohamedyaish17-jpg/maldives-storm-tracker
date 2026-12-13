#!/usr/bin/env python3
"""Tiny generator: writes the five HTML pages with a shared header, tab bar and footer.
Run `python3 gen.py` after editing. Output files are committed, so no build step is needed to host."""
import os, json, re
SITE = os.environ.get("SITE_URL", "https://maldives-storm-tracker.onrender.com").rstrip("/")
# Public brand name — change this one string (and ST.siteName in assets/data.js) when a new name is chosen.
SITE_NAME = "Kanduhiyaa"
SITE_TAGLINE = "Maldives Storm Tracker"
V = "41"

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
    url = SITE + "/" + ("" if page == "index.html" else page)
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
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="stylesheet" href="assets/style.css?v={V}">
<script src="assets/data.js?v={V}" defer></script>
<script src="assets/app.js?v={V}" defer></script>
</head>
<body data-theme="{THEME[page]}">
<a class="skip" href="#main">Skip to content</a>
'''

def nav(page):
    links = "".join(f'<li><a href="{f}"{" aria-current=\"page\"" if f==page else ""}>{label}</a></li>' for f,_,label,_s in PAGES)
    return f'''<header class="site-header"><div class="wrap nav">
<a class="brand" href="index.html"><img src="assets/favicon.svg" alt="" width="30" height="30"><span class="wordmark"><span class="wordmark-name">{SITE_NAME}</span><small>{SITE_TAGLINE}</small></span></a>
<nav aria-label="Main"><ul class="nav-links">{links}</ul></nav>
</div></header>
'''

def foot(page):
    tabs = "".join(f'<a href="{f}"{" aria-current=\"page\"" if f==page else ""}>{icon(k)}<span>{label}</span></a>' for f,k,_l,label in PAGES)
    return f'''<footer class="site-footer"><div class="wrap">
<p class="credit"><img class="yave-logo" src="assets/yave-logo.png?v={V}" alt="YAVE" width="33" height="22" decoding="async">Created by YAVE 🌊</p>
</div></footer>
<nav class="tabbar" aria-label="Pages"><span class="tab-pill" aria-hidden="true"></span>{tabs}</nav>
</body>
</html>
'''

def page_head(eyebrow, h1, lede, fx=""):
    return f'''<section class="page-head"><canvas class="wind-field" aria-hidden="true"></canvas>{fx}<div class="glow" aria-hidden="true"></div><div class="wrap">
<span class="eyebrow">{eyebrow}</span><h1>{h1}</h1><p>{lede}</p></div>{WAVES}</section>
'''

# ---------------- index ----------------
index = head(f"{SITE_NAME} · {SITE_TAGLINE}",
  "A calm, plain-English guide to Kaani for the Maldives: what happened, where things stand now, and what to do next.", "index.html") + nav("index.html") + f'''
<section class="hero"><canvas class="wind-field" aria-hidden="true"></canvas><canvas class="rain-field" aria-hidden="true"></canvas><div class="glow" aria-hidden="true"></div><div class="wrap">
<span class="eyebrow">{UPDATED}</span>
<h1 class="wordmark-name">{SITE_NAME}</h1>
<p class="hero-tag">{SITE_TAGLINE}</p>
<p class="lede">Kaani has passed. Normal weather from MMS since 4 AM, 12 December 2026.</p>
<div class="glass" id="dayCard">
<div class="glass-top"><span class="pill-ghost">Maldives waters · pick a day in December</span><span class="muted-w" data-f="long">Monday 7 December</span></div>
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
<div class="spark-row"><span class="muted-w">Wind outlook, 7–11 Dec</span><svg id="spark" viewBox="0 0 300 76" role="img" aria-label="Upper end of sustained wind rising from 50 to 115 km/h between 7 and 11 December"></svg></div>
</div>
</div>{WAVES}</section>
<main id="main"><div class="wrap stack">
<div class="strip reveal">
<div class="s"><div class="tiny">SW of Malé</div><div class="n"><span data-count="290">290</span><small>km</small></div></div>
<div class="s"><div class="tiny">Years of MMS records</div><div class="n">~<span data-count="80">80</span><small>yrs</small></div></div>
<div class="s"><div class="tiny">Crossed near Kadhdhoo</div><div class="n">11<small>Dec</small></div></div>
<div class="s"><div class="tiny">MMS normal weather from</div><div class="n">12<small>Dec</small></div></div>
</div>
<section class="card reveal"><h2>First, the steady facts</h2><p class="sub">From MMS and local authorities.</p>
<div class="grid two">
<div class="tile icon lift">{ico("globe")}<div><div class="t">Close to the equator</div><ul class="bits"><li>Strong cyclones rarely threaten the Maldives (MMS).</li><li>The islands sit so close to the equator that the spin that powers cyclones is practically absent.</li></ul></div></div>
<div class="tile icon lift">{ico("calendar")}<div><div class="t">About 80 years of records</div><p>Before Kaani, no cyclone had passed directly over the Maldives in about 80 years (MMS).</p></div></div>
<div class="tile icon lift">{ico("wave")}<div><div class="t">A seasonal pattern</div><ul class="bits"><li>December starts the northeast monsoon.</li><li>Westward-moving rain systems are a regular seasonal feature (MMS, via edition.mv).</li></ul></div></div>
<div class="tile icon lift">{ico("shield")}<div><div class="t">Where things stand</div><ul class="bits"><li>Kaani crossed the Maldives close to Kadhdhoo (Laamu) early on 11 December.</li><li>MMS declared normal weather from 4 AM on 12 December. No active MMS alerts.</li><li>The nationwide state of disaster was scaled back to a State of Regional Disaster for Meemu, Faafu, Dhaalu, Thaa and Laamu.</li></ul></div></div>
</div>
<p class="note">MMS: Kaani is no longer expected to significantly affect the Maldives. The State of Regional Disaster for Meemu, Faafu, Dhaalu, Thaa and Laamu stays in force for 30 days from 12 December to support recovery.</p>
</section>
</div></main>
''' + foot("index.html")

# ---------------- map ----------------
mapp = head(f"{SITE_NAME} · Storm map",
  "Scrub through 7–14 December and see Kaani's approximate path past the Maldives, with the wind forecast for each day.", "map.html") + nav("map.html") + page_head(
  "Storm map", "Kaani's path, day by day", "Swipe the day cards or drag the scrubber to move the marker.") + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal" id="liveWind">
<h2>Live wind map</h2>
<div class="windy-wrap">
<iframe title="Live ECMWF surface wind forecast for the Maldives, from Windy.com" src="https://embed.windy.com/embed.html?type=map&amp;location=coordinates&amp;lat=3.5&amp;lon=73.3&amp;zoom=5&amp;overlay=wind&amp;product=ecmwf&amp;level=surface&amp;metricWind=km%2Fh&amp;marker=false&amp;calendar=now" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allow="fullscreen" allowfullscreen></iframe>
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
<div class="map-bleed"><svg id="map" viewBox="0 0 520 340" role="img" aria-label="Schematic map of Kaani's approximate track past the Maldives"></svg></div>
<div class="track-now" id="trackNow" aria-live="polite"></div>
<ul class="bits note-bits"><li>Track: RSMC New Delhi, observed to 11:00 PM 11 Dec; forecast from IMD National Bulletin No. 35, issued 1:30 AM MVT 12 Dec.</li><li>Crossed the east coast of the Maldives close to Kadhdhoo (Laamu) between 1:00 and 2:00 AM 11 Dec as a severe cyclonic storm; landfall process completed by 10:00 AM (RSMC).</li><li>At 11:00 PM 11 Dec: a deep depression near 2.5°N, 71.5°E, about 290 km southwest of Malé, moving west at 10 km/h; 50–60 km/h, gusts 70 km/h (RSMC).</li><li>MMS Alert White, Raa to Meemu, ended at 2:00 AM 12 Dec.</li><li>MMS, 12 Dec: Kaani no longer expected to significantly affect the Maldives; normal weather from 4:00 AM 12 Dec. No active MMS alerts on 13 Dec.</li><li>12 Dec: the nationwide state of disaster was scaled back to a State of Regional Disaster for Meemu, Faafu, Dhaalu, Thaa and Laamu, for 30 days.</li><li>A depression by the morning of 12 Dec; a well-marked low near 2.6°N, 70.0°E by 5:00 PM 12 Dec, far to the west (RSMC).</li><li>Schematic only: approximate and not to scale.</li></ul>
</section>
<section class="card reveal"><h2>Wind forecast</h2><p class="sub">Tap a day for its figures. RSMC forecast for along and off the Maldives; island conditions can differ.</p>
<div class="scale" role="img" aria-label="Wind colour scale from calm at 0 to strong at 100 kilometres per hour"><div class="scale-bar"></div><div class="scale-ticks"><span>0</span><span>40</span><span>70</span><span>100 km/h</span></div></div>
<svg id="chart" viewBox="0 0 520 220" role="img" aria-label="Forecast sustained wind range and gusts, 7 to 11 December" style="width:100%;display:block"></svg>
<p class="chart-tip" id="chartTip" aria-live="polite"></p>
<p class="note">Chart: 7–11 Dec. RSMC: 50–60 km/h, gusts 70 km/h near the centre at 11 PM 11 Dec; 40–50 km/h, gusts 60 km/h, along and off the Maldives by the morning of 12 Dec, then decreasing. None yet for 13–14 Dec.</p>
</section>
</div></main>
''' + foot("map.html")

# ---------------- atoll ----------------
atoll = head(f"{SITE_NAME} · Your atoll",
  "Find your island on a stylised chain of Maldives atolls and see the MMS regional outlook for 7–14 December.", "atoll.html") + nav("atoll.html") + page_head(
  "Your atoll", "Find your place on the chain", "Search for an island, or tap an atoll. Colours follow the MMS outlook for the north, centre and south — not a separate forecast for each atoll.") + f'''
<main id="main"><div class="wrap stack">
<section class="card reveal" id="atollApp">
<h2>The atoll chain</h2>
<p class="sub">Pick a day, then tap an atoll or search for an inhabited island.</p>
<label class="tiny" for="islandFind">Find my island</label>
<div class="find">
<input class="find-input" id="islandFind" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Try Malé, Kulhudhuffushi, Hithadhoo…" aria-autocomplete="list" aria-controls="islandSugs" aria-expanded="false">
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
ready = head(f"{SITE_NAME} · Get ready",
  "A simple, calm checklist to keep your home, family and boat safe after Kaani and in future rough weather.", "ready.html") + nav("ready.html") + page_head(
  "Get ready", "Am I ready?", "Simple, low-cost steps. Useful for recovery now and for future rough weather.", fx=FX_SUN) + f'''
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
<li><b>Move valuables up</b>Lift electrical appliances and valuables off the floor, out of reach of floodwater.</li>
<li><b>Test water pumps</b>Check pumps held by island councils or households.</li>
<li><b>Secure roofs and loose items</b>Fasten roofing; bring in or tie down balcony, rooftop and yard items. Keep windows and doors closed in high-rises.</li>
<li><b>Trim trees and palms</b>Cut branches that could fall and cause damage.</li>
<li><b>Stock essentials</b>Keep essential supplies on hand and phones charged (NDMA).</li>
<li><b>Check on neighbours</b>Look in on elderly neighbours, people with disabilities and families in exposed areas. Pass on accurate updates in the languages spoken around you.</li>
</ol></section>
<section class="sand reveal"><div class="t">Fishermen and boat operators</div>
<ul class="bits">
<li>MMS declared normal weather from 4 AM on 12 December. No active MMS alerts.</li>
<li>RSMC had advised fishermen not to go out along and off the Maldives until 12 December.</li>
<li>Check the latest MMS update before any sea trip.</li>
<li>Check moorings and safety equipment.</li>
<li>Secure vessels well before rough weather arrives.</li>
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
PHONE_SVG = ('<svg class="ph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
             '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>')
def cue():
    return f'<span class="call">{PHONE_SVG}<span class="cue-d">Call</span><span class="cue-m">Tap to call</span></span>'
def _mil_tile(name, nums):
    rows = "".join(f'<a class="numline" href="tel:+960{n}" aria-label="Call {name}, {n}"><span class="num">{n}</span>{cue()}</a>' for n in nums)
    return f'<div class="tel local lift"><span class="name">{name}</span><div class="numlist">{rows}</div></div>'
MIL_CONTACTS = ('''<section class="card reveal" id="milContacts"><h2>Milandhoo</h2><p class="sub">Local contacts on Sh. Milandhoo. Tap a number to call it.</p>
<div class="grid contact-grid local-grid">''' + "".join(_mil_tile(n, nums) for n, nums in MIL_LOCAL) + "</div>\n</section>\n")
# ---------------- emergency ----------------
NUMS = [("119","Police Service"),("118","Fire and Rescue Service"),("100","National Ambulance Service"),("191","Coast Guard (MNDF)"),
        ("115","National Disaster Management Authority"),("3333456","NDMA landline"),("1425","Maldivian Red Crescent"),("1622","Malé City Council flood hotline (Malé)")]
tels = "".join(f'<a class="tel nat lift" href="tel:{n}"><span class="name">{name}</span><span class="numline"><span class="num">{n}</span>{cue()}</span></a>' for n,name in NUMS)
emerg = head(f"{SITE_NAME} · Emergency numbers",
  "Verified Maldives emergency numbers: police, fire and rescue, ambulance, coast guard, NDMA and the Maldivian Red Crescent. Tap to call.", "emergency.html") + nav("emergency.html") + page_head(
  "Emergency", "Help is a tap away", "Keep these handy. On a phone, tap a number to call it.", fx=FX_BEAM) + f'''
<main id="main"><div class="wrap stack">
{MIL_CONTACTS}<section class="card reveal"><h2>National emergency numbers</h2><p class="sub">Listed on the NDMA website (ndma.gov.mv), except the Malé City Council hotline.</p>
<div class="grid contact-grid">{tels}</div>
</section>
</div></main>
''' + foot("emergency.html")

for name, html in [("index.html", index), ("map.html", mapp), ("atoll.html", atoll), ("ready.html", ready), ("emergency.html", emerg)]:
    with open(name, "w", encoding="utf-8") as f:
        f.write(html)
with open("site.webmanifest","w") as f:
    f.write('{"name":' + json.dumps(SITE_NAME) + ',"short_name":' + json.dumps(SITE_NAME) + ',"start_url":"index.html","display":"standalone","background_color":"#E7F3F4","theme_color":"#071B2C","icons":[{"src":"assets/apple-touch-icon.png","sizes":"180x180","type":"image/png"},{"src":"assets/icon-512.png","sizes":"512x512","type":"image/png"}]}\n')
print("generated", SITE)
