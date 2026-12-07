/* All figures come from MMS and RSMC New Delhi bulletins as reported on 7 Dec 2026 (as of 5:30 PM MVT). */
window.ST = {
  asOf: "5:30 PM MVT, 7 Dec 2026",
  days: [
    {short:"Mon 7",num:7,wd:"Mon",long:"Monday 7 December",stage:"Depression (RSMC)",wind:"40–50 km/h",gusts:"60 km/h",sea:"Slight, 2–4 ft at Hulhulé (MMS)",seaShort:"Slight, 2–4 ft",rain:"Isolated showers at Hulhulé (MMS)",rainShort:"Isolated showers",tip:"A good day to start preparing. Wind figures are RSMC sea-area values; the MMS site showed light winds in Malé at 5 PM."},
    {short:"Tue 8",num:8,wd:"Tue",long:"Tuesday 8 December",stage:"Deep depression expected within 24 hours of 7 Dec (RSMC, MMS)",wind:"50–60 km/h",gusts:"70 km/h",sea:"Very rough at sea (RSMC)",seaShort:"Very rough at sea",rain:"MMS expects no significant weather change today or tomorrow",rainShort:"No big change",tip:"Conditions on land are expected to stay calm until about 10 December, so there is time to get ready."},
    {short:"Wed 9",num:9,wd:"Wed",long:"Wednesday 9 December",stage:"Could become a cyclonic storm around this day (RSMC, MMS)",wind:"60–70 km/h",gusts:"80 km/h",sea:"High seas (RSMC)",seaShort:"High seas",rain:"7.3 mm forecast for Malé (MMS site)",rainShort:"7.3 mm in Malé",tip:"A good day to finish your checklist while the weather is still calm on land."},
    {short:"Thu 10",num:10,wd:"Thu",long:"Thursday 10 December",stage:"MMS crossing window begins (10–12 Dec)",wind:"70–80 km/h",gusts:"Not yet forecast",sea:"High seas (RSMC); waves 4–7 ft (MMS, via edition.mv)",seaShort:"High seas, 4–7 ft",rain:"Widespread rain, heavy showers, thunderstorms; 22.2 mm forecast for Malé",rainShort:"22.2 mm in Malé",tip:"MMS expects effects to reach the Maldives from today. Keep an eye on MMS updates."},
    {short:"Fri 11",num:11,wd:"Fri",long:"Friday 11 December",stage:"MMS crossing window (10–12 Dec)",wind:"80–90 km/h",gusts:"Up to 100 km/h",sea:"High seas persist through 11 Dec (RSMC)",seaShort:"High seas",rain:"Rain and heavy showers; flooding possible on some islands (MMS)",rainShort:"Rain, heavy showers",tip:"One of the days MMS expects the worst weather, especially in the central atolls. Stay off the water and follow NDMA and MMS updates."},
    {short:"Sat 12",num:12,wd:"Sat",long:"Saturday 12 December",stage:"MMS crossing window ends",wind:"Not yet forecast",gusts:"Not yet forecast",sea:"Rough seas expected 10–14 Dec (MMS)",seaShort:"Rough seas",rain:"Rain and strong winds (MMS, 10–14 Dec)",rainShort:"Rain",tip:"MMS expects the crossing to finish around today. Rain and strong winds may linger."},
    {short:"Sun 13",num:13,wd:"Sun",long:"Sunday 13 December",stage:"Unsettled weather may continue (MMS)",wind:"Not yet forecast",gusts:"Not yet forecast",sea:"Rough seas (MMS, 10–14 Dec)",seaShort:"Rough seas",rain:"Rain (MMS, 10–14 Dec)",rainShort:"Rain",tip:"The system is expected to have moved west of the Maldives. MMS still forecasts unsettled weather through 14 December."},
    {short:"Mon 14",num:14,wd:"Mon",long:"Monday 14 December",stage:"Unsettled weather may continue (MMS)",wind:"Not yet forecast",gusts:"Not yet forecast",sea:"Rough seas (MMS, 10–14 Dec)",seaShort:"Rough seas",rain:"Rain (MMS, 10–14 Dec)",rainShort:"Rain",tip:"The last day of MMS's current outlook window. Watch for MMS updates on when conditions ease."}
  ],
  dayT: [0, 0.17, 0.38, 0.6, 0.8, 1, 1, 1],
  lo: [40, 50, 60, 70, 80],
  hi: [50, 60, 70, 80, 90],
  gust: [60, 70, 80, null, 100],
  regions: {
    north: {label:"Northern atolls", expect:"Named by an MMS meteorologist among the areas likely to feel the greatest impact, together with the central atolls.", when:"Effects are expected to reach the Maldives from Thu 10 December, with the MMS outlook running to 14 December.", good:"MMS has not published a separate day-by-day outlook for the north."},
    central: {label:"Central atolls (including Malé)", expect:"The area MMS expects to be hit hardest: worst impacts between Malé and Laamu Atoll, with widespread rain, thunderstorms, strong winds and rough seas.", when:"Effects from Thu 10 December. An MMS meteorologist expects conditions to be worst on Friday and Saturday, particularly across the central atolls.", good:"Some islands could flood at high tide, and swell waves are possible in some atolls. Malé City Council says pumps are operational and sandbag help is being arranged."},
    south: {label:"Southern atolls", expect:"Rain and thunderstorms, with heavy rain possible on some islands. MMS said on 7 December that rain was expected across the southern atolls over the next 24 hours.", when:"The effects on the Maldives overall are expected to be most significant between Thursday 10 and Saturday 12 December.", good:"MMS has not published a separate day-by-day outlook for the south."}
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
