(function () {
  const hotoStatuses = ["Pending", "Pass", "Defect", "Fail", "N/A"];
  const hotoItems = (rows) => rows.map(([id, item, inputType, condition, options = "", photo = false, optional = false]) => {
    const answerOptions = options ? options.split("|") : [];
    const isNumber = /^(Number|kW|kVA|Ah|Amp|m|W|sq m)$/.test(inputType);
    return {
      id,
      item,
      criteria: `${optional ? "Non-mandatory" : "Mandatory"}; value type: ${inputType}; condition: ${condition}.`,
      condition,
      mandatory: !optional,
      inputLabel: "Observation / Remarks",
      answerLabel: `Recorded value${inputType && inputType !== "List" && inputType !== "Text" ? ` (${inputType})` : ""}`,
      answerType: inputType === "DD-MM-YYYY" ? "date" : answerOptions.length ? "select" : isNumber ? "number" : "text",
      answerOptions,
      answerPlaceholder: answerOptions.length ? "Select..." : `Enter ${item.toLowerCase()}`,
      photoRequired: photo,
      photoLimit: 1,
      statusOptions: hotoStatuses
    };
  });

  const siteFields = [
    { id: "indus_id", label: "Indus ID", type: "text", required: true },
    { id: "site_id", label: "Site ID", type: "text", required: true },
    { id: "site_name", label: "Site Name", type: "text", required: true },
    {
      id: "country",
      label: "Country",
      type: "select",
      options: ["Uganda", "Nigeria", "Zambia", "Kenya", "Tanzania", "Ghana", "Rwanda", "Other"],
      required: true
    },
    { id: "audit_date", label: "Audit Date", type: "date", required: true },
    { id: "audit_engineer", label: "Auditor", type: "text", required: true },
    { id: "opco_tenant", label: "OPCO / Tenant", type: "text" },
    { id: "circle_cluster", label: "Circle / Cluster", type: "text" },
    { id: "handover_ref", label: "Handover Reference", type: "text" },
    {
      id: "takeover_verdict",
      label: "Takeover Verdict",
      type: "select",
      options: ["Pending Completion", "Approved for Takeover", "Conditional Acceptance", "Rejected / Re-Audit", "Completed"]
    },
    { id: "site_summary", label: "Site Summary Narrative", type: "textarea" },
    { id: "punch_list", label: "Urgent Punch List & Rectification Notes", type: "textarea" }
  ];

  const sections = [
    {
      id: "hoto-site-identity",
      title: "Site Identity & Access",
      description: "Site configuration, access, tenancy, and basic site identity.",
      items: hotoItems([
        ["1", "Site configuration (height class)", "List", "Always", "Ground Based Tower (GBT)|Rooftop Tower (RTT)|Rooftop Pole (RTP)|Cell On Wheels (COW)|Monopole|Guyed Mast", true],
        ["2", "Country", "List", "Always", "Uganda|Nigeria|Zambia|Kenya|Tanzania|Ghana|Rwanda|Other"],
        ["3", "Site ID", "Text", "Always", "", true],
        ["3a", "Site name", "Text", "Always"],
        ["4", "Access to site", "List", "Always", "24/7 Motorized Road Access|Restricted Time Road Access|Footpath / Walking Access Only|Key with Landlord|Key with Security Guard", true],
        ["5", "24 hour access available", "List", "Always", "Yes|No|Conditional"],
        ["6", "Site level vs nearby road", "List", "Always", "At level with road|Elevated above road|Depressed below road level (risk of waterlogging)"],
        ["7", "Total tenancy count", "Number", "Always"],
        ["8", "Sharing OPCO(s)", "Text", "Always", "", false, true]
      ])
    },
    {
      id: "hoto-solar",
      title: "Solar",
      items: hotoItems([
        ["9", "EB LT/HT line passing acquired area", "List", "Always", "Yes - Clearance verified|Yes - Hazardous close clearance|No", true],
        ["10", "Solar available", "List", "Always", "Yes|No", true],
        ["11", "Solar capacity", "kW", "if solar = Yes"],
        ["12", "Solar panel make", "Text", "if solar = Yes", "", true],
        ["13", "Solar panel count", "Number", "if solar = Yes"],
        ["14", "Per-plate solar capacity", "kW", "if solar = Yes"],
        ["15", "Shadow on solar panel", "List", "if solar = Yes", "No Shadow (Clear exposure)|Partial Shadow (Trees/Building)|Heavy Shadow", true]
      ])
    },
    {
      id: "hoto-electrification",
      title: "Electrification (EB)",
      items: hotoItems([
        ["16", "Electrification equipment name / source", "Text", "Always"],
        ["17", "EB status", "List", "Always", "EB Available & Working|EB Disconnected / Billing Issue|EB Faulty / Burnt Meter|No EB (Generator/Solar Only)", true],
        ["18", "Discom connection / landlord sub-connection", "List", "if EB status = EB", "Direct Discom / Utility Connection|Landlord Sub-Meter / Shared Connection|Commercial Bulk Meter"],
        ["19", "EB number of phases", "List", "if EB status = EB", "1 Phase (Single Phase)|3 Phase (Three Phase)"],
        ["20", "EB meter location", "List", "if EB status = EB", "Inside site boundary / on plinth|Inside equipment shelter|Outside boundary wall|On distribution utility pole|In landlord premise", true],
        ["21", "EB type", "List", "if EB status = EB", "LT (Low Tension)|HT (High Tension)"],
        ["22", "Sanctioned load", "kW", "if EB status = EB", "", false, true],
        ["23", "Transformer status", "List", "if EB type = HT", "Dedicated Indus/Airtel Transformer|Shared Public Utility Transformer|Landlord Transformer|Not Applicable (LT Supply)", true],
        ["24", "Transformer rating installed in boundary", "List", "if transformer = Available", "25 kVA|50 kVA|63 kVA|100 kVA|160 kVA|200 kVA|250 kVA|Other|N/A", true],
        ["24a", "Transformer rating - other", "kVA", "if rating = Other"],
        ["25", "Separate earth pit for transformer", "List", "if transformer = Available", "Yes (Dedicated 2+ pits)|No (Tied to site earth)|N/A", true],
        ["26", "MDI recorded on EB meter", "Text", "if EB status = EB", "", true, true],
        ["27", "EB theft (feed from Indus site to other property / landlord)", "List", "if EB status = EB", "No|Yes - Unauthorized bypass observed|Yes - Landlord tapping power", true],
        ["28", "MCCB / MCB / ELCB / kit-kat fuse available", "List", "Always", "MCCB Available & Functioning|MCB Available & Functioning|ELCB / RCCB Available|Rewirable Kit-Kat Fuse|Not Available / Direct Joint", true],
        ["29", "MCCB / MCB / ELCB rating", "List", "if protection = Yes", "32A|40A|63A|100A|125A|160A|200A|250A|Other"],
        ["30", "Protection rating - other", "Text", "if rating = Other"],
        ["31", "SPD condition", "List", "Always", "Good (Green flag indication)|Faulty / Tripped (Red flag)|Burnt / Damaged|Missing / Not installed", true]
      ])
    },
    {
      id: "hoto-battery-bank",
      title: "Battery Bank",
      items: hotoItems([
        ["33", "Battery bank available", "List", "Always", "Yes|No", true],
        ["34", "Type of battery bank", "List", "if BB available = Yes", "VRLA|Li-Ion|Combo (VRLA + Li-Ion)|None", true],
        ["35", "Number of battery banks (VRLA)", "Number", "if type = VRLA or Combo"],
        ["36", "VRLA make", "List", "if type = VRLA or Combo", "Exide|Amaron / Amara Raja|HBL|Coslight|Narada|Vision|Other", true],
        ["37", "VRLA bank capacity", "List", "if type = VRLA or Combo", "150 Ah|200 Ah|300 Ah|400 Ah|500 Ah|600 Ah|1000 Ah|Other"],
        ["38", "Battery chemistry", "List", "if BB available = Yes", "Lead-Acid AGM|Gel VRLA|LiFePO4 (Lithium Iron)|NMC|Other"],
        ["39", "VRLA connected", "List", "if type = VRLA or Combo", "Yes - In service|No - Disconnected|Partial string connected", true],
        ["41", "VRLA condition", "List", "if type = VRLA or Combo", "Good (Clean, normal float)|Swollen cells observed|Acid leakage / Sulphation|Corroded terminals|Dead / Low voltage", true],
        ["42", "VRLA cabinet condition", "List", "if type = VRLA or Combo", "Good with lock|Surface rust|Damaged door / broken lock|Severe corrosion", true],
        ["43", "Li-Ion number of modules", "Number", "if type = Li-Ion or Combo"],
        ["44", "Li-Ion module make", "List", "if type = Li-Ion or Combo", "Huawei|ZTE|Coslight|Narada|Vision|Delta|Pylontech|Other", true],
        ["44a", "Li-Ion make - other", "Text", "if make = Other"],
        ["45", "Li-Ion module capacity", "Ah", "if type = Li-Ion or Combo", "50 Ah|100 Ah|150 Ah|200 Ah|Other"],
        ["46", "Li-Ion capacity - other", "Ah", "if capacity = Other"],
        ["48", "Li-Ion connected", "List", "if type = Li-Ion or Combo", "Yes|No|Partial modules connected", true],
        ["49", "Li-Ion condition", "List", "if type = Li-Ion or Combo", "Normal (Run LED green)|BMS Alarm active|Communication fault|Degraded SOH|Protection tripped", true],
        ["50", "Li-Ion cabinet condition", "List", "if type = Li-Ion or Combo", "Good condition|Fair condition|Dusty / Fan clogged|Damaged / Lock broken", true]
      ])
    },
    {
      id: "hoto-smps-rectifiers",
      title: "SMPS & Rectifiers",
      items: hotoItems([
        ["52", "Number of SMPS", "Number", "Always", "", true],
        ["54", "SMPS 1 available", "List", "Always", "Yes|No", true],
        ["55", "SMPS 1 make", "List", "if SMPS 1 = Yes", "Delta|Emerson / Vertiv|Eltek Valere|ZTE|Huawei|Lineage Power|Other", true],
        ["56", "SMPS 1 make - other", "Text", "if make = Other"],
        ["57", "SMPS 1 capacity", "List", "if SMPS 1 = Yes", "100A|150A|200A|300A|400A|600A|Other", true],
        ["57a", "SMPS 1 capacity - other", "kW", "if capacity = Other"],
        ["58", "Rectifier slots - SMPS 1", "Number", "if SMPS 1 = Yes"],
        ["59", "Rectifier modules working - SMPS 1", "Number", "if SMPS 1 = Yes", "", true],
        ["60", "Rating of each rectifier module - SMPS 1", "List", "if SMPS 1 = Yes", "30A|50A|75A|100A|2000W|3000W|Other", true],
        ["60a", "Rectifier rating - other", "W", "if rating = Other"],
        ["61", "Actual running load on SMPS 1", "Amp", "if SMPS 1 = Yes", "", true],
        ["62", "Physical condition of SMPS 1", "List", "if SMPS 1 = Yes", "Good (All indicators green)|Working with minor controller alarm|Defective rectifier slots|Burnt marks / overheating|Poor condition", true],
        ["63", "Date of installation - SMPS 1", "DD-MM-YYYY", "if SMPS 1 = Yes", "", false, true]
      ])
    },
    {
      id: "hoto-power-panels",
      title: "Power Panel",
      items: hotoItems([
        ["65", "Power panel 1 available", "List", "Always", "Yes|No", true],
        ["66", "Power panel 1 type", "List", "if PP1 = Available", "PIU (Power Interface Unit)|IPMS (Integrated Power Mgmt)|AMF (Auto Mains Failure Panel)|Manual Changeover Panel|Other", true],
        ["67", "Power panel 1 make", "List", "if PP1 type is a panel", "Schneider|L&T|Siemens|Microtek|Statcon|In-house fabricate|Other", true],
        ["67a", "Power panel 1 make - other", "Text", "if make = Other"],
        ["68", "Power panel 1 capacity", "kVA", "if PP1 type is a panel"],
        ["69", "Number of LCU (PIU/IPMS) - PP1", "Number", "if type = PIU or IPMS"],
        ["70", "Each LCU rating - PP1", "kVA", "if type = PIU or IPMS"],
        ["71", "Power panel 1 date of manufacture", "DD-MM-YYYY", "if PP1 = Available", "", true, true],
        ["72", "Physical condition - PP1", "List", "if PP1 = Available", "Good (Clean, proper glanding)|Dusty / loose wiring|Burnt contactors / terminals|Enclosure corroded / door broken", true],
        ["73", "Power panel 2 available", "List", "Always", "Yes|No"],
        ["74", "Power panel 2 type", "List", "if PP2 = Available", "PIU|IPMS|AMF|Manual Changeover|Sub-distribution|Other"],
        ["75", "Power panel 2 make", "List", "if PP2 type is a panel", "Schneider|L&T|Siemens|Microtek|Other"],
        ["75a", "Power panel 2 make - other", "Text", "if make = Other"],
        ["76", "Power panel 2 capacity", "kVA", "if PP2 type is a panel"],
        ["77", "Number of LCU (PIU/IPMS) - PP2", "Number", "if type = PIU or IPMS"],
        ["78", "Each LCU rating - PP2", "kVA", "if type = PIU or IPMS"],
        ["79", "Power panel 2 date of manufacture", "DD-MM-YYYY", "if PP2 = Available", "", false, true],
        ["80", "Physical condition - PP2", "List", "if PP2 = Available", "Good|Fair|Poor|N/A"]
      ])
    },
    {
      id: "hoto-dg-set",
      title: "DG Set & Fuel",
      items: hotoItems([
        ["82", "DG available", "List", "Always", "Yes|No", true],
        ["84", "Number of DG", "List", "if DG = Yes", "1|2|None"],
        ["85", "DG make", "List", "if DG = Yes", "Kirloskar|Perkins|Cummins|Mahindra|Caterpillar|FG Wilson|Other", true],
        ["85a", "DG make - other", "Text", "if make = Other"],
        ["86", "DG fuel", "List", "if DG = Yes", "Diesel|Gas|Hybrid|Other", true],
        ["87", "DG capacity", "List", "if DG = Yes", "10 kVA|15 kVA|20 kVA|25 kVA|30 kVA|45 kVA|62.5 kVA|Other", true],
        ["89", "DG connected", "List", "if DG = Yes", "Yes|No|Manual connection only", true],
        ["90", "DG physical condition", "List", "if DG = Yes", "Running Good (Normal exhaust & oil)|Needs servicing / filters overdue|Oil / fuel leakage observed|Breakdown / Will not crank|Battery dead", true]
      ])
    },
    {
      id: "hoto-boundary-safety",
      title: "Boundary & Safety",
      items: hotoItems([
        ["95", "Type of barricade required", "List", "Always", "Brick / Masonry Wall|Chain Link Mesh Fence|Barbed Wire Fence|Rooftop Parapet Wall|Safety Handrail (Rooftop)|None required", true],
        ["97", "Roof edge condition", "List", "if barricade = Roof edge", "Safe with intact parapet/railing (>1.1m)|Damaged parapet / cracked edge|Unsafe / No safety railing present|N/A (Ground Based Site)", true],
        ["98", "Access ladder - rooftop sites", "List", "if rooftop / roof edge", "Fixed GI ladder with safety cage|Fixed ladder without cage|Staircase access|Damaged ladder rungs|Missing / Portable ladder needed|N/A (GBT)", true],
        ["100", "Boundary wall condition", "List", "if barricade = Boundary wall", "Good & intact (Height >= 2m)|Minor plaster cracks|Broken / collapsed wall section|Encroachment / fencing missing|N/A (Rooftop Site)", true],
        ["101", "Main gate condition", "List", "Always", "Good with Indus padlock|Rusty / hard to open|Damaged hinges / sagging|Missing gate / lock broken", true],
        ["102", "Main gate column condition", "List", "Always", "Sound & stable|Cracks observed|Damaged masonry / rebar exposed|Leaning column", true]
      ])
    },
    {
      id: "hoto-earthing-lightning",
      title: "Earthing & Lightning",
      items: hotoItems([
        ["105", "Number of earth pits", "List", "Always", "2|3|4|5|6|8|10+", true],
        ["106", "Earth pit visible", "List", "if pits available", "All earth pits visible with test chamber|Partially visible / test link missing|Covered with debris / soil buried|Chamber cracked / damaged", true],
        ["107", "N-E voltage", "List", "Always", "< 2.0 V (Excellent / Safe)|2.0 V - 5.0 V (Acceptable)|> 5.0 V (High / Danger - Needs treatment)", true],
        ["108", "LA available on pole / tower", "List", "Always", "Yes - Lightning Arrestor installed & finial intact|No - Missing / Not installed|Damaged / Disconnected down-conductor", true],
        ["109", "Earthing connected to all outdoor / indoor equipment", "List", "Always", "Yes (Full ring connectivity)|Partial (Some equipment ungrounded)|No / Broken copper jumpers", true],
        ["110", "Earthing connected to all metallic parts", "List", "Always", "Yes (Gate, fence, ladder, cable tray bonded)|Partial (Fence/Gate unbonded)|No", true],
        ["111", "Cable / strip size used for earthing", "List", "Always", "25x3 mm GI Strip|25x5 mm GI Strip|50x6 mm GI Strip|35 sq mm Copper Cable|70 sq mm Copper Cable|Other"],
        ["112", "EGB / IGB connection", "List", "Always", "Both EGB & IGB connected with copper busbar|Only External Ground Bar (EGB) connected|Only Internal Ground Bar (IGB) connected|Disconnected / Missing busbar", true]
      ])
    },
    {
      id: "hoto-tower-structure",
      title: "Tower Structure",
      items: hotoItems([
        ["115", "Tower type", "List", "Always", "4-Leg Ground Based Tower (GBT)|3-Leg Ground Based Tower (GBT)|Monopole|Guyed Mast|Rooftop Tower (RTT)|Rooftop Pole (RTP)|Cell On Wheels (COW)", true],
        ["116", "Base plate condition of tower", "List", "Always", "Good (Level, clean, grouting intact)|Surface rust / needs painting|Grouting missing / cracked under plate|Corroded / bent base plate", true],
        ["117", "Foundation bolts condition", "List", "Always", "Tight, greased / bituminised, lock nuts present|Surface rust on threads|Missing lock nuts / loose bolts|Severe corrosion / sheared threads", true],
        ["118", "Tower / pole foundation condition", "List", "Always", "Sound civil pedestal (No cracks)|Minor hairline plaster cracks|Structural cracks observed|Waterlogging / soil erosion around pedestal", true],
        ["119", "Tower member type", "List", "Always", "Angle steel|Tubular pipe|Hybrid (Legs tubular, bracing angle)"],
        ["120", "Number of poles (rooftop)", "Number", "if RTP / RTT / pole", "", true],
        ["121", "Ladder / cable tray condition", "List", "Always", "Good with fall arrestor safety wire|Ladder good, fall arrestor wire missing|Cable tray rusted / covers missing|Damaged ladder rungs / hazardous", true],
        ["122", "Tower / pole height", "List", "Always", "15m|20m|25m|30m|35m|40m|45m|50m|60m|Other"],
        ["122a", "Tower / pole height - other", "m", "if height = Other"],
        ["123", "Galvanisation / rusting status", "List", "Always", "Hot-dip galvanised intact (No rust)|Minor surface rust / white rust|Moderate rust (Requires wire brush & paint)|Severe rust flaking / section loss", true],
        ["124", "Missing member / bolt / bend / other defect", "List", "Always", "No defects observed|Bent diagonal member|Missing bolts on bracing|Missing step pegs|Damaged aviation lamp", true],
        ["125", "Tower health - free from defects", "List", "Always", "Free from defects (Pass for takeover)|Minor defects (Punch-list items)|Major structural defect (Conditional)|Critical safety hazard (Reject)", true],
        ["126", "COW health status", "List", "if tower type = COW", "Operational & roadworthy|Hydraulic mast leak|Chassis outrigger issue|N/A (Fixed Site)", true]
      ])
    },
    {
      id: "hoto-power-cables",
      title: "Power Cables",
      items: hotoItems([
        ["127", "SMPS to BB cable size", "List", "if BB and SMPS present", "35 sq mm|50 sq mm|70 sq mm|95 sq mm|120 sq mm", true, true],
        ["128", "Power panel to SMPS cable type", "List", "if PP and SMPS present", "Copper Armoured|Copper Unarmoured|Aluminium Armoured|Flexible Copper", false, true],
        ["129", "Power panel to SMPS cable core", "List", "if PP and SMPS present", "3 Core|3.5 Core|4 Core|Single Core x 4", false, true],
        ["130", "Power panel to SMPS cable size", "List", "if PP and SMPS present", "16 sq mm|25 sq mm|35 sq mm|50 sq mm|70 sq mm", false, true],
        ["131", "EB pole / transformer to EB meter - cable type", "List", "if EB", "XLPE Armoured|PVC Armoured|Overhead ACSR|Weatherproof Aerial Bundle", false, true],
        ["132", "EB pole / transformer to EB meter - core", "List", "if EB", "4 Core|3.5 Core|2 Core", false, true],
        ["133", "EB pole / transformer to EB meter - size", "List", "if EB", "25 sq mm|35 sq mm|50 sq mm|70 sq mm|95 sq mm|120 sq mm", false, true],
        ["134", "EB meter to MCCB / MCB / ELCB - cable type", "List", "if protection present", "Armoured Cu|Armoured Al|Unarmoured Cu", false, true],
        ["135", "EB meter to MCCB / MCB / ELCB - core", "List", "if protection present", "4 Core|3.5 Core|2 Core", false, true],
        ["136", "EB meter to MCCB / MCB / ELCB - size", "List", "if protection present", "16 sq mm|25 sq mm|35 sq mm|50 sq mm|70 sq mm", false, true],
        ["137", "MCCB / MCB / ELCB to power panel - cable type", "List", "if protection and PP", "Armoured Cu|Armoured Al|Flexible Cu", false, true],
        ["138", "MCCB / MCB / ELCB to power panel - core", "List", "if protection and PP", "4 Core|3.5 Core|2 Core", false, true],
        ["139", "MCCB / MCB / ELCB to power panel - size", "List", "if protection and PP", "16 sq mm|25 sq mm|35 sq mm|50 sq mm|70 sq mm", false, true],
        ["140", "DG (up to 25 kVA) to power panel - cable type", "List", "if DG present", "Armoured Cu|Armoured Al|Rubber flexible Cu", false, true],
        ["141", "DG (up to 25 kVA) to power panel - core", "List", "if DG present", "4 Core|3.5 Core", false, true],
        ["142", "DG (up to 25 kVA) to power panel - size", "List", "if DG present", "16 sq mm|25 sq mm|35 sq mm|50 sq mm", false, true]
      ])
    },
    {
      id: "hoto-general-active",
      title: "General & Active",
      items: hotoItems([
        ["144", "Landlord type", "List", "Always", "Private Individual Landlord|Corporate / Institutional Entity|Government / Municipal Council|Defence / Police Authority|Forest / Environmental Authority"],
        ["145", "Building / land use", "List", "Always", "Commercial Building|Residential Compound|Agricultural Land|Industrial Zone|Mixed Commercial/Residential"],
        ["146", "Nearby highway", "List", "Always", "National Highway / Trunk Road|State / District Road|Urban Municipal Road|Rural Feeder Road|None / Remote Bush Track"],
        ["147", "Acquired area", "sq m", "Always", "", false, true],
        ["149", "Fire extinguisher condition", "List", "Always", "Charged (Needle in Green Zone) & Valid Tag|Discharged (Needle in Red Zone)|Inspection Tag Expired|Missing from site bracket|Damaged horn / pin missing", true],
        ["151", "Equipment platform / shelter description", "Text", "Always", "", true],
        ["152", "Equipment platform / shelter foundation", "List", "Always", "Sound & level (No cracks)|Minor settlement cracks|Water accumulation on plinth|Damaged concrete edge / exposed aggregate", true],
        ["154", "Type of cooling solution", "List", "Always", "Split Air Conditioner (2x Units)|Free Cooling Unit (FCU) / Damper|DC Air Conditioner|Natural Ventilation / Louvers|None (Outdoor IP55 Cabinets)", true],
        ["155", "Number of TCU / MCU", "Number", "if cooling != NA"],
        ["157", "TRX rack description", "Text", "Always", "", true],
        ["158", "Number of TRX racks", "Number", "Always"],
        ["159", "Site SNMP enabled", "List", "Always", "Yes - Communicating with Indus NOC|No - Standalone site|In Progress / Router missing"],
        ["160", "Number of floors", "Number", "Always"],
        ["161", "Site status", "List", "Always", "On-Air Active (Live Traffic)|Off-Air / Power Outage|Under Takeover / Commissioning|Decommissioned", true]
      ])
    },
    {
      id: "hoto-sign-off",
      title: "Handover Sign-Off Matrix",
      description: "Record names, organizations, dates, decisions, remarks, and signatures for each handover party.",
      items: ["Airtel Handover", "Indus Auditor", "Indus Circle QA", "Landlord / Access"].map((role, index) => ({
        id: `signoff-${index + 1}`,
        item: role,
        criteria: "Complete the handover representative details and decision.",
        inputLabel: "Remarks",
        answerLabel: "Name / Organization / Date / Signature",
        answerType: "textarea",
        answerPlaceholder: "Enter name, organization, date, and signature reference",
        excludeFromStats: true,
        statusOptions: ["Pending", "Accepted", "Conditional Acceptance", "Rejected"]
      }))
    }
  ];

  const photoRequirements = [
    ["tower", "Tower Structure (Full Panoramic View)"],
    ["shelter", "Equipment Shelter & Outdoor Plinth"],
    ["eb-meter", "EB Meter & Utility Transformer"],
    ["smps", "SMPS Rectifier & Power Panel"],
    ["battery", "Battery Bank & Enclosure"],
    ["dg", "DG Set & Diesel Fuel Tank"],
    ["solar", "Solar PV Array (if installed)"],
    ["earth-pits", "Earth Pits & Grounding Ring (EGB/IGB)"],
    ["gate", "Main Gate, Columns & Boundary Wall"],
    ["aviation-light", "Aviation Obstruction Warning Light"]
  ].map(([id, title], index) => ({
    id: `hoto-photo-${id}`,
    title: `Photo ${index + 1}: ${title}`,
    requirement: "Capture a clear site handover photo. One photo per photo point.",
    limit: 1
  }));

  window.CHECKSHEET_TEMPLATES.push({
    id: "tpl-airtel-hoto-checklist",
    name: "Airtel HOTO Checklist",
    revision: "Embedded",
    source: "Indus Towers Africa Passive Site Audit & Takeover Checksheet",
    hoto: true,
    hasRecordedValues: true,
    siteFieldsMode: "exact",
    siteFieldsHeading: "Takeover Checksheet Details",
    photoLimit: 1,
    siteFields,
    sections,
    photoRequirements
  });
})();
