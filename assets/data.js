/* All figures come from MMS and RSMC New Delhi bulletins as reported up to 8 Dec 2026 (as of 8:35 AM MVT). */
window.ST = {
  siteName: "Kanduhiyaa",
  asOf: "8:35 AM MVT, 8 Dec 2026",
  days: [
    {short:"Mon 7",num:7,wd:"Mon",long:"Monday 7 December",stage:"Depression (RSMC)",wind:"40–50 km/h",gusts:"60 km/h",sea:"Slight, 2–4 ft at Hulhulé (MMS)",seaShort:"Slight, 2–4 ft",rain:"Isolated showers at Hulhulé (MMS)",rainShort:"Isolated showers",tip:"A good day to start preparing. Wind is RSMC sea-area; MMS showed light winds in Malé at 5 PM."},
    {short:"Tue 8",num:8,wd:"Tue",long:"Tuesday 8 December",stage:"Deep depression expected today (RSMC, MMS)",wind:"50–60 km/h",gusts:"70 km/h",sea:"Very rough at sea (RSMC)",seaShort:"Very rough at sea",rain:"MMS expects no significant weather change today or tomorrow",rainShort:"No big change",tip:"Land conditions expected to stay calm until about 10 December."},
    {short:"Wed 9",num:9,wd:"Wed",long:"Wednesday 9 December",stage:"Could become a cyclonic storm around this day (RSMC, MMS)",wind:"60–70 km/h",gusts:"80 km/h",sea:"High seas (RSMC)",seaShort:"High seas",rain:"7.5 mm forecast for Malé (MMS site)",rainShort:"7.5 mm in Malé",tip:"A good day to finish your checklist — still calm on land."},
    {short:"Thu 10",num:10,wd:"Thu",long:"Thursday 10 December",stage:"Cyclonic storm; severe cyclonic storm by Thursday night (RSMC)",wind:"70–80 km/h",gusts:"Up to 90 km/h",sea:"High seas (RSMC); waves 4–7 ft (MMS, via edition.mv)",seaShort:"High seas, 4–7 ft",rain:"Widespread rain, heavy showers, thunderstorms; 22.2 mm forecast for Malé",rainShort:"22.2 mm in Malé",tip:"MMS expects effects to reach the Maldives from today. Keep an eye on MMS updates."},
    {short:"Fri 11",num:11,wd:"Fri",long:"Friday 11 December",stage:"Severe cyclonic storm into Friday morning, then easing (RSMC)",wind:"80–90 km/h",gusts:"Up to 100 km/h",sea:"High seas persist through 11 Dec (RSMC)",seaShort:"High seas",rain:"Rain and heavy showers; flooding possible on some islands (MMS)",rainShort:"Rain, heavy showers",tip:"Among the worst days MMS expects, especially in the central atolls. RSMC: 90–100 km/h, gusts 110 km/h near the storm's centre (Thu night–Fri morning). Stay off the water; follow NDMA and MMS."},
    {short:"Sat 12",num:12,wd:"Sat",long:"Saturday 12 December",stage:"MMS crossing window ends",wind:"Not yet forecast",gusts:"Not yet forecast",sea:"Rough seas expected 10–14 Dec (MMS)",seaShort:"Rough seas",rain:"Rain and strong winds (MMS, 10–14 Dec)",rainShort:"Rain",tip:"MMS expects the crossing to finish around today. Rain and strong winds may linger."},
    {short:"Sun 13",num:13,wd:"Sun",long:"Sunday 13 December",stage:"Unsettled weather may continue (MMS)",wind:"Not yet forecast",gusts:"Not yet forecast",sea:"Rough seas (MMS, 10–14 Dec)",seaShort:"Rough seas",rain:"Rain (MMS, 10–14 Dec)",rainShort:"Rain",tip:"The system is expected to have moved west of the Maldives. MMS still forecasts unsettled weather through 14 December."},
    {short:"Mon 14",num:14,wd:"Mon",long:"Monday 14 December",stage:"Unsettled weather may continue (MMS)",wind:"Not yet forecast",gusts:"Not yet forecast",sea:"Rough seas (MMS, 10–14 Dec)",seaShort:"Rough seas",rain:"Rain (MMS, 10–14 Dec)",rainShort:"Rain",tip:"The last day of MMS's current outlook window. Watch for MMS updates on when conditions ease."}
  ],
  lo: [40, 50, 60, 70, 80],
  hi: [50, 60, 70, 80, 90],
  gust: [60, 70, 80, 90, 100],
  /* RSMC New Delhi forecast track (National Bulletin No. 5, issued 2:00 AM MVT 8 Dec), 12-hourly.
     t = hours after 11:00 PM MVT, 7 Dec. Positions are centre positions; day = calendar day of that time in MVT. */
  track: [
    {t:0,  day:7,  lat:3.8, lon:82.5, cat:"Depression",           when:"7 Dec, 11:00 PM"},
    {t:12, day:8,  lat:3.2, lon:81.9, cat:"Deep depression",      when:"8 Dec, 11:00 AM"},
    {t:24, day:8,  lat:2.5, lon:81.0, cat:"Deep depression",      when:"8 Dec, 11:00 PM"},
    {t:36, day:9,  lat:1.8, lon:80.0, cat:"Cyclonic storm",       when:"9 Dec, 11:00 AM"},
    {t:48, day:9,  lat:1.6, lon:79.2, cat:"Cyclonic storm",       when:"9 Dec, 11:00 PM"},
    {t:60, day:10, lat:1.7, lon:78.3, cat:"Cyclonic storm",       when:"10 Dec, 11:00 AM"},
    {t:72, day:10, lat:1.9, lon:77.1, cat:"Severe cyclonic storm",when:"10 Dec, 11:00 PM"},
    {t:84, day:11, lat:2.3, lon:75.9, cat:"Severe cyclonic storm",when:"11 Dec, 11:00 AM"},
    {t:96, day:11, lat:2.6, lon:74.7, cat:"Cyclonic storm",       when:"11 Dec, 11:00 PM"}
  ],
  /* Index into track for each scrubber day 7–14: midday forecast point, or the latest point of that day.
     12–14 Dec have no published track position yet, so they rest on the last forecast point. */
  dayTrack: [0, 1, 3, 5, 7, 8, 8, 8],
  regions: {
    north: {label:"Northern atolls", expect:"An MMS meteorologist named the north, with the central atolls, among the areas likely to feel the greatest impact.", when:"Effects expected from Thu 10 December. MMS outlook runs to 14 December.", good:"MMS has not published a separate day-by-day outlook for the north."},
    central: {label:"Central atolls (including Malé)", expect:"The area MMS expects to be hit hardest. Worst impacts, Malé to Laamu: rain, thunderstorms, strong winds and rough seas.", when:"Effects from Thu 10 December. An MMS meteorologist expects the worst on Friday and Saturday, particularly in the central atolls.", good:"Latest RSMC track runs closer to the central and south; Laamu, Thaa and Meemu worth watching (via The Standard). Some islands could flood at high tide; swell waves possible in some atolls. Malé City Council: pumps operational, sandbag help being arranged."},
    south: {label:"Southern atolls", expect:"Rain and thunderstorms; heavy rain possible on some islands. On 7 December, MMS expected rain across the south over the next 24 hours.", when:"Most significant effects for the Maldives: Thursday 10 to Saturday 12 December.", good:"MMS has not published a separate day-by-day outlook for the south."}
  },
  ready: [
    "Sandbags ready at doorways and low spots",
    "Valuables and electrical appliances moved up off the floor",
    "Water pumps tested (households and island councils)",
    "Roof fixings checked, and balcony, rooftop and yard items secured",
    "Loose branches and palm fronds trimmed",
    "Essential supplies at home and phones charged",
    "Elderly neighbours and families in exposed areas checked on",
    "Boats and moorings secured (if you own or run one)"
  ]
};
