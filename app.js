(function () {
  const STORAGE_KEY = "civil-checksheet-studio-v1";
  const GOOGLE_APPS_SCRIPT_URL = String(window.CHECKSHEET_BACKEND_URL || "").trim();
  const PTW_API_KEY = String(window.CHECKSHEET_PTW_API_KEY || "").trim();
  const PHOTO_DB_NAME = "civil-checksheet-photo-store";
  const PHOTO_DB_VERSION = 1;
  const PHOTO_STORE_NAME = "photos";
  const PDF_DB_NAME = "civil-checksheet-report-pdfs";
  const PDF_DB_VERSION = 1;
  const PDF_STORE_NAME = "report-pdfs";
  const PHOTO_PLACEHOLDER =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23e2e8f0'/%3E%3Cpath d='M188 304l74-86 58 68 42-48 90 104H188z' fill='%2394a3b8'/%3E%3Ccircle cx='432' cy='162' r='34' fill='%23cbd5e1'/%3E%3C/svg%3E";
  const PHOTO_LIMIT = 4;
  const PDF_CONTENT_WIDTH = 700;
  const PDF_RENDERER_VERSION = "pdf-layout-v2";
  const PERSONNEL_ENTRY_LIMIT = 8;
  const AIRTEL_HOTO_TEMPLATE_ID = "tpl-airtel-hoto-checklist";
  const REBOUND_HAMMER_TEMPLATE_ID = "tpl-rebound-hammer-checklist";
  const DIESEL_GENERATOR_TEMPLATE_ID = "tpl-diesel-generator-acceptance-check-sheet";
  const DIESEL_GENERATOR_CHECKPOINT_FIELDS = {
    dg: "1.1",
    alternator: "1.2",
    "1-ph-3-ph": "1.3",
    "dg-starting-system": "1.4",
    "capacity-of-battery-super-capacitor": "1.5",
    make: "1.6",
    engine: "1.7",
    capacity: "1.8",
    "date-of-installation": "1.9",
    "date-of-commissioning": "1.10"
  };
  const BUILD_PARTNER_OPTIONS = ["Innovis", "Tesla", "Netis", "Eureka", "Etel", "Mobiserve"];
  const TEMPLATE_PHOTO_LIMITS = {
    "tpl-rfai-checklist": 1,
    "tpl-rfai-snags-checklist": 1,
    [REBOUND_HAMMER_TEMPLATE_ID]: 1,
    "tpl-curing-checklist": 1,
    "tpl-ptw-height": 1,
    "tpl-ptw-electrical": 1,
    "tpl-ptw-excavation": 1
  };
  const TEMPLATE_FIELD_OMISSIONS = {
    "tpl-rfai-checklist": ["audit_start_time", "audit_end_time", "tower_type"],
    "tpl-rfai-document-checklist": ["audit_start_time", "audit_end_time", "audit_engineer", "tower_type"],
    "tpl-rfai-snags-checklist": ["audit_start_time", "audit_end_time", "tower_type", "opco_id", "installation_environment"],
    "tpl-inventory-list": ["tower_type", "audit_start_time", "audit_end_time", "site-address", "deployment-vendor"],
    "tpl-site-electrification-acceptance-checksheet": ["tower_type","district_area","district","date-of-completion","ormer-and-its-ratings-as-per-approved-plan-boq","no-of-poles-used-for-cable-routing","ht-conductor-or-cable-type-and-size","cable-from-transformer-lt-line-to-meter"],
    "tpl-tower-check-sheet-a-r1-1": ["district_area", "tower_type", "t-1-stage", "site-details", "tower-height"],
    "tpl-c2-civil-stage-audit-r1": ["tower_type", "tower-height"],
    "tpl-c3-civil-check-sheet-a-r1": ["tower_type", "tower-height"],
    "tpl-electrical-and-earthing-acceptance-checksheet": ["tower_type", "district_area", "district", "date-of-completion"],
    "tpl-diesel-generator-acceptance-check-sheet": ["tower_type", "area", "project", "nb", "dg", "alternator", "1-ph-3-ph", "dg-starting-system", "capacity-of-battery-super-capacitor", "make", "engine", "capacity", "date-of-installation", "date-of-commissioning", "sl-no"],
    "tpl-smps-acceptance-checksheet": ["tower_type","district_area","district","project","sl-no","make-of-smps","type","id-od-smps-model","ultimate-capacity-of-smps","no-of-rm","rm-total-capacity","rm-sl-no","date-of-installation","date-of-commissioning"],
    "tpl-sps-ats-acceptance-checksheet": ["tower_type","district_area","area","project","sl-no","make-of-sps-ats","capacity","sps-ats","1-ph-3-ph","date-of-installation","date-of-commissioning"]
  };
  const UPDATED_CONCRETE_GRADE_CRITERIA =
    "Mix Grade M20 (20 MPA); Ratio 1:1.5:3.\nMix Grade M25 (25MPA); Ratio 1:1:2";
  const C2_C3_CIVIL_TEMPLATE_IDS = new Set(["tpl-c2-civil-stage-audit-r1", "tpl-c3-civil-check-sheet-a-r1"]);
  const FOUNDATION_VOLUME_CHECKPOINT = {
    id: "6.6",
    item: "Foundation Concrete Volume & Cement Bags Consumed",
    criteria: "Foundation Concrete Volume (in Cubic M) and Total Number of Cement Bags Consumed (in Number).",
    inputLabel: "Actual Value"
  };
  const PTW_DAY_PHOTO_TEMPLATE_IDS = new Set([
    "tpl-c2-civil-stage-audit-r1",
    "tpl-tower-check-sheet-a-r1-1",
    "tpl-electrical-and-earthing-acceptance-checksheet"
  ]);
  const PTW_DAY_PHOTO_REQUIREMENTS = [
    {
      id: "ptw-day-1",
      title: "Day 1 PTW with Number",
      requirement: "Capture the Day 1 Permit to Work (PTW) document with its PTW number clearly legible.",
      descriptionLabel: "Day 1 PTW Number",
      limit: 1
    },
    {
      id: "ptw-day-2",
      title: "Day 2 PTW with Number",
      requirement: "Capture the Day 2 Permit to Work (PTW) document with its PTW number clearly legible.",
      descriptionLabel: "Day 2 PTW Number",
      limit: 1
    }
  ];
  const PTW_TEMPLATE_CONFIG = {
    "tpl-ptw-height": { activity: "Height" },
    "tpl-ptw-electrical": { activity: "Electrical" },
    "tpl-ptw-excavation": { activity: "Excavation" }
  };
  const RELATED_PTW_PHOTO_REQUIREMENT_ID = "latest-related-ptw-documents";
  const RELATED_PTW_ACTIVITY_BY_TEMPLATE = {
    "tpl-c2-civil-stage-audit-r1": "Excavation",
    "tpl-tower-check-sheet-a-r1-1": "Height",
    "tpl-electrical-and-earthing-acceptance-checksheet": "Electrical"
  };
  const PTW_COUNTRY_PREFIXES = {
    Uganda: "IIUL",
    Zambia: "IIZL",
    Nigeria: "IINL"
  };
  const GENERAL_META_ALIASES = {
    site_id: ["site_id", "opco_site_id", "airtel_site_id"],
    site_name: ["site_name", "work_location", "site_name_address", "location_of_work"],
    country: ["country", "country_circle", "country_circle_name"],
    tower_height: ["tower_height", "country_tower_height", "country-tower-height"],
    site_type: ["site_type", "tower_type"],
    build_partner: ["build_partner", "tsp_name", "partner_name", "vendor_name"],
    quality_agency: ["quality_agency", "quality_audit_agency"],
    site_supervisor_name: ["site_supervisor_name", "supervisor", "partner_supervisor"],
    site_supervisor_contact: ["site_supervisor_contact", "site_supervisor_contact_number"]
  };
  const NON_REUSABLE_META_TERMS = /audit|inspection|permit|\bptw\b|engineer|\bauditor\b|signature|\bstatus\b|remarks?|comments?|verdict|punch.?list|summary|certification|date|time|serial|photo|evidence/i;
  const CHECKLIST_GROUPS = [
    { function: "New Build", team: "QA", workstream: "Casting", templateIds: ["tpl-c2-civil-stage-audit-r1"] },
    {
      function: "New Build",
      team: "QA",
      workstream: "RFAI",
      templateIds: [
        "tpl-tower-check-sheet-a-r1-1",
        "tpl-electrical-and-earthing-acceptance-checksheet",
        "tpl-inventory-list",
        "tpl-diesel-generator-acceptance-check-sheet",
        "tpl-smps-acceptance-checksheet",
        "tpl-sps-ats-acceptance-checksheet",
        "tpl-rfai-document-checklist",
        "tpl-rfai-snags-checklist",
        "tpl-rfai-checklist",
        "tpl-rebound-hammer-checklist",
        "tpl-li-ion-bb-acceptance-checklist"
      ]
    },
    {
      function: "New Build",
      team: "QA",
      workstream: "FAT",
      templateIds: ["tpl-c4-stage-boundary-wall-checksheet", "tpl-solar-acceptance-checksheet"]
    },
    {
      function: "New Build",
      team: "QA",
      workstream: "Grid",
      templateIds: ["tpl-site-electrification-acceptance-checksheet"]
    },
    {
      function: "New Build",
      team: "Deployment",
      workstream: "",
      templateIds: [
        "tpl-c3-civil-check-sheet-a-r1",
        "tpl-curing-checklist",
        "tpl-site-kickoff-form-indus-infra-uganda",
        "tpl-rtp-pole-check-sheet-a-r1"
      ]
    },
    {
      function: "New Build",
      team: "PTW",
      workstream: "",
      templateIds: ["tpl-ptw-height", "tpl-ptw-electrical", "tpl-ptw-excavation"]
    },
    { function: "New Build", team: "BOQ", workstream: "", templateIds: ["tpl-grid-boq", "tpl-foundation-boq", "tpl-rfai-boq", "tpl-fat-boq"] },
    { function: "O&M", team: "", workstream: "", templateIds: ["tpl-airtel-hoto-checklist"] }
  ];
  const QA_WORKSTREAMS = ["Casting", "RFAI", "FAT", "Grid"];
  const BOQ_WORKSTREAMS = ["Grid BOQ", "Casting BOQ", "RFAI BOQ", "FAT BOQ"];
  const PTW_MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const IN_TIME_PHOTO_TITLE = "Photograph 1 - In Time Photo & Site Safety";
  const IN_TIME_PHOTO_REQUIREMENT =
    "In Time Photo: capture audit engineer/supervisor selfie with clear site/work-area background at audit start time. Site Safety Photos: capture PPE compliance, barricading/signage, safe access, and work-area readiness.";
  const STATUS_OPTIONS = ["Pending", "OK", "Not OK", "N/A"];
  const STANDARD_SITE_FIELDS = [
    { id: "indus_id", label: "Indus ID", type: "text", required: true },
    { id: "site_id", label: "Site ID", type: "text", required: true },
    { id: "site_name", label: "Site Name", type: "text", required: true },
    { id: "country", label: "Country", type: "select", options: ["Uganda", "Zambia", "Nigeria"], required: true },
    { id: "tower_height", label: "Tower Height", type: "text" },
    { id: "site_type", label: "Site Type", type: "select", options: ["GBT", "RTT", "RTP", "RTM", "GBM"], required: true },
    {
      id: "build_partner",
      label: "Build Partner",
      type: "select",
      options: BUILD_PARTNER_OPTIONS,
      allowOther: true,
      otherLabel: "Enter build partner name"
    },
    {
      id: "quality_agency",
      label: "Quality Agency",
      type: "select",
      options: ["Terrasat", "Inhouse", "Self Certified"],
      allowOther: true,
      otherLabel: "Enter agency name",
      required: true
    },
    { id: "audit_engineer", label: "Audit Engineer", type: "text", required: true },
    { id: "audit_date", label: "Date of Audit", type: "date", required: true },
    { id: "audit_start_time", label: "Audit Start Time", type: "time" },
    { id: "audit_end_time", label: "Audit End Time", type: "time" }
  ];

  const defaultTemplate = {
    id: "tpl-c2-civil-stage-audit-r1",
    name: "Foundation casting C2 Checksheet",
    revision: "R1",
    source: "C1 & C2 Civil Check Sheet-A R1.xlsx",
    siteFields: [
      { id: "site_id_name", label: "Site ID / Name", type: "text", required: true },
      { id: "country", label: "Country", type: "text" },
      { id: "tower_height", label: "Tower Height", type: "text" },
      { id: "foundation_design", label: "Foundation Design / Drawing Ref", type: "text" },
      { id: "build_partner", label: "Build Partner (TSP)", type: "text" },
      { id: "audit_engineer", label: "Audit Engineer", type: "text", required: true },
      { id: "audit_date", label: "Audit Date", type: "date", required: true },
      { id: "supervisor", label: "Supervisor / Site Contact", type: "text" },
      { id: "weather", label: "Weather", type: "text" }
    ],
    sections: [
      {
        id: "site-planning",
        title: "1. Site Planning & Preliminary Checks",
        description: "Verification of site design, safety parameters, and administrative approvals.",
        items: [
          {
            id: "1.1",
            item: "Design Compliance",
            criteria:
              "Foundation design matches the SBC report (e.g., Value 20) and Wind Zone (e.g., 140 KMPH).",
            inputLabel: "Remarks"
          },
          {
            id: "1.2",
            item: "Approved Layout",
            criteria: "Planning approved drawing and site layout are available on-site.",
            inputLabel: "Remarks"
          },
          {
            id: "1.3",
            item: "Site Elevation",
            criteria:
              "Site level is above the Natural Ground Level (NGL) or road level per recommendation.",
            inputLabel: "Remarks"
          },
          {
            id: "1.4",
            item: "Safety Clearance",
            criteria: "No High Tension (HT) lines are passing near the tower area.",
            inputLabel: "Remarks"
          },
          {
            id: "1.5",
            item: "Weather Readiness",
            criteria: "Casting is not being performed during rain or poor weather conditions.",
            inputLabel: "Remarks"
          }
        ]
      },
      {
        id: "material-quality",
        title: "2. Material Quality Assurance",
        description: "Verification of raw material specifications and visual integrity.",
        items: [
          {
            id: "2.1",
            item: "Steel Specifications",
            criteria: "Approved Make: ; Grade: Fe550 (or approved equivalent).",
            inputLabel: "Remarks"
          },
          {
            id: "2.2",
            item: "Cement Grade",
            criteria: "Approved Make; Grade: OPC (53); Check manufacturing date and quantity.",
            inputLabel: "Remarks"
          },
          {
            id: "2.3",
            item: "Aggregates (Stone)",
            criteria:
              "Coarse aggregates are free from impurities; size/shape are visually verified.",
            inputLabel: "Remarks"
          },
          {
            id: "2.4",
            item: "Aggregates (Sand)",
            criteria: "Fine aggregates are free from impurities (visual check).",
            inputLabel: "Remarks"
          },
          {
            id: "2.5",
            item: "Water Quality",
            criteria:
              "Water is free from injurious amounts of oils, acids, or organic matter.",
            inputLabel: "Remarks"
          }
        ]
      },
      {
        id: "structural-framework",
        title: "3. Structural Framework (Reinforcement & Shuttering)",
        description: 'Ensuring the steel "skeleton" and molds are structurally sound.',
        items: [
          {
            id: "3.1",
            item: "Reinforcement Detail",
            criteria:
              "Steel size, numbers, placement, and spacing must be as per the Bar Bending Schedule (BBS) in the drawing.",
            inputLabel: "Remarks"
          },
          {
            id: "3.2",
            item: "Stirrups/Rings",
            criteria:
              "Steel size, numbers, placement, and spacing must be as per the Bar Bending Schedule (BBS) in the drawing.",
            inputLabel: "Remarks"
          },
          {
            id: "3.3",
            item: "Shuttering Quality",
            criteria: "Steel plates utilized; tightened, straight, and properly aligned.",
            inputLabel: "Remarks"
          },
          {
            id: "3.4",
            item: "Release Agent",
            criteria: "Shuttering oil applied uniformly to all internal surfaces.",
            inputLabel: "Remarks"
          },
          {
            id: "3.5",
            item: "Clear Cover",
            criteria:
              "Precast cover blocks used; clear cover maintained between steel and shuttering.",
            inputLabel: "Remarks"
          }
        ]
      },
      {
        id: "civil-geometry",
        title: "4. Civil Geometry & Earthwork",
        description: "Audit of precise measurements and column positioning.",
        items: [
          {
            id: "4.1",
            item: "Base Preparation",
            criteria: "PCC thickness and base treatment (e.g., sand bed/rubble) per drawing.",
            inputLabel: "Actual Value"
          },
          {
            id: "4.2",
            item: "Column Distance (A)",
            criteria: "Center-to-center distance of column position (Side A).",
            inputLabel: "Actual Value"
          },
          {
            id: "4.3",
            item: "Column Distance (B)",
            criteria: "Center-to-center distance of column position (Side B).",
            inputLabel: "Actual Value"
          },
          {
            id: "4.4",
            item: "Column Distance (C)",
            criteria: "Center-to-center distance of column position (Side C).",
            inputLabel: "Actual Value"
          }
        ]
      },
      {
        id: "concrete-casting",
        title: "5. Concrete Casting & Quality Control",
        description: "Technical execution of the RCC phase and final finishing.",
        items: [
          {
            id: "5.1",
            item: "Concrete Grade",
            criteria: UPDATED_CONCRETE_GRADE_CRITERIA,
            inputLabel: "Remarks"
          },
          {
            id: "5.2",
            item: "Workability (Slump)",
            criteria:
              "Consistently achieved value (e.g., 80mm) at start, middle, and end of casting.",
            inputLabel: "Remarks"
          },
          {
            id: "5.3",
            item: "Water-Cement Ratio",
            criteria:
              "Liters of water per bag of cement used to achieve slump (e.g., 30L).",
            inputLabel: "Remarks"
          },
          {
            id: "5.4",
            item: "Mechanical Mixing",
            criteria:
              "Mechanical mixture machine and vibrator used during the entire process.",
            inputLabel: "Remarks"
          },
          {
            id: "5.5",
            item: "Pouring Technique",
            criteria:
              "Concrete not dropped from a height >1.5m; no aggregate segregation observed.",
            inputLabel: "Remarks"
          }
        ]
      },
      {
        id: "post-concreting",
        title: "6. Post Concreting & Foundation Finish",
        description: "Technical execution of the RCC phase and final finishing.",
        items: [
          {
            id: "6.1",
            item: "Concrete Pouring",
            criteria:
              "Concrete pouring is carried out strictly as per the approved drawing and specification requirements.",
            inputLabel: "Remarks"
          },
          {
            id: "6.2",
            item: "No Voids",
            criteria:
              "During concreting, the vibrator is used adequately to ensure proper compaction and to prevent voids or segregation of concrete.",
            inputLabel: "Remarks"
          },
          {
            id: "6.3",
            item: "No Bleeding",
            criteria:
              "No visible water film, laitance, or surface bleeding is observed during or after pouring, ensuring uniformity and strength of the concrete.",
            inputLabel: "Remarks"
          },
          {
            id: "6.4",
            item: "Final Finish",
            criteria: "Foundation finished with a natural smooth surface post-completion.",
            inputLabel: "Remarks"
          },
          {
            id: "6.5",
            item: "Curing",
            criteria:
              "Curing initiated immediately after final setting; curing maintained continuously for a minimum of 14 days (or as per specification) using approved methods such as ponding, wet hessian cloth, or curing compound.",
            inputLabel: "Remarks"
          },
          {
            ...FOUNDATION_VOLUME_CHECKPOINT
          }
        ]
      }
    ],
    photoRequirements: [
      {
        id: "photo-site-readiness-team",
        title: IN_TIME_PHOTO_TITLE,
        requirement: IN_TIME_PHOTO_REQUIREMENT,
        limit: PHOTO_LIMIT
      },
      {
        id: "photo-civil-measurements",
        title: "Civil Measurements",
        requirement:
          "Photographs 2 & 3. Use a measuring tape to show the center-to-center distance of columns/templates and the depth of the column for casting.",
        limit: PHOTO_LIMIT
      },
      {
        id: "photo-material-compliance",
        title: "Material Compliance",
        requirement:
          "Photographs 4 & 5. Clear close-ups of the cement bags (showing make, grade, and mfg date) and the total quantity of material available on-site.",
        limit: PHOTO_LIMIT
      },
      {
        id: "photo-steel-reinforcement",
        title: "Steel Reinforcement",
        requirement:
          "Photographs 6 & 7. Visual evidence of the stirrup diameter, center-to-center distance, and the number of steel rods in the column legs.",
        limit: PHOTO_LIMIT
      },
      {
        id: "photo-workability-test",
        title: "Workability Test",
        requirement:
          "Photograph 8. The slump cone and tamping rod with a tape measure showing the slump value (e.g., 80mm) to verify mix consistency.",
        limit: PHOTO_LIMIT
      },
      {
        id: "photo-shuttering-cover",
        title: "Shuttering & Cover",
        requirement:
          "Photographs 9 & 10. Visual confirmation of shuttering alignment, tightness, oil application, and precast blocks maintaining clear cover.",
        limit: PHOTO_LIMIT
      },
      {
        id: "photo-casting-execution",
        title: "Casting Execution",
        requirement:
          "Photograph 11. Action shot of the concrete being poured via chute and the application of a mechanical vibrator.",
        limit: PHOTO_LIMIT
      },
      {
        id: "photo-final-structural-finish",
        title: "Final Structural Finish",
        requirement:
          'Photograph 12. An "out-time" selfie of the audit engineer with the completed, smooth-finished foundation background.',
        limit: PHOTO_LIMIT
      }
    ]
  };

  let state = loadState();
  let activeTab = "fill";
  let editingTemplateId = null;
  let photoDbPromise = null;
  let reportPdfDbPromise = null;
  let activeSubmissionSubmitId = "";
  let submissionFeedback = "";
  let submissionFeedbackState = "";
  const pendingPdfPreparations = new Map();
  const photoSrcCache = new Map();
  const relatedPtwFetchStates = new Map();
  let relatedPtwRequestSeq = 0;
  const checklistSelection = { function: "", team: "", workstream: "" };

  const els = {};

  document.addEventListener("DOMContentLoaded", () => {
    cacheElements();
    bindShellEvents();
    registerServiceWorker();
    if (!state.activeSubmissionId || !state.submissions.some((s) => s.id === state.activeSubmissionId)) {
      const firstTemplate = state.templates[0]?.id || defaultTemplate.id;
      createSubmission(firstTemplate);
    }
    render();
    requestPersistentStorage();
    migrateLegacyPhotoBodies();
  });

  function cacheElements() {
    els.navButtons = Array.from(document.querySelectorAll(".nav-button"));
    els.views = Array.from(document.querySelectorAll(".view"));
    els.templateSelect = document.getElementById("template-select");
    els.checklistFunction = document.getElementById("checklist-function");
    els.checklistTeam = document.getElementById("checklist-team");
    els.checklistTeamField = document.getElementById("checklist-team-field");
    els.checklistWorkstream = document.getElementById("checklist-workstream");
    els.checklistWorkstreamField = document.getElementById("checklist-workstream-field");
    els.checklistEmptyState = document.getElementById("checklist-empty-state");
    els.newAuditBtn = document.getElementById("new-audit-btn");
    els.saveDraftBtn = document.getElementById("save-draft-btn");
    els.submitReportBtn = document.getElementById("submit-report-btn");
    els.submitReportLabel = document.getElementById("submit-report-label");
    els.submitStatus = document.getElementById("submit-status");
    els.exportPdfBtn = document.getElementById("export-pdf-btn");
    els.auditMeta = document.getElementById("audit-meta");
    els.auditSummary = document.getElementById("audit-summary");
    els.checklistSections = document.getElementById("checklist-sections");
    els.sidebarReportName = document.getElementById("sidebar-report-name");
    els.sidebarMetrics = document.getElementById("sidebar-metrics");
    els.templateFile = document.getElementById("template-file");
    els.importTemplateBtn = document.getElementById("import-template-btn");
    els.blankTemplateBtn = document.getElementById("blank-template-btn");
    els.templateList = document.getElementById("template-list");
    els.templateEditor = document.getElementById("template-editor");
    els.templateJson = document.getElementById("template-json");
    els.closeTemplateEditor = document.getElementById("close-template-editor");
    els.formatTemplateJson = document.getElementById("format-template-json");
    els.saveTemplateJson = document.getElementById("save-template-json");
    els.reportSearch = document.getElementById("report-search");
    els.reportsList = document.getElementById("reports-list");
    els.printRoot = document.getElementById("print-root");
  }

  function bindShellEvents() {
    els.navButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeTab = button.dataset.tab;
        render();
      });
    });

    els.templateSelect.addEventListener("change", () => {
      if (!els.templateSelect.value) return;
      createSubmission(els.templateSelect.value);
      renderFill();
      renderSidebar();
    });

    els.newAuditBtn.addEventListener("click", () => {
      if (!els.templateSelect.value) return;
      createSubmission(els.templateSelect.value);
      renderFill();
      renderSidebar();
    });

    els.checklistFunction.addEventListener("change", () => {
      checklistSelection.function = els.checklistFunction.value;
      checklistSelection.team = "";
      checklistSelection.workstream = "";
      renderChecklistPicker();
    });
    els.checklistTeam.addEventListener("change", () => {
      checklistSelection.team = els.checklistTeam.value;
      checklistSelection.workstream = "";
      renderChecklistPicker();
    });
    els.checklistWorkstream.addEventListener("change", () => {
      checklistSelection.workstream = els.checklistWorkstream.value;
      renderChecklistPicker();
    });

    els.saveDraftBtn.addEventListener("click", async () => {
      const submission = getActiveSubmission();
      if (!submission) return;
      persistActiveSubmission();
      toast("Draft saved. Preparing its PDF...", 5000);
      try {
        await prepareSubmissionPdf(submission);
        toast("Draft saved. Submit this report to unlock its PDF download.", 6000);
      } catch (error) {
        toast(`Draft saved, but PDF preparation failed: ${error.message || "Please try again."}`, 7000);
      }
    });

    els.submitReportBtn.addEventListener("click", () => handleSubmitReport());

    els.exportPdfBtn.addEventListener("click", async () => {
      const submission = getActiveSubmission();
      if (!submission || submission.submissionStatus !== "Submitted") return;
      try {
        const blob = await getCachedSubmissionPdf(submission) || await prepareSubmissionPdf(submission);
        downloadBlob(blob, `${getReportFilenameBase(submission)}.pdf`);
      } catch (error) {
        toast(error.message || "Could not generate the PDF.");
      }
    });

    els.importTemplateBtn.addEventListener("click", () => els.templateFile.click());
    els.templateFile.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const template = await importTemplateFile(file);
        state.templates.push(normalizeTemplate(template));
        saveState();
        activeTab = "templates";
        render();
        toast("Template imported.");
      } catch (error) {
        alert(error.message || "Could not import this template.");
      } finally {
        els.templateFile.value = "";
      }
    });

    els.blankTemplateBtn.addEventListener("click", () => {
      const name = prompt("Template name", "New Civil Checksheet");
      if (!name) return;
      const template = normalizeTemplate({
        id: uid("tpl"),
        name,
        revision: "Draft",
        siteFields: defaultTemplate.siteFields,
        sections: [
          {
            id: "section-1",
            title: "1. New Section",
            description: "",
            items: [
              {
                id: "1.1",
                item: "New checkpoint",
                criteria: "Define the requirement or acceptance criteria.",
                inputLabel: "Remarks"
              }
            ]
          }
        ],
        photoRequirements: []
      });
      state.templates.push(template);
      saveState();
      openTemplateEditor(template.id);
      render();
    });

    els.closeTemplateEditor.addEventListener("click", () => {
      editingTemplateId = null;
      els.templateEditor.classList.add("hidden");
    });

    els.formatTemplateJson.addEventListener("click", () => {
      try {
        els.templateJson.value = JSON.stringify(JSON.parse(els.templateJson.value), null, 2);
      } catch {
        alert("The JSON is not valid yet.");
      }
    });

    els.saveTemplateJson.addEventListener("click", () => {
      if (!editingTemplateId) return;
      try {
        const next = normalizeTemplate(JSON.parse(els.templateJson.value));
        next.id = editingTemplateId;
        const index = state.templates.findIndex((template) => template.id === editingTemplateId);
        state.templates[index] = next;
        saveState();
        renderTemplates();
        toast("Template saved.");
      } catch (error) {
        alert(error.message || "Template JSON could not be saved.");
      }
    });

    els.reportSearch.addEventListener("input", renderReports);
  }

  function loadState() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const storedTemplates = Array.isArray(stored.templates) ? stored.templates : [];
      const builtInTemplates = getBuiltInTemplates();
      const builtInIds = new Set(builtInTemplates.map((template) => template.id));
      const customTemplates = storedTemplates.filter((template) => !builtInIds.has(template.id));
      return {
        templates: [...builtInTemplates, ...customTemplates],
        submissions: Array.isArray(stored.submissions) ? stored.submissions : [],
        activeSubmissionId: stored.activeSubmissionId || null
      };
    } catch {
      return { templates: getBuiltInTemplates(), submissions: [], activeSubmissionId: null };
    }
  }

  function getBuiltInTemplates() {
    const externalTemplates =
      Array.isArray(window.CHECKSHEET_TEMPLATES) && window.CHECKSHEET_TEMPLATES.length
        ? window.CHECKSHEET_TEMPLATES
        : [defaultTemplate];
    return externalTemplates.map((template) => normalizeTemplate(template));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      alert(
        "This browser could not store the draft. Photos now use offline browser storage, but this phone may still be full. Please remove a few old photos or clear space and try again."
      );
      throw error;
    }
  }

  async function migrateLegacyPhotoBodies() {
    const legacyPhotos = [];
    state.submissions.forEach((submission) => {
      getPhotoBuckets(submission).forEach((bucket) => {
        bucket.forEach((photo) => {
          if (photo?.src) legacyPhotos.push(photo);
        });
      });
    });
    if (!legacyPhotos.length) return;

    let changed = false;
    for (const photo of legacyPhotos) {
      const storageKey = getPhotoStorageKey(photo) || uid("photo");
      try {
        await putPhotoSrc(storageKey, photo.src);
        photoSrcCache.set(storageKey, photo.src);
        photo.id = storageKey;
        photo.storageKey = storageKey;
        photo.storage = "indexedDB";
        delete photo.src;
        changed = true;
      } catch {
        photo.storage = "inline";
      }
    }

    if (changed) {
      saveState();
      render();
      toast("Photo storage upgraded for this browser.");
    }
  }

  function getPhotoBuckets(submission) {
    return [
      ...Object.values(submission?.itemResponses || {}).map((response) => response.photos || []),
      ...Object.values(submission?.photoEvidence || {}).map((evidence) => evidence.photos || [])
    ];
  }

  function render() {
    els.navButtons.forEach((button) => button.classList.toggle("active", button.dataset.tab === activeTab));
    els.views.forEach((view) => view.classList.toggle("active", view.id === `view-${activeTab}`));

    if (activeTab === "fill") renderFill();
    if (activeTab === "templates") renderTemplates();
    if (activeTab === "reports") renderReports();
    renderSidebar();
    refreshIcons();
  }

  function getChecklistGroup(templateId) {
    return CHECKLIST_GROUPS.find((group) => group.templateIds.includes(templateId)) || {
      function: "New Build",
      team: "Deployment",
      workstream: "",
      templateIds: []
    };
  }

  function getTemplatesForGroup(group) {
    if (group.function === "New Build" && group.team === "Deployment") {
      const mappedIds = new Set(group.templateIds);
      return [
        ...group.templateIds.map((id) => state.templates.find((template) => template.id === id)).filter(Boolean),
        ...state.templates.filter((template) => !CHECKLIST_GROUPS.some((item) => item.templateIds.includes(template.id)) && !mappedIds.has(template.id))
      ];
    }
    return group.templateIds
      .map((id) => state.templates.find((template) => template.id === id))
      .filter(Boolean);
  }

  function renderChecklistPicker(selectedTemplateId = "") {
    const selectedFunction = checklistSelection.function;
    const hasNewBuild = selectedFunction === "New Build";
    const hasTeam = hasNewBuild && Boolean(checklistSelection.team);
    const hasQa = hasTeam && checklistSelection.team === "QA";

    els.checklistFunction.innerHTML = [
      '<option value="">Select function</option>',
      '<option value="New Build">New Build</option>',
      '<option value="O&M">O&amp;M</option>'
    ].join("");
    els.checklistFunction.value = selectedFunction;

    els.checklistTeamField.classList.toggle("hidden", !hasNewBuild);
    els.checklistTeam.innerHTML = [
      '<option value="">Select team</option>',
      '<option value="QA">QA</option>',
      '<option value="Deployment">Deployment</option>',
      '<option value="PTW">PTW</option>',
      '<option value="BOQ">BOQ</option>'
    ].join("");
    els.checklistTeam.value = hasNewBuild ? checklistSelection.team : "";
    els.checklistTeam.disabled = !hasNewBuild;

    els.checklistWorkstreamField.classList.toggle("hidden", !hasQa);
    els.checklistWorkstream.innerHTML = [
      '<option value="">Select workstream</option>',
      ...QA_WORKSTREAMS.map((workstream) => `<option value="${escapeAttr(workstream)}">${escapeHtml(workstream)}</option>`)
    ].join("");
    els.checklistWorkstream.value = hasQa ? checklistSelection.workstream : "";
    els.checklistWorkstream.disabled = !hasQa;

    let group = null;
    if (selectedFunction === "O&M") {
      group = CHECKLIST_GROUPS.find((item) => item.function === "O&M");
    } else if (checklistSelection.team === "Deployment") {
      group = CHECKLIST_GROUPS.find((item) => item.function === "New Build" && item.team === "Deployment");
    } else if (checklistSelection.team === "PTW") {
      group = CHECKLIST_GROUPS.find((item) => item.function === "New Build" && item.team === "PTW");
    } else if (checklistSelection.team === "BOQ") {
      group = CHECKLIST_GROUPS.find((item) => item.function === "New Build" && item.team === "BOQ");
    } else if (hasQa && checklistSelection.workstream) {
      group = CHECKLIST_GROUPS.find(
        (item) => item.function === "New Build" && item.team === "QA" && item.workstream === checklistSelection.workstream
      );
    }

    const matchingTemplates = group ? getTemplatesForGroup(group) : [];
    els.templateSelect.innerHTML = [
      '<option value="">Select checklist</option>',
      ...matchingTemplates.map((template) =>
        `<option value="${escapeAttr(template.id)}">${escapeHtml(template.name)}</option>`
      )
    ].join("");
    els.templateSelect.value = selectedTemplateId && matchingTemplates.some((template) => template.id === selectedTemplateId)
      ? selectedTemplateId
      : "";
    els.templateSelect.disabled = matchingTemplates.length === 0;
    els.newAuditBtn.disabled = !els.templateSelect.value;

    if (matchingTemplates.length) {
      els.checklistEmptyState.textContent = "";
      els.checklistEmptyState.classList.add("hidden");
    } else {
      const message = selectedFunction === "O&M"
        ? "No O&M checklists are assigned yet."
        : !selectedFunction
          ? "Select a function to view its checklists."
          : !checklistSelection.team
            ? "Select QA, Deployment, or PTW."
            : hasQa && !checklistSelection.workstream
              ? "Select a QA workstream."
              : "No checklists are assigned to this group yet.";
      els.checklistEmptyState.textContent = message;
      els.checklistEmptyState.classList.remove("hidden");
    }
  }

  function renderFill() {
    const submission = getActiveSubmission() || createSubmission(state.templates[0].id);
    ensureSubmissionShape(submission);
    const template = submission.templateSnapshot;
    const indusIdField = template.siteFields.find(isIndusIdField);
    const supportsMetadataPrefill = Boolean(indusIdField);
    const metadataPrefill = supportsMetadataPrefill && submission.meta[indusIdField.id]
      ? prefillSiteMetadataFromSavedReports(submission, submission.meta[indusIdField.id])
      : null;

    const activeGroup = getChecklistGroup(submission.templateId);
    checklistSelection.function = activeGroup.function;
    checklistSelection.team = activeGroup.team;
    checklistSelection.workstream = activeGroup.workstream;
    renderChecklistPicker(submission.templateId);

    const siteFieldsHeading = template.siteFieldsHeading
      ? `<h4 class="field-grid-heading">${escapeHtml(template.siteFieldsHeading)}</h4>`
      : "";
    els.auditMeta.innerHTML = siteFieldsHeading + template.siteFields
      .map((field) => renderMetaField(field, submission.meta[field.id] || ""))
      .join("") + (supportsMetadataPrefill
        ? `<p class="field-status" data-metadata-prefill-status role="status" aria-live="polite">${escapeHtml(metadataPrefill ? metadataPrefillMessage(metadataPrefill) : "Enter an Indus ID to check for saved site details.")}</p>`
        : "");

    (metadataPrefill?.filledFieldIds || []).forEach((fieldId) => {
      const input = Array.from(els.auditMeta.querySelectorAll("[data-meta]")).find((item) => item.dataset.meta === fieldId);
      input?.closest(".field-control")?.classList.add("field-control-prefilled");
    });
    if (metadataPrefill?.filledCount) persistActiveSubmission(false);

    els.auditMeta.querySelectorAll("[data-meta]").forEach((input) => {
      const isPtwNumberPart = PTW_TEMPLATE_CONFIG[template.id] && ["country", "tsp_name", "ptw_serial"].includes(input.dataset.meta);
      const isIndusIdInput = isIndusIdField(template.siteFields.find((field) => field.id === input.dataset.meta));
      const mobilePrefix = input.dataset.mobilePrefix || "";
      const mobileDigits = Number(input.dataset.mobileDigits) || 9;
      const eventName = input.tagName === "SELECT" || isPtwNumberPart ? "change" : "input";
      input.addEventListener(eventName, () => {
        if (isIndusIdInput) input.value = input.value.toUpperCase().replace(/\s+/g, "");
        if (mobilePrefix) input.value = extractMobileLocalDigits(input.value, mobilePrefix, mobileDigits);
        input.closest(".field-control")?.classList.remove("field-control-prefilled");
        updateMetaField(submission, input);
        if (isIndusIdInput) fetchRelatedPtwDocuments(submission);
      });
      if (isIndusIdInput) {
        input.addEventListener("change", () => {
          const result = prefillSiteMetadataFromSavedReports(submission, input.value);
          applyMetadataPrefillToForm(result, template);
          const status = els.auditMeta.querySelector("[data-metadata-prefill-status]");
          if (status) status.textContent = metadataPrefillMessage(result);
          persistActiveSubmission(false);
          renderSidebar();
          if (submission.templateSnapshot.boqFatMode) {
            els.checklistSections.innerHTML = [
              ...template.sections.map((section) => renderSection(section, submission)),
              renderPhotoDocumentation(template, submission)
            ].join("");
            bindChecklistEvents(submission);
            renderAuditSummary(submission);
            renderSidebar();
            refreshIcons();
          }
          fetchRelatedPtwDocuments(submission);
        });
      }
    });

    els.auditMeta.querySelectorAll("[data-meta-other]").forEach((input) => {
      input.addEventListener("input", () => {
        const fieldId = input.dataset.metaOther;
        input.closest(".field-control")?.classList.remove("field-control-prefilled");
        markSubmissionDraft(submission);
        submission.meta[fieldId] = input.value;
        updateSubmissionTitle(submission);
        persistActiveSubmission(false);
        renderSidebar();
      });
    });

    els.auditMeta.querySelectorAll("[data-personnel-field]").forEach((fieldElement) => {
      const fieldId = fieldElement.dataset.personnelField;
      const readRows = () => {
        const rows = Array.from(fieldElement.querySelectorAll("[data-person-row]")).map((row) => ({
          name: row.querySelector('[data-person-property="name"]')?.value || "",
          trained: row.querySelector('[data-person-property="trained"]')?.value || "",
          trainingName: row.querySelector('[data-person-property="trainingName"]')?.value || "",
          certificateNumber: row.querySelector('[data-person-property="certificateNumber"]')?.value || ""
        }));
        const legacyDetails = fieldElement.querySelector("[data-personnel-legacy]")?.value || "";
        if (legacyDetails && rows.length) rows[0].legacyDetails = legacyDetails;
        return rows;
      };
      const saveRows = () => {
        markSubmissionDraft(submission);
        submission.meta[fieldId] = readRows();
        persistActiveSubmission(false);
      };

      fieldElement.querySelectorAll("[data-person-property]").forEach((input) => {
        input.addEventListener(input.tagName === "SELECT" ? "change" : "input", saveRows);
      });
      fieldElement.querySelector("[data-personnel-legacy]")?.addEventListener("input", saveRows);
      fieldElement.addEventListener("click", (event) => {
        const addButton = event.target.closest("[data-person-add]");
        if (addButton) {
          const rows = readRows();
          if (rows.length >= PERSONNEL_ENTRY_LIMIT) return;
          markSubmissionDraft(submission);
          rows.push({ name: "", trained: "", trainingName: "", certificateNumber: "" });
          submission.meta[fieldId] = rows;
          persistActiveSubmission(false);
          renderFill();
          return;
        }
        const removeButton = event.target.closest("[data-person-remove]");
        if (!removeButton) return;
        const rows = readRows();
        if (rows.length <= 1) return;
        markSubmissionDraft(submission);
        rows.splice(Number(removeButton.dataset.personIndex), 1);
        submission.meta[fieldId] = rows;
        persistActiveSubmission(false);
        renderFill();
      });
    });

    renderAuditSummary(submission);
    els.checklistSections.innerHTML = [
      ...template.sections.map((section) => renderSection(section, submission)),
      renderPhotoDocumentation(template, submission)
    ].join("");

    bindChecklistEvents(submission);
    hydratePhotoImages(els.checklistSections);
    renderSubmissionActions(submission);
    refreshIcons();
    fetchRelatedPtwDocuments(submission);
  }

  function extractMobileLocalDigits(value, prefix = "+256", maxDigits = 9) {
    let digits = String(value || "").replace(/\D+/g, "");
    const prefixDigits = String(prefix || "").replace(/\D+/g, "");
    if (prefixDigits && digits.startsWith(prefixDigits) && digits.length > maxDigits) {
      digits = digits.slice(prefixDigits.length);
    }
    if (digits.startsWith("0") && digits.length > maxDigits) {
      digits = digits.slice(1);
    }
    return digits.slice(0, maxDigits);
  }

  function formatPrefixedMobile(value, prefix = "+256", maxDigits = 9) {
    const local = extractMobileLocalDigits(value, prefix, maxDigits);
    return local ? `${prefix}${local}` : "";
  }

  function renderMetaField(field, value) {
    const type = field.type || "text";
    const required = field.required ? "required" : "";
    const readOnly = field.readOnly ? "readonly" : "";
    const indusId = isIndusIdField(field);
    if (type === "personnel") return renderPersonnelMetaField(field, value);
    if (field.mobilePrefix) {
      const maxDigits = Number(field.mobileDigits) || 9;
      const localValue = extractMobileLocalDigits(value, field.mobilePrefix, maxDigits);
      return `
        <div class="field-control">
          <label for="meta-${escapeAttr(field.id)}">${escapeHtml(field.label)}${
            field.required ? " *" : ""
          }</label>
          <div class="phone-prefix-input">
            <span class="phone-prefix-code" aria-hidden="true">${escapeHtml(field.mobilePrefix)}</span>
            <input id="meta-${escapeAttr(field.id)}" data-meta="${escapeAttr(field.id)}" data-mobile-prefix="${escapeAttr(field.mobilePrefix)}" data-mobile-digits="${escapeAttr(maxDigits)}" type="tel" inputmode="numeric" maxlength="${escapeAttr(maxDigits)}" pattern="[0-9]{${escapeAttr(maxDigits)}}" value="${escapeAttr(localValue)}" placeholder="7XXXXXXXX" autocomplete="off" title="Enter exactly ${escapeAttr(maxDigits)} digits after ${escapeAttr(field.mobilePrefix)}" ${required} ${readOnly} />
          </div>
        </div>
      `;
    }
    if (type === "select") {
      const options = field.options || [];
      const isOther = Boolean(field.allowOther && value && !options.includes(value));
      const selectedValue = isOther ? "__other__" : value;
      return `
        <div class="field-control">
          <label for="meta-${escapeAttr(field.id)}">${escapeHtml(field.label)}${
            field.required ? " *" : ""
          }</label>
          <select id="meta-${escapeAttr(field.id)}" data-meta="${escapeAttr(field.id)}" data-allow-other="${field.allowOther ? "true" : "false"}" ${required}>
            <option value="">Select ${escapeHtml(field.label)}</option>
            ${options
              .map(
                (option) =>
                  `<option value="${escapeAttr(option)}" ${selectedValue === option ? "selected" : ""}>${escapeHtml(option)}</option>`
              )
              .join("")}
            ${field.allowOther ? `<option value="__other__" ${isOther ? "selected" : ""}>Other</option>` : ""}
          </select>
          ${
            field.allowOther
              ? `<input class="other-input ${isOther ? "" : "hidden"}" data-meta-other="${escapeAttr(field.id)}" value="${escapeAttr(
                  isOther ? value : ""
                )}" placeholder="${escapeAttr(field.otherLabel || "Enter value")}" />`
              : ""
          }
        </div>
      `;
    }
    if (type === "textarea") {
      return `
        <div class="field-control">
          <label for="meta-${escapeAttr(field.id)}">${escapeHtml(field.label)}${field.required ? " *" : ""}</label>
          <textarea id="meta-${escapeAttr(field.id)}" data-meta="${escapeAttr(field.id)}" ${required} ${readOnly}>${escapeHtml(value)}</textarea>
        </div>
      `;
    }
    return `
      <div class="field-control">
        <label for="meta-${escapeAttr(field.id)}">${escapeHtml(field.label)}${
          field.required ? " *" : ""
        }</label>
        <input id="meta-${escapeAttr(field.id)}" data-meta="${escapeAttr(field.id)}" type="${escapeAttr(
          type
        )}" value="${escapeAttr(value)}" ${required} ${readOnly} ${indusId ? 'pattern="(UG|ZM|NG)-[0-9]{7}" minlength="10" maxlength="10" placeholder="UG-1000023" autocomplete="off" autocapitalize="characters" title="Use UG-, ZM-, or NG- followed by exactly 7 digits, for example UG-1000023."' : ""} />
      </div>
    `;
  }

  function normalizePersonnelRows(value) {
    if (typeof value === "string") {
      return value.trim()
        ? [{ name: "", trained: "", trainingName: "", certificateNumber: "", legacyDetails: value.trim() }]
        : [];
    }
    if (!Array.isArray(value)) return [];
    return value.map((person) => ({
      name: String(person?.name || ""),
      trained: String(person?.trained || ""),
      trainingName: String(person?.trainingName || ""),
      certificateNumber: String(person?.certificateNumber || ""),
      legacyDetails: String(person?.legacyDetails || "")
    }));
  }

  function renderPersonnelMetaField(field, value) {
    const people = normalizePersonnelRows(value);
    const displayRows = people.length ? people : [{ name: "", trained: "", trainingName: "", certificateNumber: "" }];
    const legacyDetails = people.map((person) => person.legacyDetails).filter(Boolean).join("\n");
    return `
      <div class="field-control personnel-control" data-personnel-field="${escapeAttr(field.id)}">
        <label>${escapeHtml(field.label)}</label>
        <div class="personnel-rows">
          ${displayRows.map((person, index) => `
            <div class="personnel-row" data-person-row>
              <div class="personnel-row-heading">
                <strong>Person ${index + 1}</strong>
                <button class="icon-button" type="button" data-person-remove data-person-index="${index}" aria-label="Remove person ${index + 1}" title="Remove person ${index + 1}" ${displayRows.length <= 1 ? "disabled" : ""}>
                  <i data-lucide="trash-2" aria-hidden="true"></i>
                </button>
              </div>
              <label class="personnel-input"><span>Name</span><input type="text" data-person-property="name" value="${escapeAttr(person.name)}" autocomplete="name" /></label>
              <label class="personnel-input"><span>Trained</span><select data-person-property="trained">
                <option value="">Select</option>
                <option value="Yes" ${person.trained === "Yes" ? "selected" : ""}>Yes</option>
                <option value="No" ${person.trained === "No" ? "selected" : ""}>No</option>
              </select></label>
              <label class="personnel-input"><span>Training Name</span><input type="text" data-person-property="trainingName" value="${escapeAttr(person.trainingName)}" /></label>
              <label class="personnel-input"><span>Training Certificate Number</span><input type="text" data-person-property="certificateNumber" value="${escapeAttr(person.certificateNumber)}" /></label>
            </div>
          `).join("")}
        </div>
        ${legacyDetails ? `
          <label class="personnel-legacy"><span>Previously entered personnel details</span><textarea data-personnel-legacy>${escapeHtml(legacyDetails)}</textarea></label>
        ` : ""}
        <button class="secondary-button personnel-add" type="button" data-person-add ${displayRows.length >= PERSONNEL_ENTRY_LIMIT ? "disabled" : ""}>
          <i data-lucide="user-round-plus" aria-hidden="true"></i>Add Person
        </button>
      </div>
    `;
  }

  function updateMetaField(submission, input) {
    markSubmissionDraft(submission);
    const fieldId = input.dataset.meta;
    const otherInput = els.auditMeta.querySelector(`[data-meta-other="${fieldId}"]`);
    if (input.dataset.allowOther === "true") {
      const useOther = input.value === "__other__";
      if (otherInput) otherInput.classList.toggle("hidden", !useOther);
      submission.meta[fieldId] = useOther ? otherInput?.value || "" : input.value;
    } else if (input.dataset.mobilePrefix) {
      submission.meta[fieldId] = formatPrefixedMobile(input.value, input.dataset.mobilePrefix, Number(input.dataset.mobileDigits) || 9);
    } else {
      submission.meta[fieldId] = input.value;
    }
    if (isIndusIdField(submission.templateSnapshot.siteFields.find((field) => field.id === fieldId))) {
      submission.meta.indus_id = input.value;
    }
    if (["country", "tsp_name", "ptw_serial"].includes(fieldId) && PTW_TEMPLATE_CONFIG[submission.templateId]) {
      syncGeneratedPtwNumber(submission);
      const numberField = els.auditMeta.querySelector('[data-meta="ptw_number"]');
      if (numberField) numberField.value = submission.meta.ptw_number || "";
    }
    updateSubmissionTitle(submission);
    persistActiveSubmission(false);
    renderSidebar();
  }

  function syncGeneratedPtwNumber(submission) {
    const config = PTW_TEMPLATE_CONFIG[submission.templateId];
    if (!config) return;
    submission.meta ||= {};
    submission.meta.activity_type = config.activity;
    const countryPrefix = PTW_COUNTRY_PREFIXES[String(submission.meta.country || "").trim()];
    const partner = String(submission.meta.tsp_name || "").trim().replace(/[\\/]+/g, "-").replace(/\s+/g, " ");
    const serial = String(submission.meta.ptw_serial || "").trim();
    if (!countryPrefix || !partner || !/^\d+$/.test(serial)) {
      submission.meta.ptw_number = "";
      return;
    }

    const identityPrefix = `${countryPrefix}/${config.activity}/${partner}/`;
    const formattedSerial = serial.padStart(3, "0");
    const existingNumber = String(submission.meta.ptw_number || "");
    if (existingNumber.startsWith(identityPrefix) && existingNumber.endsWith(`/${formattedSerial}`)) return;

    const now = new Date();
    submission.meta.ptw_number = `${identityPrefix}${PTW_MONTH_NAMES[now.getMonth()]}/${now.getFullYear()}/${formattedSerial}`;
  }

  function validatePtwRequiredFields(submission, focusMissing = true) {
    if (!PTW_TEMPLATE_CONFIG[submission.templateId]) return true;
    ensureSubmissionShape(submission);
    const missing = submission.templateSnapshot.siteFields.filter((field) =>
      field.required && !String(submission.meta[field.id] || "").trim()
    );
    if (submission.meta.ptw_serial && !/^\d+$/.test(String(submission.meta.ptw_serial).trim())) {
      toast("PTW Serial Number must contain digits only.");
      if (focusMissing) els.auditMeta.querySelector('[data-meta="ptw_serial"]')?.focus();
      return false;
    }
    if (!PTW_COUNTRY_PREFIXES[String(submission.meta.country || "").trim()]) {
      toast("Select Uganda, Zambia, or Nigeria to generate the correct PTW Number prefix.");
      if (focusMissing) els.auditMeta.querySelector('[data-meta="country"]')?.focus();
      return false;
    }
    if (!missing.length) return true;
    toast(`Complete required PTW fields: ${missing.map((field) => field.label).join(", ")}. Enter the serial number to generate the PTW Number.`);
    if (focusMissing) els.auditMeta.querySelector(`[data-meta="${missing[0].id}"]`)?.focus();
    return false;
  }

  function validateSubmissionForExport(submission) {
    if (!validatePtwRequiredFields(submission)) return false;
    if (!submission.templateSnapshot.hoto) return true;
    ensureSubmissionShape(submission);
    const missing = submission.templateSnapshot.siteFields.filter((field) =>
      field.required && !String(submission.meta[field.id] || "").trim()
    );
    if (!missing.length) return true;
    toast(`Complete required HOTO details: ${missing.map((field) => field.label).join(", ")}.`);
    els.auditMeta.querySelector(`[data-meta="${missing[0].id}"]`)?.focus();
    return false;
  }

  function isIndusIdField(field) {
    if (!field) return false;
    const identity = `${field.id || ""} ${field.label || ""}`.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    return /\bindus\s+(?:site\s+)?id\b/.test(identity);
  }

  function getSubmissionIndusId(submission) {
    const field = submission.templateSnapshot.siteFields.find(isIndusIdField);
    return getMetaValue(submission.meta, ["indus_id", "indus-id", "indus_site_id", "indus-site-id", field?.id].filter(Boolean));
  }

  function getReusableFieldKey(field) {
    const id = String(field.id || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    const label = String(field.label || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (/\bindus\s+(?:site\s+)?id\b/.test(`${id.replace(/_/g, " ")} ${label}`)) return "";
    if (/site\s*id\s*\/\s*name|site\s+id\s+name/.test(label) || id === "site_id_name") return "site_id";
    for (const [key, aliases] of Object.entries(GENERAL_META_ALIASES)) {
      const terms = [key, ...aliases].map((value) => value.toLowerCase().replace(/_/g, " "));
      if (terms.includes(id.replace(/_/g, " ")) || terms.includes(label)) return key;
    }
    return id || label;
  }

  function isReusableGeneralField(field) {
    if (isIndusIdField(field) || field.type === "personnel") return false;
    const identity = `${field.id || ""} ${field.label || ""}`;
    return !NON_REUSABLE_META_TERMS.test(identity);
  }

  function getReusableFieldValue(candidate, targetField) {
    const targetKey = getReusableFieldKey(targetField);
    const legacyCombinedField = (candidate.templateSnapshot.siteFields || []).find((field) =>
      field.id === "site_id_name" || /site\s*id\s*\/\s*name|site\s+id\s+name/i.test(field.label || "")
    );
    if (legacyCombinedField && ["site_id", "site_name"].includes(targetKey)) {
      const combined = String(candidate.meta?.[legacyCombinedField.id] || "");
      const parts = combined.split(/\s+\/\s+|\r?\n|\s+\|\s+/).map((part) => part.trim()).filter(Boolean);
      if (parts.length > 1) return targetKey === "site_id" ? parts[0] : parts.slice(1).join(" / ");
    }
    const aliases = [
      ...(targetField.autoFillFromPrevious || []),
      targetField.id,
      ...(GENERAL_META_ALIASES[getReusableFieldKey(targetField)] || [])
    ].filter(Boolean);
    const directValue = getMetaValue(candidate.meta, aliases);
    if (directValue) return directValue;

    for (const sourceField of candidate.templateSnapshot.siteFields || []) {
      if (getReusableFieldKey(sourceField) !== targetKey) continue;
      const value = candidate.meta?.[sourceField.id];
      if (value != null && typeof value !== "object" && String(value).trim()) return String(value).trim();
    }
    return "";
  }

  function canPrefillField(field, value) {
    if (!value || field.type !== "select") return Boolean(value);
    return field.options.includes(value) || field.allowOther;
  }

  function prefillSiteMetadataFromSavedReports(submission, indusId) {
    const normalizedId = String(indusId || "").trim().toLowerCase();
    const fields = submission.templateSnapshot.siteFields.filter(isReusableGeneralField);
    if (!normalizedId) return { matched: false, hasValues: false, filledFieldIds: [], filledCount: 0, matchCount: 0 };

    const previous = state.submissions
      .filter((candidate) => {
        if (candidate.id === submission.id) return false;
        const candidateId = getSubmissionIndusId(candidate);
        return candidateId.trim().toLowerCase() === normalizedId;
      })
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));

    const filledFieldIds = [];
    fields.forEach((field) => {
      if (String(submission.meta[field.id] || "").trim()) return;
      const value = previous.map((candidate) => getReusableFieldValue(candidate, field)).find(Boolean) || "";
      if (!canPrefillField(field, value)) return;
      submission.meta[field.id] = value;
      filledFieldIds.push(field.id);
    });

    return {
      matched: previous.length > 0,
      hasValues: filledFieldIds.length > 0,
      filledFieldIds,
      filledCount: filledFieldIds.length,
      matchCount: previous.length,
      values: Object.fromEntries(filledFieldIds.map((fieldId) => [fieldId, submission.meta[fieldId]]))
    };
  }

  function applyMetadataPrefillToForm(result, template) {
    (result.filledFieldIds || []).forEach((fieldId) => {
      const field = template.siteFields.find((item) => item.id === fieldId);
      const input = Array.from(els.auditMeta.querySelectorAll("[data-meta]")).find((item) => item.dataset.meta === fieldId);
      const container = input?.closest(".field-control");
      if (!field || !input || !container) return;
      if (input.tagName === "SELECT") {
        const otherInput = Array.from(container.querySelectorAll("[data-meta-other]")).find((item) => item.dataset.metaOther === fieldId);
        if (field.options.includes(result.values?.[fieldId])) input.value = result.values[fieldId];
        else if (field.allowOther && otherInput) {
          input.value = "__other__";
          otherInput.value = result.values[fieldId] || "";
          otherInput.classList.remove("hidden");
        }
      } else {
        input.value = result.values?.[fieldId] || "";
      }
      container.classList.add("field-control-prefilled");
    });
  }

  function getMetaValue(meta, ids) {
    for (const id of ids) {
      const value = meta?.[id];
      if (value != null && String(value).trim()) return String(value).trim();
    }
    return "";
  }

  function metadataPrefillMessage(result) {
    if (!result) return "";
    if (result.hasValues) return `Loaded ${result.filledCount} saved site detail${result.filledCount === 1 ? "" : "s"} from previous checksheet${result.matchCount === 1 ? "" : "s"}. Please verify the highlighted fields and update anything that changed.`;
    return result.matched
      ? "Previous checksheets found for this Indus ID. Existing entries were kept; verify them and update any details that changed."
      : "No saved details found for this Indus ID.";
  }

  function getReportFilenameBase(submission) {
    const meta = submission.meta || {};
    const indusId = getSubmissionIndusId(submission) || "UnknownIndusID";
    const siteField = submission.templateSnapshot.siteFields.find((field) => getReusableFieldKey(field) === "site_name");
    const siteName = getMetaValue(meta, ["site_name", "work_location", "site_name_address", siteField?.id].filter(Boolean)) || "UnknownSite";
    const checklistName = getReportChecklistLabel(submission.templateSnapshot.name || "Checksheet");
    return [indusId, siteName, checklistName]
      .map((part) => String(part || "").normalize("NFKC")
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
        .replace(/\s+/g, " ")
        .replace(/^[. ]+|[. ]+$/g, "")
        .slice(0, 90) || "Unknown")
      .join("_");
  }

  function getReportDisplayTitle(submission) {
    const meta = submission.meta || {};
    const siteField = submission.templateSnapshot.siteFields.find((field) => getReusableFieldKey(field) === "site_name");
    const siteName = getMetaValue(meta, ["site_name", "work_location", "site_name_address", siteField?.id].filter(Boolean));
    return getSubmissionIndusId(submission) && siteName
      ? getReportFilenameBase(submission)
      : submission.title || submission.templateSnapshot.name || "Untitled audit";
  }

  function getReportChecklistLabel(name) {
    return String(name)
      .replace(/^Civil Installation \(C-2\) Stage Audit Check Sheet$/i, "Civil installation (C2)")
      .replace(/^Civil Installation \(C-3\) Stage Audit Check Sheet$/i, "Civil installation (C3)");
  }

  function renderSummary(submission) {
    if (submission.templateSnapshot.photoComplianceDenominator) {
      const stats = getStats(submission);
      return [
        ["Days Documented", `${stats.daysDocumented}/${stats.total}`],
        ["Photos Submitted", stats.photos],
        ["Curing Compliance", `${stats.compliancePercent.toFixed(1)}%`]
      ]
        .map(([label, value]) => `
          <div class="summary-item">
            <strong>${value}</strong>
            <span>${label}</span>
          </div>
        `)
        .join("");
    }
    if (submission.templateSnapshot.boqMode) {
      const stats = getStats(submission);
      return [
        ["Lines Filled", `${stats.ok}/${stats.total}`],
        ["Uploads", stats.photos]
      ]
        .map(([label, value]) => `
          <div class="summary-item">
            <strong>${value}</strong>
            <span>${label}</span>
          </div>
        `)
        .join("");
    }
    if (submission.templateId === "tpl-rfai-snags-checklist" || submission.templateSnapshot.snagListMode) {
      const stats = getStats(submission);
      return [
        ["Snags Identified", stats.total],
        ["Rectified on Site", stats.rectified],
        ["Pending", stats.pending],
        ["Photos", stats.photos]
      ]
        .map(([label, value]) => `
          <div class="summary-item">
            <strong>${value}</strong>
            <span>${label}</span>
          </div>
        `)
        .join("");
    }
    if (submission.templateId === REBOUND_HAMMER_TEMPLATE_ID) {
      const stats = getStats(submission);
      return [
        ["Test Areas", stats.total],
        ["Complete", stats.ok],
        ["Awaiting Readings", stats.pending],
        ["Photos", stats.photos]
      ]
        .map(([label, value]) => `
          <div class="summary-item">
            <strong>${value}</strong>
            <span>${label}</span>
          </div>
        `)
        .join("");
    }
    if (submission.templateSnapshot.hoto) {
      const stats = getStats(submission);
      return [
        ["Total Checkpoints", stats.total],
        ["Pass", stats.pass],
        ["Defect", stats.defect],
        ["Fail", stats.fail],
        ["N/A", stats.na],
        ["Pending", stats.pending],
        ["Photos", stats.photos]
      ].map(([label, value]) => `
        <div class="summary-item">
          <strong>${value}</strong>
          <span>${label}</span>
        </div>
      `).join("");
    }
    if (PTW_TEMPLATE_CONFIG[submission.templateId]) {
      const stats = getStats(submission);
      return [
        ["Total", stats.total],
        ["Yes", stats.yes],
        ["No", stats.no],
        ["N/A", stats.na],
        ["Pending", stats.pending],
        ["Photos", stats.photos]
      ].map(([label, value]) => `
        <div class="summary-item">
          <strong>${value}</strong>
          <span>${label}</span>
        </div>
      `).join("");
    }
    const stats = getStats(submission);
    const summary = [
      ["Total", stats.total],
      ["OK", stats.ok],
      ["Not OK", stats.notOk],
      ["Pending", stats.pending],
      ["Photos", stats.photos]
    ];
    if (stats.partial) summary.splice(3, 0, ["Partial OK", stats.partial]);
    return summary
      .map(
        ([label, value]) => `
          <div class="summary-item">
            <strong>${value}</strong>
            <span>${label}</span>
          </div>
        `
      )
      .join("");
  }

  function renderAuditSummary(submission) {
    const showSummary = !PTW_TEMPLATE_CONFIG[submission.templateId];
    els.auditSummary.style.display = showSummary ? "" : "none";
    els.auditSummary.innerHTML = showSummary ? renderSummary(submission) : "";
  }

  function renderSection(section, submission) {
    if (section.informational) {
      return `
        <section class="section-block">
          <div class="section-title">
            <div>
              <h3>${escapeHtml(section.title)}</h3>
              ${section.description ? `<p>${escapeHtml(section.description)}</p>` : ""}
            </div>
          </div>
          ${section.prefixLines.length ? `
            <div class="section-prefix-lines">
              ${section.prefixLines.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
            </div>
          ` : ""}
        </section>
      `;
    }
    const isBoq = Boolean(submission.templateSnapshot.boqMode);
    const rfaiExclusion = isBoq && submission.templateSnapshot.boqFatMode
      ? getRfaiFilledItemsForIndusId(submission)
      : { matchedCount: 0, indusId: "", excludedIds: new Set(), excludedItems: [] };
    const visibleItems = rfaiExclusion.excludedIds.size
      ? section.items.filter((item) => !rfaiExclusion.excludedIds.has(String(item.id)))
      : section.items;
    const checkpointCount = visibleItems.filter((item) => !item.commentOnly).length;
    const exclusionBanner = isBoq && submission.templateSnapshot.boqFatMode
      ? (rfaiExclusion.excludedItems.length
          ? `<div class="boq-rfai-banner">
              <strong>Matched RFAI BOQ (${escapeHtml(rfaiExclusion.indusId)}):</strong> ${rfaiExclusion.excludedItems.length} item${rfaiExclusion.excludedItems.length === 1 ? "" : "s"} already filled in RFAI BOQ ${rfaiExclusion.excludedItems.length === 1 ? "has" : "have"} been removed from FAT BOQ.
              <details class="boq-rfai-details"><summary>View removed RFAI items (${rfaiExclusion.excludedItems.length})</summary><ul>${rfaiExclusion.excludedItems.map((it) => `<li><strong>${escapeHtml(it.id)}</strong> — ${escapeHtml(it.description)} (Qty: ${escapeHtml(it.qty)})</li>`).join("")}</ul></details>
            </div>`
          : (rfaiExclusion.indusId && rfaiExclusion.matchedCount
              ? `<div class="boq-rfai-banner boq-rfai-banner-info">Matched RFAI BOQ (${escapeHtml(rfaiExclusion.indusId)}), no filled items to remove.</div>`
              : (rfaiExclusion.indusId ? `<div class="boq-rfai-banner boq-rfai-banner-info">No saved RFAI BOQ found for ${escapeHtml(rfaiExclusion.indusId)} — showing all FAT BOQ items.</div>` : "")))
      : "";
    return `
      <section class="section-block">
        <div class="section-title">
          <div>
            <h3>${escapeHtml(section.title)}</h3>
            ${section.description ? `<p>${escapeHtml(section.description)}</p>` : ""}
          </div>
          ${checkpointCount ? `<span class="tag">${checkpointCount} ${isBoq ? "items" : "checkpoints"}</span>` : ""}
        </div>
        ${exclusionBanner}
        <div class="checkpoint-list">
          ${isBoq
            ? (visibleItems.length ? visibleItems.map((item) => renderBoqItem(section, item, submission)).join("") : `<p class="boq-empty-note">All standard items were already filled in RFAI BOQ. Use Additional Line Items below if needed.</p>`)
            : visibleItems.map((item) => renderCheckpoint(section, item, submission)).join("")}
        </div>
      </section>
      ${isBoq && submission.templateSnapshot.boqFatMode ? renderFatAdditionalSection(submission) : ""}
    `;
  }

  function parseBoqNumber(value) {
    const num = Number(String(value ?? "").replace(/,/g, "").trim());
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }

  function formatBoqMoney(value) {
    const num = Number(value) || 0;
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: num % 1 ? 2 : 0,
      maximumFractionDigits: 2
    }).format(num);
  }

  function getBoqEffectiveItem(item, response) {
    if (Array.isArray(item.boqOptions) && item.boqOptions.length) {
      const chosen = item.boqOptions.find((opt) => opt.code === response?.boqCode) || item.boqOptions[0];
      return {
        code: chosen.code,
        description: chosen.description,
        unit: chosen.unit || "Each",
        uom: chosen.uom || "Each",
        unitPrice: Number(chosen.unitPrice) || 0,
        isOption: true
      };
    }
    return {
      code: item.boqItemCode || "",
      description: item.item || "",
      unit: item.boqUnit || "Each",
      uom: item.boqUom || "Each",
      unitPrice: Number(item.boqUnitPrice) || 0,
      isOption: false
    };
  }

  const BOQ_ADDITIONAL_LABELS = {
    existing: "Existing Item",
    new: "New Item",
    "non-code": "Non Code Based"
  };

  function getBoqAdditionalItems(submission) {
    if (!Array.isArray(submission.boqAdditionalItems)) submission.boqAdditionalItems = [];
    return submission.boqAdditionalItems;
  }

  function getRfaiFilledItemsForIndusId(submission) {
    const indusId = String(getSubmissionIndusId(submission) || "").trim().toUpperCase();
    const excludedIds = new Set();
    const excludedItems = [];
    if (!submission?.templateSnapshot?.boqFatMode || !indusId) {
      return { matchedCount: 0, indusId, excludedIds, excludedItems };
    }
    const rfaiMatches = state.submissions.filter((candidate) => {
      if (!candidate || candidate.id === submission.id) return false;
      if (candidate.templateId !== "tpl-rfai-boq") return false;
      return String(getSubmissionIndusId(candidate) || "").trim().toUpperCase() === indusId;
    });
    const templateItems = submission.templateSnapshot.sections.flatMap((section) => section.items);
    const itemById = new Map(templateItems.map((it) => [String(it.id), it]));
    rfaiMatches.forEach((rfaiSub) => {
      const responses = rfaiSub.itemResponses || {};
      Object.entries(responses).forEach(([itemId, resp]) => {
        if (!resp || excludedIds.has(String(itemId))) return;
        const item = itemById.get(String(itemId));
        if (item?.boqBpSuppliedRule && resp.boqBpSupplied !== "Yes") return;
        const rawQty = String(resp.boqQtyGrid ?? "").trim();
        if (!rawQty || parseBoqNumber(rawQty) <= 0) return;
        excludedIds.add(String(itemId));
        const spec = item ? getBoqEffectiveItem(item, resp) : { description: itemId };
        excludedItems.push({ id: String(itemId), description: spec.description, qty: rawQty });
      });
    });
    return { matchedCount: rfaiMatches.length, indusId, excludedIds, excludedItems };
  }

  function renderFatAdditionalItemRow(entry, index) {
    const catLabel = BOQ_ADDITIONAL_LABELS[entry.category] || "Additional";
    return `
      <article class="boq-item boq-additional-row" data-boq-add-uid="${escapeAttr(entry.uid)}">
        <div class="boq-item-header">
          <div class="boq-item-title-group">
            <span class="checkpoint-id">A${index + 1}</span>
            <h4>${escapeHtml(entry.description)}</h4>
          </div>
          <div class="boq-meta-pills">
            <span class="tag boq-cat-tag boq-cat-${escapeAttr(entry.category)}">${escapeHtml(catLabel)}</span>
            ${entry.code ? `<span class="boq-code-badge">${escapeHtml(entry.code)}</span>` : ""}
            <span class="tag">UOM: ${escapeHtml(entry.uom || "Each")}</span>
            <span class="tag">Validate: ${escapeHtml(entry.validateBy || "DE")}</span>
            <button type="button" class="boq-remove-btn" data-boq-add-remove="${escapeAttr(entry.uid)}" title="Remove item" aria-label="Remove item">&times;</button>
          </div>
        </div>
        <div class="boq-qty-grid">
          <label class="boq-field">
            <span>Qty</span>
            <input type="number" min="0" step="any" inputmode="decimal" data-boq-add-field="qty" value="${escapeAttr(entry.qty ?? "")}" placeholder="0" />
          </label>
          <label class="boq-field">
            <span>Remarks (optional)</span>
            <input type="text" data-boq-add-field="remarks" value="${escapeAttr(entry.remarks || "")}" placeholder="Remarks" />
          </label>
        </div>
      </article>
    `;
  }

  function buildAdditionalItemOptionsHtml(category) {
    const catalog = window.BOQ_ADDITIONAL_CATALOG || {};
    const list = Array.isArray(catalog[category]) ? catalog[category] : [];
    return `<option value="">Select item to add...</option>` + list.map((it) => {
      const prefix = it.sourceGroup ? `[${it.sourceGroup}] ` : "";
      const label = `${prefix}${it.description} (${it.uom || "Each"})`;
      return `<option value="${escapeAttr(it.key)}">${escapeHtml(label)}</option>`;
    }).join("");
  }

  function renderFatAdditionalSection(submission) {
    const added = getBoqAdditionalItems(submission);
    return `
      <section class="section-block boq-additional-section" data-boq-additional-section>
        <div class="section-title">
          <div>
            <h3>Additional Line Items</h3>
            <p>Select a category and add individual items as required.</p>
          </div>
          <span class="tag" data-boq-add-count>${added.length} added</span>
        </div>
        <div class="boq-additional-picker">
          <label class="boq-field">
            <span>Category</span>
            <select data-boq-add-category aria-label="Additional item category">
              <option value="existing">1) Existing Items Addition (Foundation / RFAI)</option>
              <option value="new">2) New Items Addition</option>
              <option value="non-code">3) Non Code Based Addition</option>
            </select>
          </label>
          <label class="boq-field boq-additional-item-field">
            <span>Select Line Item</span>
            <select data-boq-add-item aria-label="Select additional line item">
              ${buildAdditionalItemOptionsHtml("existing")}
            </select>
          </label>
          <button type="button" class="primary-button boq-add-btn" data-boq-add-btn>+ Add Item</button>
        </div>
        <div class="checkpoint-list" data-boq-additional-list>
          ${added.length ? added.map((entry, idx) => renderFatAdditionalItemRow(entry, idx)).join("") : `<p class="boq-empty-note">No additional line items added yet.</p>`}
        </div>
      </section>
    `;
  }

  function getBoqTotals(submission) {
    const allItems = submission.templateSnapshot.sections.flatMap((section) => section.items);
    const rfaiExcluded = submission.templateSnapshot.boqFatMode
      ? getRfaiFilledItemsForIndusId(submission).excludedIds
      : new Set();
    const items = rfaiExcluded.size
      ? allItems.filter((item) => !rfaiExcluded.has(String(item.id)))
      : allItems;
    const hasAutoLabour = items.some((item) => item.boqAutoLabour);
    let materialGrid = 0;
    let materialQe = 0;
    let materialDe = 0;
    let materialEffective = 0;
    let nonMaterialEffective = 0;
    let nonMaterialGrid = 0;
    let nonMaterialQe = 0;
    let nonMaterialDe = 0;
    let additionalTotal = 0;
    let additionalFilled = 0;
    let filled = 0;
    let total = 0;
    let labourRate = 0.18;

    items.forEach((item) => {
      if (item.boqAutoLabour) {
        if (Number(item.boqLabourRate) > 0) labourRate = Number(item.boqLabourRate);
        return;
      }
      total += 1;
      const response = getItemResponse(submission, item.id);
      if (item.boqBpSuppliedRule && response.boqBpSupplied !== "Yes") return;
      const spec = getBoqEffectiveItem(item, response);
      const hasGrid = String(response.boqQtyGrid ?? "").trim() !== "";
      const hasQe = String(response.boqQtyQe ?? "").trim() !== "";
      const hasDe = String(response.boqQtyDe ?? "").trim() !== "";
      if (hasGrid || hasQe || hasDe) filled += 1;

      const qtyGrid = hasGrid ? parseBoqNumber(response.boqQtyGrid) : 0;
      const qtyQe = hasQe ? parseBoqNumber(response.boqQtyQe) : 0;
      const qtyDe = hasDe ? parseBoqNumber(response.boqQtyDe) : 0;
      const qtyEff = hasDe ? qtyDe : hasQe ? qtyQe : qtyGrid;

      const amtGrid = qtyGrid * spec.unitPrice;
      const amtQe = qtyQe * spec.unitPrice;
      const amtDe = qtyDe * spec.unitPrice;
      const amtEff = qtyEff * spec.unitPrice;

      if (item.boqIncludeInLabour) {
        materialGrid += amtGrid;
        materialQe += amtQe;
        materialDe += amtDe;
        materialEffective += amtEff;
      } else {
        nonMaterialGrid += amtGrid;
        nonMaterialQe += amtQe;
        nonMaterialDe += amtDe;
        nonMaterialEffective += amtEff;
      }
    });

    const additionalItems = submission.templateSnapshot.boqFatMode ? getBoqAdditionalItems(submission) : [];
    additionalItems.forEach((entry) => {
      const hasQty = String(entry.qty ?? "").trim() !== "";
      if (hasQty) additionalFilled += 1;
      const qty = hasQty ? parseBoqNumber(entry.qty) : 0;
      const price = entry.hasPrice !== false ? (Number(entry.unitPrice) || 0) : 0;
      additionalTotal += qty * price;
    });

    const effectiveRate = hasAutoLabour ? labourRate : 0;
    const labourGrid = materialGrid * effectiveRate;
    const labourQe = materialQe * effectiveRate;
    const labourDe = materialDe * effectiveRate;
    const labourEffective = materialEffective * effectiveRate;

    return {
      filled: filled + additionalFilled,
      total: total + additionalItems.length,
      hasAutoLabour,
      labourRate: effectiveRate,
      materialGrid,
      materialQe,
      materialDe,
      materialEffective,
      subtotalGrid: materialGrid + nonMaterialGrid,
      subtotalEffective: materialEffective + nonMaterialEffective,
      additionalTotal,
      additionalCount: additionalItems.length,
      labourGrid,
      labourQe,
      labourDe,
      labourEffective,
      grandGrid: materialGrid + nonMaterialGrid + labourGrid + additionalTotal,
      grandQe: materialQe + nonMaterialQe + labourQe + additionalTotal,
      grandDe: materialDe + nonMaterialDe + labourDe + additionalTotal,
      grandEffective: materialEffective + nonMaterialEffective + labourEffective + additionalTotal
    };
  }

  function renderBoqItem(section, item, submission) {
    const response = getItemResponse(submission, item.id);
    if (Array.isArray(item.boqOptions) && item.boqOptions.length && !response.boqCode) {
      response.boqCode = item.boqOptions[0].code;
    }
    if (item.boqBpSuppliedRule && !response.boqBpSupplied) {
      response.boqBpSupplied = "No";
    }
    const bpDisabled = Boolean(item.boqBpSuppliedRule && response.boqBpSupplied !== "Yes");
    const spec = getBoqEffectiveItem(item, response);
    if (item.boqAutoLabour) {
      return `
        <article class="boq-item boq-item-auto" data-section-id="${escapeAttr(section.id)}" data-item-id="${escapeAttr(item.id)}" data-boq-auto="true">
          <div class="boq-item-header">
            <div class="boq-item-title-group">
              <span class="checkpoint-id">${escapeHtml(item.id)}</span>
              <h4>${escapeHtml(item.item)}</h4>
            </div>
            <div class="boq-meta-pills">
              ${spec.code ? `<span class="boq-code-badge">${escapeHtml(spec.code)}</span>` : ""}
              <span class="tag pdf-ready-tag">Auto Calculated (18% of S.No 4–57)</span>
            </div>
          </div>
        </article>
      `;
    }
    const qtyLabel = submission.templateId === "tpl-grid-boq" ? "Qty by Grid Partner" : "Qty by Partner";
    const qtyPlaceholder = bpDisabled ? "Select BP Supplied first" : (item.boqFixQty ? `Fix: ${item.boqFixQty}` : "0");
    return `
      <article class="boq-item${bpDisabled ? " boq-item-bp-off" : ""}" data-section-id="${escapeAttr(section.id)}" data-item-id="${escapeAttr(item.id)}">
        <div class="boq-item-header">
          <div class="boq-item-title-group">
            <span class="checkpoint-id">${escapeHtml(item.id)}</span>
            <h4 data-boq-desc>${escapeHtml(spec.description)}</h4>
          </div>
          <div class="boq-meta-pills">
            ${spec.code ? `<span class="boq-code-badge" data-boq-code-badge>${escapeHtml(spec.code)}</span>` : `<span class="boq-code-badge" data-boq-code-badge hidden></span>`}
            <span class="tag" data-boq-uom>UOM: ${escapeHtml(spec.uom)}</span>
            ${item.boqFixQty ? `<span class="tag">Fix Qty: ${escapeHtml(item.boqFixQty)}</span>` : ""}
            <span class="tag">Validate: ${escapeHtml(item.boqValidateBy || "-")}</span>
          </div>
        </div>
        ${Array.isArray(item.boqOptions) && item.boqOptions.length ? `
          <div class="boq-option-box">
            <select data-boq-field="boqCode" aria-label="Select Item Description">
              ${item.boqOptions.map((opt) => `
                <option value="${escapeAttr(opt.code)}" ${response.boqCode === opt.code ? "selected" : ""}>${escapeHtml(opt.description)}</option>
              `).join("")}
            </select>
          </div>
        ` : ""}
        ${item.boqBpSuppliedRule ? `
          <div class="boq-bp-rule-box">
            <label class="boq-field">
              <span>BP Supplied?</span>
              <select data-boq-field="boqBpSupplied" aria-label="BP Supplied">
                <option value="No" ${response.boqBpSupplied !== "Yes" ? "selected" : ""}>No (Not Supplied by BP)</option>
                <option value="Yes" ${response.boqBpSupplied === "Yes" ? "selected" : ""}>Yes (BP Supplied)</option>
              </select>
            </label>
          </div>
        ` : ""}
        <div class="boq-qty-grid">
          <label class="boq-field">
            <span>${qtyLabel}</span>
            <input type="number" min="0" step="any" inputmode="decimal" data-boq-field="boqQtyGrid" value="${escapeAttr(bpDisabled ? "" : (response.boqQtyGrid ?? ""))}" placeholder="${escapeAttr(qtyPlaceholder)}" ${bpDisabled ? "disabled" : ""} />
          </label>
          <label class="boq-field">
            <span>Remarks (optional)</span>
            <input type="text" data-boq-field="remarks" value="${escapeAttr(response.remarks || "")}" placeholder="Remarks" />
          </label>
        </div>
      </article>
    `;
  }

  function updateBoqLiveUi(submission) {
    const totals = getBoqTotals(submission);
    const items = submission.templateSnapshot.sections.flatMap((section) => section.items);
    items.forEach((item) => {
      const row = els.checklistSections?.querySelector(`[data-item-id="${CSS.escape(item.id)}"]`);
      if (!row) return;
      if (item.boqAutoLabour) {
        const e = row.querySelector("[data-boq-labour-effective]");
        if (e) e.textContent = formatBoqMoney(totals.labourGrid);
        return;
      }
      const response = getItemResponse(submission, item.id);
      const spec = getBoqEffectiveItem(item, response);
      const descEl = row.querySelector("[data-boq-desc]");
      const codeEl = row.querySelector("[data-boq-code-badge]");
      const uomEl = row.querySelector("[data-boq-uom]");
      if (descEl) descEl.textContent = spec.description;
      if (codeEl) {
        codeEl.textContent = spec.code;
        codeEl.hidden = !spec.code;
      }
      if (uomEl) uomEl.textContent = `UOM: ${spec.uom}`;
      if (item.boqBpSuppliedRule) {
        const disabled = response.boqBpSupplied !== "Yes";
        row.classList.toggle("boq-item-bp-off", disabled);
        const qtyInput = row.querySelector('[data-boq-field="boqQtyGrid"]');
        if (qtyInput) {
          qtyInput.disabled = disabled;
          qtyInput.placeholder = disabled ? "Select BP Supplied first" : (item.boqFixQty ? `Fix: ${item.boqFixQty}` : "0");
          if (disabled) qtyInput.value = "";
        }
      }
    });
    renderAuditSummary(submission);
    renderSidebar();
  }

  function renderCheckpoint(section, item, submission) {
    const response = getItemResponse(submission, item.id);
    const fieldLabel = item.inputLabel || "Remarks";
    const statusOptions = submission.templateId === "tpl-rfai-snags-checklist"
      ? ["Pending", "Rectified"]
      : (item.statusOptions?.length ? item.statusOptions : STATUS_OPTIONS);
    const readingCount = Number(item.readingCount) || 0;
    return `
      <article class="checkpoint ${readingCount ? "checkpoint-reading" : ""}" data-section-id="${escapeAttr(section.id)}" data-item-id="${escapeAttr(
        item.id
      )}">
        <div class="checkpoint-main">
          ${item.commentOnly ? "" : `
            <div class="checkpoint-kicker">
              <span class="checkpoint-id">${escapeHtml(getCheckpointSerial(submission.templateSnapshot, item))}</span>
              ${readingCount || item.hideStatus ? "" : statusPill(response.status)}
            </div>
            <h4>${escapeHtml(item.item)}</h4>
          `}
          ${item.descriptionLabel ? `
            <label class="checkpoint-description-control">
              <span>${escapeHtml(item.descriptionLabel)}</span>
              <textarea data-response-field="description" placeholder="Write ${escapeAttr(item.descriptionLabel.toLowerCase())}">${escapeHtml(response.description || "")}</textarea>
            </label>
          ` : ""}
          ${item.criteria ? `<p class="checkpoint-criteria">${escapeHtml(item.criteria)}</p>` : ""}
        </div>
        ${readingCount ? renderReadingControls(item, response) : `
          <div class="checkpoint-control">
            ${item.commentOnly || item.hideStatus ? "" : `
              <label>Status</label>
              <select data-response-field="status">
                ${statusOptions.map(
                  (option) =>
                    `<option value="${escapeAttr(option)}" ${response.status === option ? "selected" : ""}>${escapeHtml(option)}</option>`
                ).join("")}
              </select>
            `}
            ${renderAnswerControl(item, response)}
            <label>${escapeHtml(fieldLabel)}</label>
            <textarea data-response-field="remarks" placeholder="${escapeAttr(fieldLabel)}">${escapeHtml(
              response.remarks || ""
            )}</textarea>
            ${item.photoRequired ? renderPhotoUploader("item", item.id, response.photos || [], item.photoLimit || PHOTO_LIMIT) : ""}
          </div>
        `}
      </article>
    `;
  }

  function renderAnswerControl(item, response) {
    if (!item.answerType) return "";
    const label = item.answerLabel || "Recorded value";
    if (item.answerType === "select") {
      return `
        <label>${escapeHtml(label)}</label>
        <select data-response-field="value">
          <option value="">Select...</option>
          ${(item.answerOptions || []).map((option) =>
            `<option value="${escapeAttr(option)}" ${response.value === option ? "selected" : ""}>${escapeHtml(option)}</option>`
          ).join("")}
        </select>
      `;
    }
    if (item.answerType === "textarea") {
      return `
        <label>${escapeHtml(label)}</label>
        <textarea data-response-field="value" placeholder="${escapeAttr(item.answerPlaceholder || label)}">${escapeHtml(response.value || "")}</textarea>
      `;
    }
    return `
      <label>${escapeHtml(label)}</label>
      <input type="${item.answerType === "number" ? "number" : item.answerType === "date" ? "date" : "text"}" ${item.answerType === "number" ? 'step="any" inputmode="decimal"' : ""}
        data-response-field="value" placeholder="${escapeAttr(item.answerPlaceholder || label)}" value="${escapeAttr(response.value || "")}" />
    `;
  }

  function renderReadingControls(item, response) {
    const readings = getReadingValues(response, item.readingCount);
    const average = calculateAveragePoint(readings);
    return `
      <div class="reading-inputs">
        <div class="reading-entry-grid">
          ${readings.map((value, index) => `
            <label>
              Reading ${index + 1}
              <input type="number" step="any" inputmode="decimal" data-reading-index="${index}" value="${escapeAttr(value)}" />
            </label>
          `).join("")}
        </div>
        <div class="reading-summary-row">
          <label class="reading-summary-control reading-average">
            ${escapeHtml(item.averageLabel || "Average Point")}
            <output data-reading-average>${escapeHtml(formatAveragePoint(average)) || "-"}</output>
          </label>
          <label class="reading-summary-control">
            ${escapeHtml(item.curveValueLabel || "Curve Value")}
            <input type="number" step="any" inputmode="decimal" data-response-field="curveValue" value="${escapeAttr(response.curveValue || "")}" />
          </label>
        </div>
      </div>
    `;
  }

  function renderPhotoDocumentation(template, submission) {
    if (!template.photoRequirements?.length) return "";
    const photoLimit = template.photoLimit || PHOTO_LIMIT;
    const hasPointSpecificLimits = template.photoRequirements.some(
      (requirement) => requirement.limit && requirement.limit !== photoLimit
    );
    return `
      <section class="section-block">
        <div class="section-title">
          <div>
            <h3>${template.boqMode ? "Design & Sign-off" : "Photographic Documentation"}</h3>
            ${template.boqMode ? "" : `<p>${hasPointSpecificLimits ? "Photo limits are shown on each point." : `Each photo point accepts up to ${photoLimit} photo${photoLimit === 1 ? "" : "s"}.`}</p>`}
          </div>
          ${template.boqMode ? "" : `<span class="tag">${template.photoRequirements.length} photo points</span>`}
        </div>
        <div class="photo-requirements ${template.boqMode || TEMPLATE_PHOTO_LIMITS[template.id] === 1 ? "photo-requirements-two-up" : ""}">
          ${template.photoRequirements.map((requirement) => {
            const evidence = getPhotoEvidence(submission, requirement.id);
            const relatedPtwActivity = requirement.id === RELATED_PTW_PHOTO_REQUIREMENT_ID
              ? RELATED_PTW_ACTIVITY_BY_TEMPLATE[template.id]
              : "";
            return `
              <div class="photo-requirement" data-photo-id="${escapeAttr(requirement.id)}">
                <h4>${escapeHtml(requirement.title)}</h4>
                ${requirement.requirement ? `<p class="checkpoint-criteria">${escapeHtml(requirement.requirement)}</p>` : ""}
                ${requirement.id === "boq-sign-build-partner" ? `
                  <div class="boq-sign-fields">
                    <label class="boq-field">
                      <span>Build Partner Representative Name</span>
                      <input type="text" data-boq-meta="boq_bp_rep_name" value="${escapeAttr(submission.meta?.boq_bp_rep_name || "")}" placeholder="Enter representative name" />
                    </label>
                    <label class="boq-field">
                      <span>Build Partner Representative Mobile Number</span>
                      <div class="phone-prefix-input">
                        <span class="phone-prefix-code" aria-hidden="true">+256</span>
                        <input type="tel" data-boq-meta="boq_bp_rep_mobile" data-mobile-prefix="+256" data-mobile-digits="9" inputmode="numeric" maxlength="9" pattern="[0-9]{9}" value="${escapeAttr(extractMobileLocalDigits(submission.meta?.boq_bp_rep_mobile || "", "+256", 9))}" placeholder="7XXXXXXXX" autocomplete="off" title="Enter exactly 9 digits after +256" />
                      </div>
                    </label>
                  </div>
                ` : ""}
                ${relatedPtwActivity ? renderRelatedPtwCapture(submission, evidence, relatedPtwActivity) : requirement.descriptionLabel ? `
                  <label class="photo-description-control">
                    <span>${escapeHtml(requirement.descriptionLabel)}</span>
                    <textarea data-photo-description="${escapeAttr(requirement.id)}" placeholder="Write ${escapeAttr(requirement.descriptionLabel.toLowerCase())}">${escapeHtml(evidence.description || "")}</textarea>
                  </label>
                ` : ""}
                ${relatedPtwActivity ? "" : renderPhotoUploader("requirement", requirement.id, evidence.photos || [], requirement.limit || photoLimit, Boolean(template.boqMode), requirement.id === "boq-sign-build-partner")}
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderRelatedPtwCapture(submission, evidence, activity) {
    const photos = evidence.photos || [];
    const statusMessage = submission.relatedPtwFetchMessage || "Enter this checklist's Indus ID to load matching PTWs.";
    return `
      <div class="related-ptw-capture">
        <div class="related-ptw-header">
          <p data-related-ptw-status role="status" aria-live="polite">${escapeHtml(statusMessage)}</p>
          <button class="icon-button" type="button" data-refresh-related-ptw title="Refresh latest ${escapeAttr(activity)} PTWs" aria-label="Refresh latest ${escapeAttr(activity)} PTWs" ${submission.relatedPtwFetchStatus === "loading" ? "disabled" : ""}>
            <i data-lucide="refresh-cw" aria-hidden="true"></i>
          </button>
        </div>
        <div class="related-ptw-slots">
          ${[0, 1].map((slot) => {
            const photo = photos[slot];
            const editing = submission.relatedPtwEditingSlot === slot;
            const editable = !photo || editing;
            const fieldId = `related-ptw-number-${slot}`;
            return `
              <article class="related-ptw-slot">
                <div class="photo-image-frame" data-photo-frame-slot="${slot}">
                  <img ${photo ? `data-photo-ref="${escapeAttr(getPhotoStorageKey(photo))}" src="${escapeAttr(getPhotoRenderSrc(photo))}"` : `src="${PHOTO_PLACEHOLDER}"`} alt="Front page preview for PTW capture ${slot + 1}" />
                </div>
                <label class="related-ptw-number-field" for="${fieldId}">
                  PTW Number ${slot + 1}
                  <input id="${fieldId}" type="text" data-related-ptw-number="${slot}" value="${escapeAttr(photo?.ptwNumber || "")}" placeholder="Enter PTW Number" ${editable ? "" : "readonly"} />
                </label>
                ${photo ? `<button class="ghost-button related-ptw-edit" type="button" data-edit-related-ptw-slot="${slot}">${editing ? "Cancel change" : "Change PTW"}</button>` : ""}
                ${photo ? `<p class="related-ptw-source">${photo.source === "manual" ? "Field capture" : "Drive front-page preview"}${photo.submittedAt ? ` · ${escapeHtml(formatDateTime(photo.submittedAt))}` : ""}</p>` : `<p class="related-ptw-source">No PTW loaded in this slot.</p>`}
                <label class="photo-drop related-ptw-replace">
                  <i data-lucide="${photo ? "refresh-cw" : "camera"}" aria-hidden="true"></i>
                  ${photo ? "Replace PTW page" : "Capture / upload PTW page"}
                  <input type="file" data-related-ptw-slot="${slot}" hidden accept="image/*" capture="environment" ${slot > photos.length ? "disabled" : ""} />
                </label>
              </article>
            `;
          }).join("")}
        </div>
        <p class="photo-note">The two records are selected by Indus ID and PTW type. Each slot must have a different PTW Number.</p>
      </div>
    `;
  }

  function renderPhotoUploader(scope, id, photos, limit = PHOTO_LIMIT, plainUpload = false, isSignature = false) {
    const remaining = Math.max(0, limit - photos.length);
    return `
      <div class="photo-uploader" data-photo-scope="${escapeAttr(scope)}" data-photo-key="${escapeAttr(id)}">
        ${plainUpload ? "" : `<label class="photo-label">Photos (${photos.length}/${limit})</label>`}
        <label class="photo-drop">
          <i data-lucide="${plainUpload ? "upload" : "camera"}"></i>
          ${plainUpload
            ? (remaining ? "Upload image" : "Uploaded")
            : (remaining ? `Capture up to ${remaining} geo-tagged photo${remaining === 1 ? "" : "s"}` : "Photo limit reached")}
          <input type="file" data-photo-input hidden accept="image/*" ${plainUpload ? "" : 'capture="environment"'} ${limit > 1 ? "multiple" : ""} ${
            remaining ? "" : "disabled"
          } />
        </label>
        ${plainUpload ? "" : '<p class="photo-note">GPS permission is required. Date, time, and latitude/longitude are stamped onto and saved with each photo.</p>'}
        <div class="photo-grid">
          ${photos
            .map(
              (photo, index) => `
                <div class="photo-tile">
                  <div class="photo-image-frame">
                    <img class="${isSignature ? "boq-sign-img" : ""}" data-photo-ref="${escapeAttr(getPhotoStorageKey(photo))}" src="${escapeAttr(getPhotoRenderSrc(photo))}" alt="Captured evidence photo" />
                  </div>
                  <div class="photo-toolbar">
                    <button type="button" data-remove-photo="${index}" title="Remove photo" aria-label="Remove photo">&times;</button>
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function bindChecklistEvents(submission) {
    els.checklistSections.querySelectorAll("[data-boq-meta]").forEach((input) => {
      input.addEventListener("input", () => {
        markSubmissionDraft(submission);
        if (input.dataset.mobilePrefix) {
          const maxDigits = Number(input.dataset.mobileDigits) || 9;
          input.value = extractMobileLocalDigits(input.value, input.dataset.mobilePrefix, maxDigits);
          submission.meta[input.dataset.boqMeta] = formatPrefixedMobile(input.value, input.dataset.mobilePrefix, maxDigits);
        } else {
          submission.meta[input.dataset.boqMeta] = input.value;
        }
        persistActiveSubmission(false);
      });
    });

    els.checklistSections.querySelectorAll("[data-boq-field]").forEach((input) => {
      input.addEventListener(input.tagName === "SELECT" ? "change" : "input", () => {
        const row = input.closest("[data-item-id]");
        const response = getItemResponse(submission, row.dataset.itemId);
        markSubmissionDraft(submission);
        response[input.dataset.boqField] = input.value;
        if (input.dataset.boqField === "boqBpSupplied" && input.value !== "Yes") {
          response.boqQtyGrid = "";
        }
        persistActiveSubmission(false);
        updateBoqLiveUi(submission);
      });
    });

    const addSection = els.checklistSections.querySelector("[data-boq-additional-section]");
    if (addSection) {
      const catSelect = addSection.querySelector("[data-boq-add-category]");
      const itemSelect = addSection.querySelector("[data-boq-add-item]");
      const addBtn = addSection.querySelector("[data-boq-add-btn]");
      const listEl = addSection.querySelector("[data-boq-additional-list]");
      const countEl = addSection.querySelector("[data-boq-add-count]");

      const bindAdditionalRowEvents = () => {
        listEl?.querySelectorAll("[data-boq-add-field]").forEach((fieldInput) => {
          fieldInput.addEventListener("input", () => {
            const row = fieldInput.closest("[data-boq-add-uid]");
            const entry = getBoqAdditionalItems(submission).find((it) => it.uid === row?.dataset.boqAddUid);
            if (!entry) return;
            markSubmissionDraft(submission);
            entry[fieldInput.dataset.boqAddField] = fieldInput.value;
            persistActiveSubmission(false);
            renderAuditSummary(submission);
            renderSidebar();
          });
        });
        listEl?.querySelectorAll("[data-boq-add-remove]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const uidToRemove = btn.dataset.boqAddRemove;
            submission.boqAdditionalItems = getBoqAdditionalItems(submission).filter((it) => it.uid !== uidToRemove);
            markSubmissionDraft(submission);
            persistActiveSubmission(false);
            refreshAdditionalList();
          });
        });
      };

      const refreshAdditionalList = () => {
        const added = getBoqAdditionalItems(submission);
        if (countEl) countEl.textContent = `${added.length} added`;
        if (listEl) {
          listEl.innerHTML = added.length
            ? added.map((entry, idx) => renderFatAdditionalItemRow(entry, idx)).join("")
            : `<p class="boq-empty-note">No additional line items added yet.</p>`;
          bindAdditionalRowEvents();
        }
        renderAuditSummary(submission);
        renderSidebar();
      };

      catSelect?.addEventListener("change", () => {
        if (itemSelect) itemSelect.innerHTML = buildAdditionalItemOptionsHtml(catSelect.value);
      });

      addBtn?.addEventListener("click", () => {
        const cat = catSelect?.value || "existing";
        const selectedKey = itemSelect?.value || "";
        if (!selectedKey) {
          toast("Select a line item first, then click Add Item.");
          itemSelect?.focus();
          return;
        }
        const catalogList = window.BOQ_ADDITIONAL_CATALOG?.[cat] || [];
        const found = catalogList.find((it) => it.key === selectedKey);
        if (!found) return;
        const added = getBoqAdditionalItems(submission);
        added.push({
          uid: uid("boqadd"),
          category: found.category,
          code: found.code || "",
          description: found.description,
          uom: found.uom || "Each",
          unitPrice: Number(found.unitPrice) || 0,
          hasPrice: found.hasPrice !== false,
          validateBy: found.validateBy || "DE",
          qty: "",
          remarks: ""
        });
        markSubmissionDraft(submission);
        persistActiveSubmission(false);
        if (itemSelect) itemSelect.value = "";
        refreshAdditionalList();
      });

      bindAdditionalRowEvents();
    }

    els.checklistSections.querySelectorAll("[data-response-field]").forEach((input) => {
      input.addEventListener(input.tagName === "SELECT" ? "change" : "input", () => {
        const checkpoint = input.closest("[data-item-id]");
        const response = getItemResponse(submission, checkpoint.dataset.itemId);
        markSubmissionDraft(submission);
        response[input.dataset.responseField] = input.value;
        persistActiveSubmission(false);
        if (input.dataset.responseField === "status") renderAuditSummary(submission);
        renderSidebar();
      });
    });

    els.checklistSections.querySelectorAll("[data-reading-index]").forEach((input) => {
      input.addEventListener("input", () => {
        const checkpoint = input.closest("[data-item-id]");
        const response = getItemResponse(submission, checkpoint.dataset.itemId);
        markSubmissionDraft(submission);
        const item = submission.templateSnapshot.sections
          .flatMap((section) => section.items)
          .find((candidate) => candidate.id === checkpoint.dataset.itemId);
        response.readings = getReadingValues(response, item.readingCount);
        response.readings[Number(input.dataset.readingIndex)] = input.value;
        const average = calculateAveragePoint(response.readings);
        const output = checkpoint.querySelector("[data-reading-average]");
        if (output) output.textContent = formatAveragePoint(average) || "-";
        persistActiveSubmission(false);
        renderAuditSummary(submission);
        renderSidebar();
      });
    });

    els.checklistSections.querySelectorAll("[data-photo-input]").forEach((input) => {
      input.addEventListener("change", async () => {
        const uploader = input.closest("[data-photo-scope]");
        await addPhotos(submission, uploader.dataset.photoScope, uploader.dataset.photoKey, input.files);
        markSubmissionDraft(submission);
        persistActiveSubmission(false);
        renderFill();
      });
    });

    els.checklistSections.querySelectorAll("[data-remove-photo]").forEach((button) => {
      button.addEventListener("click", () => {
        const uploader = button.closest("[data-photo-scope]");
        const photos = getPhotos(submission, uploader.dataset.photoScope, uploader.dataset.photoKey);
        markSubmissionDraft(submission);
        photos.splice(Number(button.dataset.removePhoto), 1);
        persistActiveSubmission(false);
        renderFill();
      });
    });

    els.checklistSections.querySelectorAll("[data-photo-description]").forEach((input) => {
      input.addEventListener("input", () => {
        const evidence = getPhotoEvidence(submission, input.dataset.photoDescription);
        markSubmissionDraft(submission);
        evidence.description = input.value;
        persistActiveSubmission(false);
      });
    });

    els.checklistSections.querySelectorAll("[data-refresh-related-ptw]").forEach((button) => {
      button.addEventListener("click", () => fetchRelatedPtwDocuments(submission, true));
    });

    els.checklistSections.querySelectorAll("[data-edit-related-ptw-slot]").forEach((button) => {
      button.addEventListener("click", () => {
        const slot = Number(button.dataset.editRelatedPtwSlot);
        submission.relatedPtwEditingSlot = submission.relatedPtwEditingSlot === slot ? null : slot;
        renderFill();
        els.checklistSections.querySelector(`[data-related-ptw-number="${slot}"]`)?.focus();
      });
    });

    els.checklistSections.querySelectorAll("[data-related-ptw-slot]").forEach((input) => {
      input.addEventListener("change", () => replaceRelatedPtwPhoto(submission, input));
    });

  }

  function normalizePtwDisplayNumber(value) {
    return String(value || "").trim().replace(/\s+/g, " ").toUpperCase();
  }

  async function replaceRelatedPtwPhoto(submission, input) {
    const slot = Number(input.dataset.relatedPtwSlot);
    const evidence = getPhotoEvidence(submission, RELATED_PTW_PHOTO_REQUIREMENT_ID);
    const photos = evidence.photos || (evidence.photos = []);
    const numberInput = els.checklistSections.querySelector(`[data-related-ptw-number="${slot}"]`);
    const ptwNumber = normalizePtwDisplayNumber(numberInput?.value);
    const file = input.files?.[0];
    const indusId = getSubmissionIndusId(submission).trim().toUpperCase();
    if (!/^(UG|ZM|NG)-\d{7}$/.test(indusId)) {
      input.value = "";
      alert("Enter a valid Indus ID before adding a PTW page.");
      return;
    }
    if (!ptwNumber) {
      input.value = "";
      alert("Enter the PTW Number before adding its front page.");
      numberInput?.focus();
      return;
    }
    if (photos.some((photo, index) => index !== slot && normalizePtwDisplayNumber(photo?.ptwNumber) === ptwNumber)) {
      input.value = "";
      alert("Each PTW capture must have a different PTW Number.");
      numberInput?.focus();
      return;
    }
    if (slot > photos.length) {
      input.value = "";
      alert("Add the first PTW capture before adding the second.");
      return;
    }
    input.value = "";
    if (!file) return;

    try {
      const location = await getGeoTag();
      const photo = await fileToPhoto(file, location);
      photo.ptwNumber = ptwNumber;
      photo.source = "manual";
      photo.sourceFileName = file.name;
      photo.submittedAt = new Date().toISOString();
      if (slot === photos.length) photos.push(photo);
      else photos[slot] = photo;
      submission.relatedPtwFetchedIndusId = getSubmissionIndusId(submission).toUpperCase();
      submission.relatedPtwManualOverride = true;
      submission.relatedPtwEditingSlot = null;
      markSubmissionDraft(submission);
      persistActiveSubmission(false);
      renderFill();
    } catch (error) {
      alert(error.message || "Could not store this PTW front page.");
    }
  }

  async function fetchRelatedPtwDocuments(submission, force = false) {
    const activity = RELATED_PTW_ACTIVITY_BY_TEMPLATE[submission?.templateId];
    if (!activity) return;
    const indusId = getSubmissionIndusId(submission).trim().toUpperCase();
    const statusElement = els.checklistSections?.querySelector("[data-related-ptw-status]");
    if (!/^(UG|ZM|NG)-\d{7}$/.test(indusId)) {
      submission.relatedPtwFetchMessage = "Enter a valid Indus ID to load PTWs from its Drive folder.";
      if (statusElement) statusElement.textContent = submission.relatedPtwFetchMessage;
      return;
    }

    if (submission.relatedPtwFetchedIndusId && submission.relatedPtwFetchedIndusId !== indusId) {
      getPhotoEvidence(submission, RELATED_PTW_PHOTO_REQUIREMENT_ID).photos = [];
      delete submission.relatedPtwManualOverride;
      delete submission.relatedPtwEditingSlot;
      submission.relatedPtwFetchedIndusId = "";
      markSubmissionDraft(submission);
      persistActiveSubmission(false);
    }

    const requestKey = `${submission.id}|${indusId}|${activity}`;
    if (submission.relatedPtwManualOverride && !force) {
      submission.relatedPtwFetchMessage = "Manual PTW capture is active. Refresh to replace it with the latest Drive records.";
      if (statusElement) statusElement.textContent = submission.relatedPtwFetchMessage;
      return;
    }
    if (relatedPtwFetchStates.get(requestKey) === "loading") return;
    if (!force && relatedPtwFetchStates.has(requestKey)) return;
    const mySeq = ++relatedPtwRequestSeq;
    relatedPtwFetchStates.set(requestKey, "loading");
    submission.relatedPtwFetchStatus = "loading";
    submission.relatedPtwFetchMessage = `Connecting to Google Drive for ${indusId}...`;
    if (statusElement) statusElement.textContent = submission.relatedPtwFetchMessage;
    const refreshButton = els.checklistSections?.querySelector("[data-refresh-related-ptw]");
    if (refreshButton) refreshButton.disabled = true;

    let shouldRenderFull = true;
    try {
      const result = await fetchLatestPtwReportsWithRetry(indusId, activity, (phaseMessage) => {
        if (mySeq !== relatedPtwRequestSeq) return;
        submission.relatedPtwFetchMessage = phaseMessage;
        const liveStatus = els.checklistSections?.querySelector("[data-related-ptw-status]");
        if (liveStatus) liveStatus.textContent = phaseMessage;
      });
      if (mySeq !== relatedPtwRequestSeq) return;
      if (getSubmissionIndusId(submission).trim().toUpperCase() !== indusId) return;
      if (submission.relatedPtwManualOverride) {
        submission.relatedPtwFetchStatus = "manual";
        submission.relatedPtwFetchMessage = "Manual PTW capture is active. Refresh to replace it with the latest Drive records.";
        saveState();
        return;
      }
      const uniqueReports = [];
      const seenNumbers = new Set();
      (result?.reports || []).forEach((report) => {
        const number = normalizePtwDisplayNumber(report.ptwNumber);
        if (!number || seenNumbers.has(number) || !report.previewBase64) return;
        seenNumbers.add(number);
        uniqueReports.push({ ...report, ptwNumber: number });
      });
      const evidence = getPhotoEvidence(submission, RELATED_PTW_PHOTO_REQUIREMENT_ID);
      const current = evidence.photos || [];
      const currentSignature = current.map((photo) => `${photo.ptwNumber}|${photo.source}|${photo.sourceFileName}|${photo.submittedAt}`).join("\n");
      const newSignature = uniqueReports.map((report) => `${report.ptwNumber}|${report.fileName}|${report.submittedAt}`).join("\n");
      let changed = false;
      if (uniqueReports.length && currentSignature !== newSignature) {
        evidence.photos = await Promise.all(uniqueReports.map(async (report) => {
          const dataUrl = `data:${report.previewMimeType || "image/jpeg"};base64,${report.previewBase64}`;
          const photo = await storePhotoRecord(dataUrl, null, report.submittedAt || new Date().toISOString());
          photo.ptwNumber = report.ptwNumber;
          photo.source = "drive";
          photo.sourceFileName = report.fileName || "PTW.pdf";
          photo.submittedAt = report.submittedAt || "";
          return photo;
        }));
        changed = true;
      }
      submission.relatedPtwFetchedIndusId = indusId;
      if (uniqueReports.length) submission.relatedPtwManualOverride = false;
      const skipReasonCounts = Array.isArray(result?.skipReasons)
        ? result.skipReasons.reduce((acc, item) => {
            const key = String(item?.reason || "unknown");
            acc[key] = (acc[key] || 0) + 1;
            return acc;
          }, {})
        : {};
      const skippedSummary = (() => {
        if (result?.timedOut) return " Drive responded slowly, so older PTWs were skipped.";
        if (!result?.skippedCount) return "";
        if (skipReasonCounts["no-thumbnail"] && !skipReasonCounts["wrong-folder"] && !skipReasonCounts["no-file-id"]) {
          return ` Found ${result.skippedCount} PDF${result.skippedCount === 1 ? "" : "s"}, but Google Drive has not generated front-page preview${result.skippedCount === 1 ? "" : "s"} yet.`;
        }
        return ` ${result.skippedCount} PDF preview${result.skippedCount === 1 ? " was" : "s were"} unavailable in Drive.`;
      })();
      const skippedNote = skippedSummary;
      submission.relatedPtwFetchStatus = uniqueReports.length ? "loaded" : "empty";
      submission.relatedPtwFetchMessage = uniqueReports.length
        ? `Loaded ${uniqueReports.length} unique ${activity} PTW${uniqueReports.length === 1 ? "" : "s"} from this Indus ID folder.${skippedNote}`
        : current.length
          ? `No saved ${activity} PTWs were found on refresh. Existing captures were kept; enter a different PTW Number and replace a page if required.${skippedNote}`
          : `No saved ${activity} PTWs were found in this Indus ID folder.${skippedNote} Enter a PTW Number and capture or upload the front page below.`;
      if (changed) {
        markSubmissionDraft(submission);
        persistActiveSubmission(false);
      } else {
        saveState();
        if (els.auditMeta?.contains(document.activeElement)) shouldRenderFull = false;
      }
    } catch (error) {
      if (mySeq !== relatedPtwRequestSeq) return;
      const cleanError = String(error?.message || "Drive lookup failed").replace(/\.+\s*$/, "");
      submission.relatedPtwFetchStatus = "error";
      submission.relatedPtwFetchMessage = `Could not load PTWs: ${cleanError}. You can enter the PTW Number and capture or upload the front page below.`;
      saveState();
      if (els.auditMeta?.contains(document.activeElement)) shouldRenderFull = false;
    } finally {
      if (mySeq === relatedPtwRequestSeq) {
        relatedPtwFetchStates.set(requestKey, "done");
        if (submission.id === state.activeSubmissionId) {
          if (shouldRenderFull) {
            renderFill();
          } else {
            const liveStatus = els.checklistSections?.querySelector("[data-related-ptw-status]");
            if (liveStatus) liveStatus.textContent = submission.relatedPtwFetchMessage;
            const liveRefresh = els.checklistSections?.querySelector("[data-refresh-related-ptw]");
            if (liveRefresh) liveRefresh.disabled = false;
          }
        }
      }
    }
  }

  function renderTemplates() {
    els.templateList.innerHTML = CHECKLIST_GROUPS.map((group) => {
      const templates = getTemplatesForGroup(group);
      const heading = [group.function, group.team, group.workstream].filter(Boolean).join(" / ");
      const contents = templates.length
        ? templates.map((template) => {
            const stats = getTemplateStats(template);
            return `
              <article class="template-item">
                <div>
                  <h3>${escapeHtml(template.name)}</h3>
                  <p class="muted">${escapeHtml(template.source || "Manual template")}</p>
                  <div class="tag-row">
                    <span class="tag">${stats.sections} sections</span>
                    <span class="tag">${stats.items} checkpoints</span>
                    <span class="tag">${stats.photos} photo points</span>
                    ${template.revision ? `<span class="tag">${escapeHtml(template.revision)}</span>` : ""}
                  </div>
                </div>
                <div class="row-actions">
                  <button class="ghost-button" type="button" data-template-action="edit" data-template-id="${escapeAttr(
                    template.id
                  )}">
                    <i data-lucide="pencil"></i>
                    Edit
                  </button>
                  <button class="secondary-button" type="button" data-template-action="copy" data-template-id="${escapeAttr(
                    template.id
                  )}">
                    <i data-lucide="copy"></i>
                    Copy
                  </button>
                  <button class="ghost-button" type="button" data-template-action="download" data-template-id="${escapeAttr(
                    template.id
                  )}">
                    <i data-lucide="download"></i>
                    JSON
                  </button>
                  ${
                    template.id === defaultTemplate.id
                      ? ""
                      : `<button class="danger-button" type="button" data-template-action="delete" data-template-id="${escapeAttr(
                          template.id
                        )}"><i data-lucide="trash-2"></i>Delete</button>`
                  }
                </div>
              </article>
            `;
          })
        .join("")
        : `<p class="empty-state template-group-empty">${group.function === "O&M" ? "No O&amp;M checklists are assigned yet." : "No checklists assigned yet."}</p>`;
      return `<section class="template-group"><h3>${escapeHtml(heading)}</h3><div class="template-group-items">${contents}</div></section>`;
    }).join("");

    els.templateList.querySelectorAll("[data-template-action]").forEach((button) => {
      button.addEventListener("click", () => handleTemplateAction(button.dataset.templateAction, button.dataset.templateId));
    });

    refreshIcons();
  }

  function handleTemplateAction(action, templateId) {
    const template = state.templates.find((item) => item.id === templateId);
    if (!template) return;

    if (action === "edit") openTemplateEditor(templateId);
    if (action === "copy") {
      const copy = normalizeTemplate({
        ...deepClone(template),
        id: uid("tpl"),
        name: `${template.name} Copy`,
        source: "Duplicated in app"
      });
      state.templates.push(copy);
      saveState();
      renderTemplates();
    }
    if (action === "download") downloadJson(template, `${slugify(template.name)}.json`);
    if (action === "delete") {
      const used = state.submissions.some((submission) => submission.templateId === templateId);
      const message = used
        ? "This template has saved audits. Delete the template anyway? Existing saved audits keep their snapshot."
        : "Delete this template?";
      if (!confirm(message)) return;
      state.templates = state.templates.filter((item) => item.id !== templateId);
      saveState();
      renderTemplates();
    }
  }

  function openTemplateEditor(templateId) {
    const template = state.templates.find((item) => item.id === templateId);
    if (!template) return;
    editingTemplateId = templateId;
    els.templateJson.value = JSON.stringify(template, null, 2);
    els.templateEditor.classList.remove("hidden");
    els.templateJson.focus();
  }

  function renderReports() {
    const query = (els.reportSearch.value || "").trim().toLowerCase();
    const reports = [...state.submissions]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .filter((submission) => {
        const haystack = [
          submission.title,
          submission.templateSnapshot?.name,
          ...Object.values(submission.meta || {})
        ]
          .join(" ")
          .toLowerCase();
        return !query || haystack.includes(query);
      });

    if (!reports.length) {
      els.reportsList.innerHTML = `<div class="empty-state">No saved reports found.</div>`;
      return;
    }

    els.reportsList.innerHTML = reports
      .map((submission) => {
        const stats = getStats(submission);
        const canDownloadPdf = submission.submissionStatus === "Submitted";
        const pdfReady = canDownloadPdf && submission.pdfCacheUpdatedAt === submission.updatedAt;
        const pdfPreparing = canDownloadPdf && submission.pdfCacheStatus === "Preparing";
        const pdfButtonClass = canDownloadPdf ? "primary-button report-pdf-button" : "ghost-button report-pdf-button";
        const pdfButtonLabel = !canDownloadPdf ? "Submit first" : pdfPreparing ? "Preparing..." : pdfReady ? "Download PDF" : "Create PDF";
        return `
          <article class="report-item">
            <div>
              <h3>${escapeHtml(getReportDisplayTitle(submission))}</h3>
              <p class="muted">${escapeHtml(submission.templateSnapshot?.name || "Template")} · Updated ${formatDateTime(
                submission.updatedAt
              )}</p>
              <div class="tag-row">
                ${submission.submissionStatus === "Submitted" ? '<span class="tag">Submitted</span>' : '<span class="tag">Draft</span>'}
                ${submission.emailPending ? '<span class="tag">Email queued</span>' : ""}
                ${submission.emailHeld ? '<span class="tag">Email held</span>' : ""}
                ${pdfReady ? '<span class="tag pdf-ready-tag">PDF ready</span>' : pdfPreparing ? '<span class="tag">Preparing PDF</span>' : ""}
                ${submission.templateSnapshot?.photoComplianceDenominator
                  ? `<span class="tag">${stats.daysDocumented}/${stats.total} days</span><span class="tag">${stats.compliancePercent.toFixed(1)}% compliance</span>`
                  : submission.templateId === REBOUND_HAMMER_TEMPLATE_ID
                    ? `<span class="tag">${stats.ok}/${stats.total} areas complete</span><span class="tag">${stats.pending} Awaiting Readings</span>`
                    : PTW_TEMPLATE_CONFIG[submission.templateId]
                      ? `<span class="tag">${stats.yes} Yes</span><span class="tag">${stats.no} No</span><span class="tag">${stats.pending} Pending</span>`
                    : `<span class="tag">${stats.ok}/${stats.total} OK</span><span class="tag">${stats.notOk} Not OK</span><span class="tag">${stats.pending} Pending</span>`}
                <span class="tag">${stats.photos} Photos</span>
              </div>
            </div>
            <div class="row-actions">
              <button class="secondary-button" type="button" data-report-action="edit" data-report-id="${escapeAttr(
                submission.id
              )}"><i data-lucide="pencil"></i>Edit</button>
              <button class="${pdfButtonClass}" type="button" data-report-action="pdf" data-report-id="${escapeAttr(
                submission.id
              )}" ${!canDownloadPdf || pdfPreparing ? 'disabled title="Submit this report before downloading its PDF"' : 'title="Download this report PDF"'}><i data-lucide="file-down"></i>${pdfButtonLabel}</button>
              <button class="ghost-button" type="button" data-report-action="copy" data-report-id="${escapeAttr(
                submission.id
              )}"><i data-lucide="copy"></i>Copy</button>
              <button class="danger-button" type="button" data-report-action="delete" data-report-id="${escapeAttr(
                submission.id
              )}"><i data-lucide="trash-2"></i>Delete</button>
            </div>
          </article>
        `;
      })
      .join("");

    els.reportsList.querySelectorAll("[data-report-action]").forEach((button) => {
      button.addEventListener("click", () => handleReportAction(button.dataset.reportAction, button.dataset.reportId));
    });
    refreshIcons();
  }

  async function handleReportAction(action, reportId) {
    const submission = state.submissions.find((item) => item.id === reportId);
    if (!submission) return;

    if (action === "edit") {
      state.activeSubmissionId = reportId;
      saveState();
      activeTab = "fill";
      render();
    }
    if (action === "pdf") {
      if (submission.submissionStatus !== "Submitted") return;
      if (!validatePtwRequiredFields(submission, false)) {
        state.activeSubmissionId = reportId;
        saveState();
        activeTab = "fill";
        render();
        return;
      }
      try {
        const blob = await getCachedSubmissionPdf(submission) || await prepareSubmissionPdf(submission);
        downloadBlob(blob, `${getReportFilenameBase(submission)}.pdf`);
      } catch (error) {
        toast(error.message || "Could not generate the PDF.");
      }
    }
    if (action === "copy") {
      const copy = deepClone(submission);
      copy.id = uid("audit");
      copy.title = `${submission.title || "Audit"} Copy`;
      copy.createdAt = new Date().toISOString();
      copy.updatedAt = copy.createdAt;
      copy.submissionStatus = "Draft";
      delete copy.pendingSubmitId;
      delete copy.emailPending;
      if (PTW_TEMPLATE_CONFIG[copy.templateId]) {
        copy.meta ||= {};
        copy.meta.ptw_serial = "";
        copy.meta.ptw_number = "";
        syncGeneratedPtwNumber(copy);
      }
      state.submissions.push(copy);
      state.activeSubmissionId = copy.id;
      saveState();
      activeTab = "fill";
      render();
    }
    if (action === "delete") {
      if (!confirm("Delete this saved report?")) return;
      deleteStoredReportPdf(reportId).catch(() => {});
      state.submissions = state.submissions.filter((item) => item.id !== reportId);
      if (state.activeSubmissionId === reportId) state.activeSubmissionId = state.submissions[0]?.id || null;
      saveState();
      renderReports();
      renderSidebar();
    }
  }

  function createSubmission(templateId) {
    const template = state.templates.find((item) => item.id === templateId) || state.templates[0] || defaultTemplate;
    const now = new Date().toISOString();
    const submission = {
      id: uid("audit"),
      templateId: template.id,
      templateSnapshot: deepClone(template),
      title: `New ${template.name}`,
      createdAt: now,
      updatedAt: now,
      meta: {},
      itemResponses: {},
      photoEvidence: {}
    };
    ensureSubmissionShape(submission);
    state.submissions.push(submission);
    state.activeSubmissionId = submission.id;
    saveState();
    return submission;
  }

  function ensureSubmissionShape(submission) {
    const currentTemplate = state.templates.find((item) => item.id === submission.templateId);
    const currentPtwTemplate = PTW_TEMPLATE_CONFIG[submission.templateId] ? currentTemplate : null;
    const savedTemplate = submission.templateSnapshot;
    const migratePtwTemplate = Boolean(
      currentPtwTemplate && (Number(savedTemplate?.schemaVersion) || 0) < (Number(currentPtwTemplate.schemaVersion) || 0)
    );
    const migrateHotoTemplate = Boolean(
      submission.templateId === AIRTEL_HOTO_TEMPLATE_ID && currentTemplate &&
      (Number(savedTemplate?.schemaVersion) || 0) < (Number(currentTemplate.schemaVersion) || 0)
    );
    const migrateDieselGeneratorTemplate = Boolean(
      submission.templateId === DIESEL_GENERATOR_TEMPLATE_ID && currentTemplate &&
      (Number(savedTemplate?.schemaVersion) || 0) < (Number(currentTemplate.schemaVersion) || 0)
    );
    const template = migratePtwTemplate || migrateDieselGeneratorTemplate
      ? (migratePtwTemplate ? currentPtwTemplate : currentTemplate)
      : savedTemplate || state.templates.find((item) => item.id === submission.templateId) || defaultTemplate;
    submission.templateSnapshot = normalizeTemplate(template);
    if (migrateDieselGeneratorTemplate) {
      if (submission.title === `New ${savedTemplate?.name}`) submission.title = `New ${currentTemplate.name}`;
      else if (submission.title === savedTemplate?.name) submission.title = currentTemplate.name;
    }
    if (migrateHotoTemplate) {
      const identitySection = submission.templateSnapshot.sections.find((section) => section.id === "hoto-site-identity");
      if (identitySection) identitySection.items = identitySection.items.filter((item) => !["2", "3", "3a"].includes(item.id));
      submission.templateSnapshot.schemaVersion = currentTemplate.schemaVersion;
    }
    assignHotoDisplayNumbers(submission.templateSnapshot);
    submission.meta ||= {};
    migrateStandardMeta(submission.meta);
    const indusIdField = submission.templateSnapshot.siteFields.find(isIndusIdField);
    if (indusIdField && !submission.meta[indusIdField.id] && submission.meta.indus_id) {
      submission.meta[indusIdField.id] = submission.meta.indus_id;
    }
    if (migratePtwTemplate) {
      submission.ptwTemplateMigrated = true;
      copyMetaIfEmpty(submission.meta, "site_name", ["site_name_id"]);
      copyMetaIfEmpty(submission.meta, "esh_representative_name", ["manager_name"]);
      const priorSerial = String(submission.meta.ptw_number || "").match(/\/(\d+)$/)?.[1];
      if (!submission.meta.ptw_serial && priorSerial) submission.meta.ptw_serial = priorSerial;
    }
    submission.itemResponses ||= {};
    submission.photoEvidence ||= {};
    if (migrateRelatedPtwPhotoEvidence(submission)) saveState();

    if (submission.templateSnapshot.boqMode) {
      submission.templateSnapshot.siteFields.forEach((field) => {
        if (field.id === "qe_mobile" || field.id === "de_mobile") {
          field.mobilePrefix = "+256";
          field.mobileDigits = 9;
        }
      });
    }
    submission.templateSnapshot.siteFields.forEach((field) => {
      if (field.type === "date" && !submission.meta[field.id]) {
        submission.meta[field.id] = submission.ptwTemplateMigrated
          ? ""
          : new Date().toISOString().slice(0, 10);
      } else if (field.type === "personnel") {
        submission.meta[field.id] = normalizePersonnelRows(submission.meta[field.id]);
      } else if (field.mobilePrefix && submission.meta[field.id]) {
        submission.meta[field.id] = formatPrefixedMobile(submission.meta[field.id], field.mobilePrefix, Number(field.mobileDigits) || 9);
      } else if (submission.meta[field.id] == null) {
        submission.meta[field.id] = "";
      }
    });
    if (submission.templateSnapshot.boqMode && submission.meta.boq_bp_rep_mobile) {
      submission.meta.boq_bp_rep_mobile = formatPrefixedMobile(submission.meta.boq_bp_rep_mobile, "+256", 9);
    }
    syncGeneratedPtwNumber(submission);

    submission.templateSnapshot.sections.forEach((section) => {
      section.items.forEach((item) => {
        if (!submission.itemResponses[item.id]) {
          submission.itemResponses[item.id] = {
            status: "Pending",
            remarks: "",
            photos: [],
            value: ""
          };
        }
        if (submission.templateId === "tpl-rfai-snags-checklist") {
          item.statusOptions = ["Pending", "Rectified"];
          const st = submission.itemResponses[item.id].status;
          if (st === "OK" || st === "Pass") submission.itemResponses[item.id].status = "Rectified";
          else if (st !== "Rectified") submission.itemResponses[item.id].status = "Pending";
        }
        submission.itemResponses[item.id].value ??= "";
        if (item.readingCount) {
          const response = submission.itemResponses[item.id];
          response.readings = Array.from({ length: item.readingCount }, (_, index) => response.readings?.[index] ?? "");
        }
      });
    });

    if (migrateDieselGeneratorTemplate) {
      Object.entries(DIESEL_GENERATOR_CHECKPOINT_FIELDS).forEach(([fieldId, checkpointId]) => {
        const legacyValue = String(submission.meta[fieldId] ?? "").trim();
        const response = submission.itemResponses[checkpointId];
        if (legacyValue && response && !String(response.value ?? "").trim()) response.value = legacyValue;
      });
    }

    submission.templateSnapshot.photoRequirements.forEach((requirement) => {
      if (!submission.photoEvidence[requirement.id]) {
        submission.photoEvidence[requirement.id] = { photos: [] };
      }
    });
    if (submission.templateId === "tpl-rfai-document-checklist") updateSubmissionTitle(submission);
    if (migrateHotoTemplate || migrateDieselGeneratorTemplate) saveState();
  }

  function getActiveSubmission() {
    return state.submissions.find((submission) => submission.id === state.activeSubmissionId) || null;
  }

  function migrateStandardMeta(meta) {
    copyMetaIfEmpty(meta, "indus_id", ["indus_id", "indus-id", "indus_site_id", "indus-site-id"]);
    copyMetaIfEmpty(meta, "site_id", ["site_id_name", "site_id", "opco_site_id"]);
    copyMetaIfEmpty(meta, "site_name", ["site_name", "site_name_address"]);
    copyMetaIfEmpty(meta, "country", ["country_circle", "country_circle_name", "country"]);
    copyMetaIfEmpty(meta, "tower_height", ["tower_height", "country-tower-height", "country_tower_height"]);
    copyMetaIfEmpty(meta, "quality_agency", ["quality_audit_agency", "quality_agency"]);
    copyMetaIfEmpty(meta, "audit_date", ["date_of_audit", "date_of_inspection", "audit_date"]);
    copyMetaIfEmpty(meta, "audit_start_time", ["audit_start_time"]);
    copyMetaIfEmpty(meta, "audit_end_time", ["audit_end_time"]);
  }

  function copyMetaIfEmpty(meta, target, sources) {
    if (meta[target]) return;
    const source = sources.find((key) => meta[key]);
    if (source) meta[target] = meta[source];
  }

  function getItemResponse(submission, itemId) {
    submission.itemResponses[itemId] ||= { status: "Pending", remarks: "", photos: [], value: "" };
    submission.itemResponses[itemId].value ??= "";
    return submission.itemResponses[itemId];
  }

  function getCheckpointSerial(template, item) {
    return template.hoto ? item.displayNumber || item.id : item.id;
  }

  function getPhotoEvidence(submission, requirementId) {
    submission.photoEvidence[requirementId] ||= { photos: [] };
    return submission.photoEvidence[requirementId];
  }

  function getPhotos(submission, scope, key) {
    if (scope === "item") return getItemResponse(submission, key).photos;
    return getPhotoEvidence(submission, key).photos;
  }

  async function addPhotos(submission, scope, key, files) {
    const photos = getPhotos(submission, scope, key);
    const itemPhotoLimit = scope === "item"
      ? submission.templateSnapshot.sections.flatMap((section) => section.items).find((item) => item.id === key)?.photoLimit
      : 0;
    const pointLimit = scope === "requirement"
      ? submission.templateSnapshot.photoRequirements.find((requirement) => requirement.id === key)?.limit || PHOTO_LIMIT
      : itemPhotoLimit || PHOTO_LIMIT;
    const available = pointLimit - photos.length;
    if (available <= 0) return;
    const selected = Array.from(files).slice(0, available);
    const skipGeoTag = Boolean(submission?.templateSnapshot?.boqMode);
    let location = null;
    if (!skipGeoTag) {
      try {
        location = await getGeoTag();
      } catch (error) {
        alert(error.message);
        return;
      }
    }
    const isSignature = key === "boq-sign-build-partner";
    for (const file of selected) {
      try {
        photos.push(await fileToPhoto(file, location, skipGeoTag, isSignature));
      } catch (error) {
        alert(error.message || "Could not store this photo.");
      }
    }
    if (files.length > available) {
      alert(`Only ${pointLimit} photo${pointLimit === 1 ? "" : "s"} allowed for this point.`);
    }
  }

  function cleanSignatureCanvas(canvas, context, width, height) {
    try {
      const imageData = context.getImageData(0, 0, width, height);
      const data = imageData.data;
      const count = width * height;
      const lum = new Float32Array(count);
      const srcAlpha = new Uint8Array(count);
      const isBlueOrColorInk = new Uint8Array(count);
      for (let idx = 0; idx < count; idx += 1) {
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const a = data[p + 3];
        srcAlpha[idx] = a;
        if (a < 24) {
          lum[idx] = 255;
          continue;
        }
        lum[idx] = 0.299 * r + 0.587 * g + 0.114 * b;
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        if (maxC - minC > 38 && (b > r + 18 || r > g + 28)) {
          isBlueOrColorInk[idx] = 1;
        }
      }

      // Integral image for fast local paper-background estimation (handles uneven shadows)
      const stride = width + 1;
      const integral = new Float64Array(stride * (height + 1));
      for (let y = 0; y < height; y += 1) {
        let rowSum = 0;
        const rowOffset = (y + 1) * stride;
        const prevRowOffset = y * stride;
        const lumRow = y * width;
        for (let x = 0; x < width; x += 1) {
          rowSum += lum[lumRow + x];
          integral[rowOffset + x + 1] = integral[prevRowOffset + x + 1] + rowSum;
        }
      }

      const radius = Math.max(18, Math.round(Math.min(width, height) * 0.06));
      const mask = new Uint8Array(count);
      const alphaOut = new Uint8Array(count);
      const lowDiff = 22;
      const highDiff = 46;

      for (let y = 0; y < height; y += 1) {
        const y0 = Math.max(0, y - radius);
        const y1 = Math.min(height, y + radius + 1);
        const topRow = y0 * stride;
        const botRow = y1 * stride;
        for (let x = 0; x < width; x += 1) {
          const idx = y * width + x;
          if (srcAlpha[idx] < 24) continue;
          const x0 = Math.max(0, x - radius);
          const x1 = Math.min(width, x + radius + 1);
          const area = (x1 - x0) * (y1 - y0);
          const bg = (integral[botRow + x1] - integral[topRow + x1] - integral[botRow + x0] + integral[topRow + x0]) / area;
          // Ignore very dark non-paper regions (e.g. desk/shadow borders)
          if (bg < 90) continue;
          const diff = bg - lum[idx];
          const isInk = diff > lowDiff || (isBlueOrColorInk[idx] && diff > 10);
          if (!isInk) continue;
          mask[idx] = 1;
          if (diff >= highDiff) {
            alphaOut[idx] = 255;
          } else {
            const effectiveDiff = isBlueOrColorInk[idx] ? Math.max(diff, 28) : diff;
            const norm = Math.max(0, Math.min(1, (effectiveDiff - lowDiff) / (highDiff - lowDiff)));
            alphaOut[idx] = Math.round(90 + norm * 165);
          }
        }
      }

      // Despeckle pass: remove isolated black dots / paper dust
      const cleanMask = new Uint8Array(count);
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const idx = y * width + x;
          if (!mask[idx]) continue;
          let neighbors = 0;
          for (let dy = -1; dy <= 1; dy += 1) {
            const ny = y + dy;
            if (ny < 0 || ny >= height) continue;
            for (let dx = -1; dx <= 1; dx += 1) {
              if (dx === 0 && dy === 0) continue;
              const nx = x + dx;
              if (nx < 0 || nx >= width) continue;
              if (mask[ny * width + nx]) neighbors += 1;
            }
          }
          if (neighbors >= 2) cleanMask[idx] = 1;
        }
      }

      // Remove solid dark desk/table borders and shadows touching the photo edges
      const visited = new Uint8Array(count);
      const queue = new Int32Array(count);
      let qHead = 0, qTail = 0;
      const trySeedBorder = (x, y) => {
        const idx = y * width + x;
        if (!cleanMask[idx] || visited[idx]) return;
        // Only seed border pixels that are part of a solid dark block (not a thin pen stroke)
        let darkCount = 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -1; dx <= 1; dx += 1) {
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            if (lum[ny * width + nx] < 95) darkCount += 1;
          }
        }
        if (darkCount >= 5) {
          visited[idx] = 1;
          queue[qTail++] = idx;
        }
      };
      for (let x = 0; x < width; x += 1) {
        trySeedBorder(x, 0);
        trySeedBorder(x, height - 1);
      }
      for (let y = 0; y < height; y += 1) {
        trySeedBorder(0, y);
        trySeedBorder(width - 1, y);
      }
      while (qHead < qTail) {
        const cur = queue[qHead++];
        cleanMask[cur] = 0;
        const cy = Math.floor(cur / width);
        const cx = cur - cy * width;
        if (cx > 0) { const n = cur - 1; if (cleanMask[n] && !visited[n]) { visited[n] = 1; queue[qTail++] = n; } }
        if (cx + 1 < width) { const n = cur + 1; if (cleanMask[n] && !visited[n]) { visited[n] = 1; queue[qTail++] = n; } }
        if (cy > 0) { const n = cur - width; if (cleanMask[n] && !visited[n]) { visited[n] = 1; queue[qTail++] = n; } }
        if (cy + 1 < height) { const n = cur + width; if (cleanMask[n] && !visited[n]) { visited[n] = 1; queue[qTail++] = n; } }
      }

      // Compute tight bounding box of remaining signature ink
      let keptPixels = 0;
      let minX = width, minY = height, maxX = -1, maxY = -1;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const idx = y * width + x;
          if (!cleanMask[idx]) continue;
          keptPixels += 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }

      if (keptPixels < 20) return canvas;

      // Render only the signature strokes onto a completely blank (transparent) background
      for (let idx = 0; idx < count; idx += 1) {
        const p = idx * 4;
        if (!cleanMask[idx]) {
          data[p] = 255;
          data[p + 1] = 255;
          data[p + 2] = 255;
          data[p + 3] = 0;
        } else {
          // Keep original pen color tone, slightly deepened for crisp PDF print
          const darken = 0.78;
          data[p] = Math.round(data[p] * darken);
          data[p + 1] = Math.round(data[p + 1] * darken);
          data[p + 2] = Math.round(data[p + 2] * darken);
          data[p + 3] = alphaOut[idx];
        }
      }
      context.putImageData(imageData, 0, 0);

      // Auto-crop excessive blank space around the signature with clean padding
      const pad = 16;
      const cx = Math.max(0, minX - pad);
      const cy = Math.max(0, minY - pad);
      const cw = Math.min(width - cx, maxX - minX + 1 + pad * 2);
      const ch = Math.min(height - cy, maxY - minY + 1 + pad * 2);
      if (cw > 20 && ch > 20 && (cw < width * 0.92 || ch < height * 0.92)) {
        const cropped = document.createElement("canvas");
        cropped.width = cw;
        cropped.height = ch;
        cropped.getContext("2d").drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
        return cropped;
      }
      return canvas;
    } catch {
      return canvas;
    }
  }

  function fileToPhoto(file, location, skipStamp = false, isSignature = false) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) {
        reject(new Error("Only image files can be uploaded."));
        return;
      }
      const capturedAt = new Date().toISOString();
      const reader = new FileReader();
      reader.onload = () => {
        const originalSrc = reader.result;
        const image = new Image();
        image.onload = () => {
          const maxEdge = 1280;
          const naturalWidth = image.naturalWidth || image.width;
          const naturalHeight = image.naturalHeight || image.height;
          const scale = Math.min(1, maxEdge / Math.max(naturalWidth, naturalHeight));
          const width = Math.max(1, Math.round(naturalWidth * scale));
          const height = Math.max(1, Math.round(naturalHeight * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0, width, height);
          const outputCanvas = isSignature ? cleanSignatureCanvas(canvas, context, width, height) : canvas;
          if (!skipStamp) drawPhotoStamp(context, width, height, capturedAt, location);
          const dataUrl = isSignature ? outputCanvas.toDataURL("image/png") : outputCanvas.toDataURL("image/jpeg", 0.72);
          storePhotoRecord(dataUrl, location, capturedAt).then(resolve).catch(reject);
        };
        image.onerror = () => {
          storePhotoRecord(originalSrc, location, capturedAt).then(resolve).catch(reject);
        };
        image.src = originalSrc;
      };
      reader.onerror = () => reject(new Error("Could not read the file."));
      reader.readAsDataURL(file);
    });
  }

  async function storePhotoRecord(src, location, capturedAt, metadata = {}) {
    const storageKey = uid("photo");
    photoSrcCache.set(storageKey, src);
    const record = buildPhotoRecord(storageKey, location, capturedAt, metadata);
    try {
      await putPhotoSrc(storageKey, src);
      return record;
    } catch (error) {
      return { ...record, src, storage: "inline" };
    }
  }

  function buildPhotoRecord(storageKey, location, capturedAt, metadata = {}) {
    return {
      id: storageKey,
      storage: "indexedDB",
      storageKey,
      capturedAt,
      location,
      ...metadata
    };
  }

  function getPhotoStorageKey(photo) {
    return photo?.storageKey || photo?.id || "";
  }

  function getPhotoRenderSrc(photo) {
    const storageKey = getPhotoStorageKey(photo);
    return photo?.src || (storageKey ? photoSrcCache.get(storageKey) : "") || PHOTO_PLACEHOLDER;
  }

  async function resolvePhotoSrc(photo) {
    if (!photo) return PHOTO_PLACEHOLDER;
    if (photo.src) return photo.src;
    const storageKey = getPhotoStorageKey(photo);
    if (!storageKey) return PHOTO_PLACEHOLDER;
    if (photoSrcCache.has(storageKey)) return photoSrcCache.get(storageKey);
    const stored = await getPhotoSrc(storageKey).catch(() => "");
    if (!stored) return PHOTO_PLACEHOLDER;
    photoSrcCache.set(storageKey, stored);
    return stored;
  }

  async function hydratePhotoImages(root) {
    const images = Array.from(root.querySelectorAll("[data-photo-ref]"));
    images.forEach((image) => {
      image.addEventListener("load", () => updatePhotoFrameOrientation(image));
      updatePhotoFrameOrientation(image);
    });
    await Promise.all(
      images.map(async (image) => {
        const storageKey = image.dataset.photoRef;
        if (!storageKey) return;
        const stored = photoSrcCache.get(storageKey) || (await getPhotoSrc(storageKey).catch(() => ""));
        if (stored) {
          photoSrcCache.set(storageKey, stored);
          image.src = stored;
          updatePhotoFrameOrientation(image);
        }
      })
    );
  }

  function updatePhotoFrameOrientation(image) {
    const frame = image.closest(".photo-image-frame");
    if (!frame || !image.naturalWidth || !image.naturalHeight) return;
    frame.classList.remove("photo-portrait", "photo-landscape", "photo-square");
    if (image.naturalWidth === image.naturalHeight) {
      frame.classList.add("photo-square");
    } else {
      frame.classList.add(image.naturalHeight > image.naturalWidth ? "photo-portrait" : "photo-landscape");
    }
  }

  function openPhotoDb() {
    if (!("indexedDB" in window)) return Promise.reject(new Error("Offline photo storage is not supported."));
    if (photoDbPromise) return photoDbPromise;
    photoDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(PHOTO_DB_NAME, PHOTO_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE_NAME)) db.createObjectStore(PHOTO_STORE_NAME, { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open offline photo storage."));
      request.onblocked = () => reject(new Error("Offline photo storage is blocked by another app tab."));
    });
    return photoDbPromise;
  }

  async function putPhotoSrc(id, src) {
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(PHOTO_STORE_NAME, "readwrite");
      transaction.objectStore(PHOTO_STORE_NAME).put({ id, src, updatedAt: new Date().toISOString() });
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("Could not store this photo offline."));
    });
  }

  async function getPhotoSrc(id) {
    if (!id) return "";
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const request = db.transaction(PHOTO_STORE_NAME, "readonly").objectStore(PHOTO_STORE_NAME).get(id);
      request.onsuccess = () => resolve(request.result?.src || "");
      request.onerror = () => reject(request.error || new Error("Could not load this stored photo."));
    });
  }

  function openReportPdfDb() {
    if (!("indexedDB" in window)) return Promise.reject(new Error("Offline PDF storage is not supported in this browser."));
    if (reportPdfDbPromise) return reportPdfDbPromise;
    reportPdfDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(PDF_DB_NAME, PDF_DB_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(PDF_STORE_NAME)) {
          request.result.createObjectStore(PDF_STORE_NAME, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open offline PDF storage."));
      request.onblocked = () => reject(new Error("Offline PDF storage is blocked by another app tab."));
    });
    return reportPdfDbPromise;
  }

  async function storeReportPdf(id, blob, revision) {
    const db = await openReportPdfDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(PDF_STORE_NAME, "readwrite");
      transaction.objectStore(PDF_STORE_NAME).put({ id, blob, revision });
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("Could not save the PDF for offline download."));
    });
  }

  async function getStoredReportPdf(id) {
    const db = await openReportPdfDb();
    return new Promise((resolve, reject) => {
      const request = db.transaction(PDF_STORE_NAME, "readonly").objectStore(PDF_STORE_NAME).get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not load the saved PDF."));
    });
  }

  async function deleteStoredReportPdf(id) {
    const db = await openReportPdfDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(PDF_STORE_NAME, "readwrite");
      transaction.objectStore(PDF_STORE_NAME).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("Could not refresh the saved PDF."));
    });
  }

  function getGeoTag() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("GPS location is required for photo capture, but this browser does not support location."));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: Number(position.coords.latitude.toFixed(6)),
            longitude: Number(position.coords.longitude.toFixed(6)),
            accuracy: Math.round(position.coords.accuracy || 0)
          });
        },
        () => reject(new Error("Please allow location permission. GPS coordinates are required before attaching photos.")),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    });
  }

  function persistActiveSubmission(showToast = false) {
    const submission = getActiveSubmission();
    if (!submission) return;
    if (submission.id !== activeSubmissionSubmitId) {
      submissionFeedback = "";
      submissionFeedbackState = "";
    }
    submission.updatedAt = new Date().toISOString();
    if (submission.pdfCacheStatus || submission.pdfCacheUpdatedAt) {
      delete submission.pdfCacheUpdatedAt;
      submission.pdfCacheStatus = "Outdated";
      deleteStoredReportPdf(submission.id).catch(() => {});
    }
    updateSubmissionTitle(submission);
    saveState();
    renderSubmissionActions(submission);
    if (showToast) toast("Draft saved in this browser.");
  }

  function markSubmissionDraft(submission) {
    if (submission.submissionStatus !== "Submitted") return;
    submission.submissionStatus = "Draft";
    delete submission.pendingSubmitId;
  }

  function renderSubmissionActions(submission) {
    if (!els.submitReportBtn) return;
    const isSubmitted = submission?.submissionStatus === "Submitted";
    const isBusy = submission?.id === activeSubmissionSubmitId;
    const pdfReady = isSubmitted;
    els.submitReportBtn.disabled = !GOOGLE_APPS_SCRIPT_URL || isBusy;
    els.submitReportLabel.textContent = isBusy ? "Please wait..." : submission?.emailPending ? "Retry email" : isSubmitted ? "Submit update" : "Submit";
    els.exportPdfBtn.hidden = !pdfReady;
    els.exportPdfBtn.disabled = !pdfReady;
    if (!GOOGLE_APPS_SCRIPT_URL) {
      els.submitStatus.textContent = "Cloud submission setup is pending. Drafts are currently stored on this device.";
      els.submitStatus.dataset.state = "error";
    } else if (isBusy) {
      els.submitStatus.textContent = submissionFeedback || "Preparing your report... Keep this page open.";
      els.submitStatus.dataset.state = "progress";
    } else if (submission?.pdfCacheStatus === "Preparing") {
      els.submitStatus.textContent = "Draft saved. Preparing its PDF; submit to unlock download...";
      els.submitStatus.dataset.state = "progress";
    } else if (submissionFeedback) {
      els.submitStatus.textContent = submissionFeedback;
      els.submitStatus.dataset.state = submissionFeedbackState;
    } else if (isSubmitted) {
      els.submitStatus.textContent = submission.emailPending
        ? "Report saved. Email is queued for automatic retry. Download PDF is ready."
        : submission.emailHeld
          ? "Report saved. Email delivery is held for Zambia/Nigeria IDs (ZM-/NG-). Download PDF is ready."
          : `Submitted ${formatDateTime(submission.submittedAt)}. Email sent. Download PDF is ready.`;
      els.submitStatus.dataset.state = "success";
    } else {
      els.submitStatus.textContent = "Draft saved on this device. Submit to email the PDF report.";
      els.submitStatus.dataset.state = "";
    }
  }

  async function handleSubmitReport() {
    const submission = getActiveSubmission();
    if (!submission || !GOOGLE_APPS_SCRIPT_URL) {
      toast("Cloud submission is not configured yet.");
      return;
    }
    if (!validateSubmissionForExport(submission) || !validateRequiredMetadata(submission)) return;
    if (activeSubmissionSubmitId === submission.id) return;
    const filename = `${getReportFilenameBase(submission)}.pdf`;

    activeSubmissionSubmitId = submission.id;
    submissionFeedback = "Preparing the PDF on this device... Keep this page open.";
    submissionFeedbackState = "progress";
    submission.submissionStatus = "Draft";
    submission.pendingSubmitId ||= uid("submit");
    updateSubmissionTitle(submission);
    saveState();
    renderSubmissionActions(submission);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 60));
      const pdf = await getCachedSubmissionPdf(submission) || await prepareSubmissionPdf(submission);
      if (pdf.size > 46 * 1024 * 1024) {
        throw new Error("This report is too large to submit. Reduce the number of photos and try again.");
      }
      submissionFeedback = "PDF ready. Sending the report securely...";
      renderSubmissionActions(submission);
      const pdfBase64 = await blobToBase64(pdf);
      const record = buildCloudSubmissionRecord(submission);
      const result = await submitThroughGoogleBridge({
        requestId: submission.pendingSubmitId,
        fileName: filename,
        pdfBase64,
        record
      });
      submission.submissionStatus = "Submitted";
      submission.submittedAt = new Date().toISOString();
      submission.cloudFileName = filename;
      submission.cloudFileUrl = result?.fileUrl || "";
      submission.emailHeld = result?.emailHeld === true;
      submission.emailPending = !submission.emailHeld && (result?.emailSent === false || result?.emailQueued === true);
      if (!submission.emailPending && !submission.emailHeld) delete submission.pendingSubmitId;
      saveState();
      const storageNote = result?.storageMessage ? ` ${result.storageMessage}` : "";
      submissionFeedback = submission.emailHeld
        ? `${result?.message || "PDF saved. Email delivery is paused for Zambia/Nigeria Indus IDs."}${storageNote}`
        : submission.emailPending
          ? `${result?.message || "Report saved. Email is queued for automatic retry; your PDF is ready to download."}${storageNote}`
          : `Report submitted successfully. Email sent; your PDF is ready to download.${storageNote}`;
      submissionFeedbackState = "success";
      toast(submission.emailHeld
        ? "PDF saved. Email delivery held for Zambia/Nigeria IDs."
        : submission.emailPending
          ? "Report saved. Email queued for automatic retry; PDF is ready."
          : "Report submitted and emailed. Your PDF is ready.", 6000);
    } catch (error) {
      const message = String(error?.message || "Submission failed.").replace(/\b[\w.%+-]+@[\w.-]+\.[A-Z]{2,}\b/gi, "configured recipient");
      submissionFeedback = `${message} Your draft is still saved on this device.`;
      submissionFeedbackState = "error";
      toast(submissionFeedback, 7000);
    } finally {
      activeSubmissionSubmitId = "";
      saveState();
      renderSubmissionActions(submission);
    }
  }

  function validateRequiredMetadata(submission) {
    const missing = submission.templateSnapshot.siteFields.filter((field) => {
      if (!field.required) return false;
      const value = submission.meta[field.id];
      return field.type === "personnel"
        ? !normalizePersonnelRows(value).some((person) => person.name.trim())
        : !String(value ?? "").trim();
    });
    if (missing.length) {
      toast(`Complete required details: ${missing.map((field) => field.label).join(", ")}.`);
      const input = els.auditMeta.querySelector(`[data-meta="${missing[0].id}"]`);
      input?.focus();
      return false;
    }
    const idField = submission.templateSnapshot.siteFields.find(isIndusIdField);
    const idInput = idField && els.auditMeta.querySelector(`[data-meta="${idField.id}"]`);
    const indusId = getSubmissionIndusId(submission).toUpperCase();
    if (!/^(UG|ZM|NG)-\d{7}$/.test(indusId)) {
      toast("Indus ID must use UG-, ZM-, or NG- followed by exactly 7 digits (for example, UG-1000023).");
      idInput?.focus();
      return false;
    }
    if (submission.templateSnapshot.boqMode) {
      const mobileChecks = [
        { id: "qe_mobile", label: "QE Mobile Number", selector: '[data-meta="qe_mobile"]' },
        { id: "de_mobile", label: "DE Mobile Number", selector: '[data-meta="de_mobile"]' },
        { id: "boq_bp_rep_mobile", label: "Build Partner Representative Mobile Number", selector: '[data-boq-meta="boq_bp_rep_mobile"]' }
      ];
      for (const check of mobileChecks) {
        const raw = String(submission.meta[check.id] || "").trim();
        if (raw && !/^\+256\d{9}$/.test(raw)) {
          toast(`${check.label} must be +256 followed by exactly 9 digits.`);
          document.querySelector(check.selector)?.focus();
          return false;
        }
      }
    }
    return true;
  }

  async function generateSubmissionPdf(submission) {
    if (typeof window.html2pdf !== "function") throw new Error("The built-in PDF generator did not load. Reload the app, then submit again.");
    await renderPrintReport(submission);
    const style = document.createElement("style");
    style.dataset.pdfExportStyles = "true";
    style.textContent = getPrintCssRules();
    const surface = document.createElement("div");
    surface.className = "pdf-export-surface";
    surface.style.cssText = `position:fixed;inset:0 auto auto 0;width:${PDF_CONTENT_WIDTH}px;max-width:none;overflow:visible;z-index:1001;background:#fff;padding:0;`;
    surface.appendChild(style);
    const report = els.printRoot.cloneNode(true);
    report.style.setProperty("display", "block", "important");
    report.style.setProperty("width", `${PDF_CONTENT_WIDTH}px`, "important");
    report.style.setProperty("background", "#ffffff", "important");
    surface.appendChild(report);
    document.body.appendChild(surface);
    try {
      const worker = window.html2pdf().set({
        margin: 12,
        image: { type: "jpeg", quality: 0.84 },
        html2canvas: { scale: 1.35, useCORS: true, backgroundColor: "#ffffff", windowWidth: PDF_CONTENT_WIDTH },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"], avoid: [".print-photo-row", ".print-photo-group", ".print-photo"] }
      }).from(report);
      const blob = await worker.outputPdf("blob");
      if (!(blob instanceof Blob) || !blob.size) throw new Error("The generated PDF was empty. Please try again.");
      return blob;
    } finally {
      surface.remove();
    }
  }

  async function getCachedSubmissionPdf(submission) {
    if (!submission || submission.pdfCacheUpdatedAt !== submission.updatedAt || submission.pdfRenderVersion !== PDF_RENDERER_VERSION) return null;
    const cached = await getStoredReportPdf(submission.id);
    return cached?.revision === submission.updatedAt && cached.blob instanceof Blob ? cached.blob : null;
  }

  async function prepareSubmissionPdf(submission) {
    const revision = submission.updatedAt;
    const pending = pendingPdfPreparations.get(submission.id);
    if (pending) {
      if (pending.revision === revision) return pending.promise;
      return pending.promise.catch(() => {}).then(() => prepareSubmissionPdf(submission));
    }

    submission.pdfCacheStatus = "Preparing";
    delete submission.pdfCacheUpdatedAt;
    submissionFeedback = "";
    submissionFeedbackState = "";
    saveState();
    renderReports();
    if (submission.id === state.activeSubmissionId) renderSubmissionActions(submission);

    const promise = (async () => {
      try {
        const blob = await generateSubmissionPdf(submission);
        if (submission.updatedAt !== revision) {
          throw new Error("The draft changed during PDF creation. Save the draft again to refresh its PDF.");
        }
        await storeReportPdf(submission.id, blob, revision);
        if (submission.updatedAt !== revision) {
          await deleteStoredReportPdf(submission.id);
          throw new Error("The draft changed during PDF creation. Save the draft again to refresh its PDF.");
        }
        submission.pdfCacheUpdatedAt = revision;
        submission.pdfRenderVersion = PDF_RENDERER_VERSION;
        submission.pdfCacheStatus = "Ready";
        if (submission.id !== activeSubmissionSubmitId) {
          submissionFeedback = "Draft saved. PDF is ready; submit to unlock download.";
          submissionFeedbackState = "success";
        }
        saveState();
        renderReports();
        if (submission.id === state.activeSubmissionId) renderSubmissionActions(submission);
        return blob;
      } catch (error) {
        submission.pdfCacheStatus = submission.updatedAt === revision ? "Error" : "Outdated";
        if (submission.updatedAt === revision) submission.pdfCacheError = String(error?.message || "PDF creation failed.");
        saveState();
        renderReports();
        if (submission.id === state.activeSubmissionId) renderSubmissionActions(submission);
        throw error;
      } finally {
        if (pendingPdfPreparations.get(submission.id)?.promise === promise) pendingPdfPreparations.delete(submission.id);
      }
    })();
    pendingPdfPreparations.set(submission.id, { revision, promise });
    return promise;
  }

  function getPrintCssRules() {
    const rules = [];
    Array.from(document.styleSheets).forEach((sheet) => {
      try {
        Array.from(sheet.cssRules || []).forEach((rule) => {
          if (rule.type !== CSSRule.MEDIA_RULE || !/print/.test(rule.conditionText)) return;
          Array.from(rule.cssRules || []).forEach((nestedRule) => {
            if (!/^@page\b/i.test(nestedRule.cssText)) rules.push(nestedRule.cssText);
          });
        });
      } catch {
        // Cross-origin stylesheets cannot be read; the local print stylesheet is still applied.
      }
    });
    return rules.join("\n");
  }

  async function blobToBase64(blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return window.btoa(binary);
  }

  function buildCloudSubmissionRecord(submission) {
    const cleanPhotoBuckets = (buckets) => Object.fromEntries(Object.entries(buckets || {}).map(([key, value]) => {
      const clean = deepClone(value);
      clean.photos = (clean.photos || []).map((photo) => {
        delete photo.src;
        return photo;
      });
      return [key, clean];
    }));
    const meta = submission.meta || {};
    const siteNameField = submission.templateSnapshot.siteFields.find((field) => getReusableFieldKey(field) === "site_name");
    const stats = getStats(submission);
    const totalCheckpoints = Math.max(0, Number(stats.total) || 0);
    const pendingCheckpoints = Math.max(0, Math.min(totalCheckpoints, Number(stats.pending) || 0));
    const completedCheckpoints = totalCheckpoints - pendingCheckpoints;
    return {
      submissionId: submission.id,
      checklistName: submission.templateSnapshot.name,
      availableChecklists: state.templates.map((template) => ({ id: template.id, name: template.name })),
      indusId: getSubmissionIndusId(submission),
      country: getMetaValue(meta, ["country", "country_circle", "country_circle_name"]),
      siteId: getMetaValue(meta, ["site_id", "site_id_name", "opco_site_id", "opco_id"]),
      siteName: getMetaValue(meta, ["site_name", "work_location", "site_name_address", siteNameField?.id].filter(Boolean)),
      buildPartner: getMetaValue(meta, ["build_partner", "tsp_name", "partner_name", "vendor_name"]),
      qualityAgency: getMetaValue(meta, ["quality_agency", "quality_audit_agency"]),
      auditEngineer: getMetaValue(meta, ["audit_engineer", "auditor"]),
      submittedBy: getMetaValue(meta, ["audit_engineer", "auditor"]),
      inspectionDate: getMetaValue(meta, ["audit_date", "date_of_audit", "date_of_inspection", "inspection_date"]),
      inspectionStartTime: getMetaValue(meta, ["audit_start_time"]),
      inspectionEndTime: getMetaValue(meta, ["audit_end_time"]),
      totalCheckpoints,
      completedCheckpoints,
      pendingCheckpoints,
      completionPercent: totalCheckpoints ? Math.round(completedCheckpoints * 10000 / totalCheckpoints) / 100 : 0,
      submittedAt: new Date().toISOString(),
      meta: deepClone(meta),
      templateSnapshot: deepClone(submission.templateSnapshot),
      itemResponses: cleanPhotoBuckets(submission.itemResponses),
      photoEvidence: cleanPhotoBuckets(submission.photoEvidence)
    };
  }

  function submitThroughGoogleBridge(payload) {
    return new Promise((resolve, reject) => {
      const iframe = document.createElement("iframe");
      iframe.title = "Secure Google submission connection";
      iframe.setAttribute("aria-hidden", "true");
      iframe.tabIndex = -1;
      iframe.className = "submission-bridge-frame";
      iframe.src = GOOGLE_APPS_SCRIPT_URL;
      let bridgeWindow = null;
      let bridgeOrigin = "";
      const bridgeToken = uid("bridge");
      let finished = false;
      let submitTimeout = null;
      const initInterval = window.setInterval(sendBridgeInit, 250);
      const handshakeTimeout = window.setTimeout(() => finish(new Error("Google submission connection did not respond. Refresh the page and try again.")), 30000);
      const finish = (error, result) => {
        if (finished) return;
        finished = true;
        window.clearInterval(initInterval);
        window.clearTimeout(handshakeTimeout);
        if (submitTimeout) window.clearTimeout(submitTimeout);
        window.removeEventListener("message", onMessage);
        iframe.remove();
        if (error) reject(error);
        else resolve(result);
      };
      const onMessage = (event) => {
        const originAllowed = event.origin === "https://script.google.com" || /^https:\/\/(?:[a-z0-9-]+-)?script\.googleusercontent\.com$/i.test(event.origin);
        if (!originAllowed || event.data?.token !== bridgeToken) return;
        if (event.data?.type === "CHECKSHEET_BRIDGE_READY") {
          if (bridgeWindow) return;
          bridgeWindow = event.source;
          bridgeOrigin = event.origin;
          window.clearInterval(initInterval);
          window.clearTimeout(handshakeTimeout);
          submitTimeout = window.setTimeout(() => finish(new Error("Google submission timed out while saving. Check Drive before retrying.")), 180000);
          bridgeWindow.postMessage({ type: "CHECKSHEET_SUBMIT", token: bridgeToken, requestId: payload.requestId, payload }, bridgeOrigin);
        } else if (event.source === bridgeWindow && event.origin === bridgeOrigin && event.data?.type === "CHECKSHEET_SUBMIT_RESULT" && event.data.requestId === payload.requestId) {
          if (!event.data.success) finish(new Error(event.data.error || "Google could not submit this report."));
          else finish(null, event.data.result);
        }
      };
      function sendBridgeInit() {
        const queue = [iframe.contentWindow];
        const visited = new Set();
        while (queue.length && visited.size < 32) {
          const frame = queue.shift();
          if (!frame || visited.has(frame)) continue;
          visited.add(frame);
          try {
            frame.postMessage({ type: "CHECKSHEET_INIT", token: bridgeToken }, "*");
            for (let index = 0; index < frame.length && visited.size + queue.length < 32; index += 1) {
              queue.push(frame.frames[index]);
            }
          } catch {
            // Cross-origin frame traversal can fail while Google's wrapper is loading.
          }
        }
      }
      window.addEventListener("message", onMessage);
      document.body.appendChild(iframe);
      sendBridgeInit();
    });
  }

  async function fetchLatestPtwReportsDirect(indusId, activity, onStatus) {
    if (!GOOGLE_APPS_SCRIPT_URL || !PTW_API_KEY) {
      const error = new Error("Direct PTW lookup is not configured.");
      error.code = "FETCH_UNAVAILABLE";
      throw error;
    }
    onStatus?.(`Searching latest ${activity} PTWs for ${indusId}...`);
    const url = new URL(GOOGLE_APPS_SCRIPT_URL);
    url.searchParams.set("action", "ptws");
    url.searchParams.set("indusId", indusId);
    url.searchParams.set("activity", activity);
    url.searchParams.set("key", PTW_API_KEY);
    url.searchParams.set("_t", String(Date.now()));

    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeoutId = controller
      ? window.setTimeout(() => controller.abort(), 32000)
      : null;

    try {
      const response = await fetch(url.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller ? controller.signal : undefined
      });
      const contentType = String(response.headers.get("content-type") || "").toLowerCase();
      const text = await response.text();
      if (!response.ok || (!contentType.includes("json") && /^\s*</.test(text))) {
        const error = new Error("Direct PTW lookup endpoint returned an unexpected response.");
        error.code = "FETCH_UNAVAILABLE";
        throw error;
      }
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        const error = new Error("Direct PTW lookup endpoint returned invalid data.");
        error.code = "FETCH_UNAVAILABLE";
        throw error;
      }
      if (!data || data.success !== true) {
        const error = new Error(data?.error || "PTW Drive lookup failed.");
        error.code = "API_ERROR";
        throw error;
      }
      return data.result;
    } catch (error) {
      if (error?.name === "AbortError") {
        const timeoutError = new Error("PTW Drive lookup timed out while reading Drive files");
        timeoutError.code = "LOOKUP_TIMEOUT";
        throw timeoutError;
      }
      if (error?.code === "API_ERROR" || error?.code === "FETCH_UNAVAILABLE") throw error;
      const unavailableError = new Error(error?.message || "Network request could not reach Google Drive.");
      unavailableError.code = "FETCH_UNAVAILABLE";
      throw unavailableError;
    } finally {
      if (timeoutId) window.clearTimeout(timeoutId);
    }
  }

  async function fetchLatestPtwReportsWithRetry(indusId, activity, onStatus) {
    let lastError;
    if (GOOGLE_APPS_SCRIPT_URL && PTW_API_KEY) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          return await fetchLatestPtwReportsDirect(indusId, activity, onStatus);
        } catch (error) {
          lastError = error;
          if (error?.code === "API_ERROR") throw error;
          if (error?.code === "FETCH_UNAVAILABLE") break;
          if (attempt === 1) throw error;
          onStatus?.(`Drive search was slow. Retrying latest ${activity} PTWs for ${indusId}...`);
          await new Promise((resolve) => window.setTimeout(resolve, 800));
        }
      }
    }
    if (lastError) console.warn("Direct PTW fetch failed, falling back to bridge:", lastError);
    try {
      onStatus?.(`Connecting via Google Drive bridge for ${indusId}...`);
      return await fetchLatestPtwReportsThroughGoogleBridge(indusId, activity, onStatus);
    } catch (bridgeError) {
      if (lastError?.code === "LOOKUP_TIMEOUT") throw lastError;
      if (lastError?.message) {
        throw new Error(`${String(lastError.message).replace(/\.+\s*$/, "")} (bridge fallback also failed: ${String(bridgeError?.message || "no response").replace(/\.+\s*$/, "")})`);
      }
      throw bridgeError;
    }
  }

  function fetchLatestPtwReportsThroughGoogleBridge(indusId, activity, onStatus) {
    return new Promise((resolve, reject) => {
      if (!GOOGLE_APPS_SCRIPT_URL) {
        reject(new Error("The Drive lookup service is not configured."));
        return;
      }
      const iframe = document.createElement("iframe");
      iframe.title = "Secure PTW Drive lookup connection";
      iframe.setAttribute("aria-hidden", "true");
      iframe.tabIndex = -1;
      iframe.className = "submission-bridge-frame";
      iframe.src = GOOGLE_APPS_SCRIPT_URL;
      const requestId = uid("ptwlookup");
      const bridgeToken = uid("bridge");
      let bridgeWindow = null;
      let bridgeOrigin = "";
      let finished = false;
      const initInterval = window.setInterval(sendBridgeInit, 250);
      let lookupTimeout = null;
      const handshakeTimeout = window.setTimeout(() => {
        const error = new Error(
          "Google Drive connection did not respond (verify you are signed in to Google in this browser and third-party cookies are allowed)"
        );
        error.code = "BRIDGE_TIMEOUT";
        finish(error);
      }, 22000);
      const finish = (error, result) => {
        if (finished) return;
        finished = true;
        window.clearInterval(initInterval);
        window.clearTimeout(handshakeTimeout);
        if (lookupTimeout) window.clearTimeout(lookupTimeout);
        window.removeEventListener("message", onMessage);
        iframe.remove();
        if (error) reject(error);
        else resolve(result);
      };
      const onMessage = (event) => {
        const originAllowed = event.origin === "https://script.google.com" || /^https:\/\/(?:[a-z0-9-]+-)?script\.googleusercontent\.com$/i.test(event.origin);
        if (!originAllowed || event.data?.token !== bridgeToken) return;
        if (event.data?.type === "CHECKSHEET_BRIDGE_READY") {
          if (bridgeWindow) return;
          bridgeWindow = event.source;
          bridgeOrigin = event.origin;
          window.clearInterval(initInterval);
          window.clearTimeout(handshakeTimeout);
          onStatus?.(`Searching latest ${activity} PTWs for ${indusId}...`);
          lookupTimeout = window.setTimeout(() => {
            const error = new Error("PTW Drive lookup timed out while reading Drive files");
            error.code = "LOOKUP_TIMEOUT";
            finish(error);
          }, 45000);
          bridgeWindow.postMessage({ type: "CHECKSHEET_FETCH_PTWS", token: bridgeToken, requestId, indusId, activity }, bridgeOrigin);
        } else if (event.source === bridgeWindow && event.origin === bridgeOrigin && event.data?.type === "CHECKSHEET_FETCH_PTWS_RESULT" && event.data.requestId === requestId) {
          if (!event.data.success) finish(new Error(event.data.error || "PTW Drive lookup failed."));
          else finish(null, event.data.result);
        }
      };
      function sendBridgeInit() {
        if (bridgeWindow || finished) return;
        const queue = [iframe.contentWindow];
        const visited = new Set();
        while (queue.length && visited.size < 32) {
          const frame = queue.shift();
          if (!frame || visited.has(frame)) continue;
          visited.add(frame);
          try {
            frame.postMessage({ type: "CHECKSHEET_INIT", token: bridgeToken }, "*");
            for (let index = 0; index < frame.length && visited.size + queue.length < 32; index += 1) queue.push(frame.frames[index]);
          } catch {
            // Google may temporarily block cross-origin frame traversal during load.
          }
        }
      }
      window.addEventListener("message", onMessage);
      document.body.appendChild(iframe);
      sendBridgeInit();
    });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function updateSubmissionTitle(submission) {
    submission.title = getReportDisplayTitle(submission);
  }

  function getStats(submission) {
    ensureSubmissionShape(submission);
    const reqPhotos = Object.values(submission.photoEvidence || {}).reduce(
      (sum, evidence) => sum + (evidence.photos?.length || 0),
      0
    );
    if (submission.templateSnapshot.boqMode) {
      const totals = getBoqTotals(submission);
      return {
        total: totals.total,
        ok: totals.filled,
        notOk: 0,
        partial: 0,
        na: 0,
        pending: Math.max(0, totals.total - totals.filled),
        photos: reqPhotos,
        boqTotals: totals
      };
    }
    if (submission.templateId === "tpl-rfai-snags-checklist" || submission.templateSnapshot.snagListMode) {
      const items = submission.templateSnapshot.sections.flatMap((section) => section.items);
      const identified = items
        .map((item) => getItemResponse(submission, item.id))
        .filter((response) => Boolean(
          String(response.description || "").trim() ||
          String(response.remarks || "").trim() ||
          response.status === "Rectified"
        ));
      const rectified = identified.filter((response) => response.status === "Rectified").length;
      const pending = identified.length - rectified;
      return {
        total: identified.length,
        ok: rectified,
        rectified,
        notOk: 0,
        partial: 0,
        na: 0,
        pending,
        photos: reqPhotos
      };
    }
    if (submission.templateId === REBOUND_HAMMER_TEMPLATE_ID) {
      const items = submission.templateSnapshot.sections.flatMap((section) => section.items);
      const complete = items.filter((item) => areReadingsComplete(getItemResponse(submission, item.id), item.readingCount)).length;
      return {
        total: items.length,
        ok: complete,
        notOk: 0,
        partial: 0,
        na: 0,
        pending: Math.max(0, items.length - complete),
        photos: reqPhotos
      };
    }
    if (submission.templateSnapshot.hoto) {
      const items = submission.templateSnapshot.sections.flatMap((section) => section.items)
        .filter((item) => !item.excludeFromStats && !item.commentOnly && !item.hideStatus);
      const responses = items.map((item) => getItemResponse(submission, item.id));
      const pass = responses.filter((response) => response.status === "Pass").length;
      const defect = responses.filter((response) => response.status === "Defect").length;
      const fail = responses.filter((response) => response.status === "Fail").length;
      const na = responses.filter((response) => response.status === "N/A").length;
      const photos = getPhotoBuckets(submission).reduce((sum, bucket) => sum + bucket.length, 0);
      return {
        total: items.length,
        ok: pass,
        notOk: defect + fail,
        partial: 0,
        na,
        pending: Math.max(0, items.length - pass - defect - fail - na),
        photos,
        pass,
        defect,
        fail
      };
    }
    const complianceDenominator = Math.floor(Number(submission.templateSnapshot.photoComplianceDenominator) || 0);
    if (complianceDenominator > 0) {
      const requirements = submission.templateSnapshot.photoRequirements || [];
      const daysDocumented = requirements.filter((requirement) =>
        (submission.photoEvidence[requirement.id]?.photos || []).length > 0
      ).length;
      return {
        total: complianceDenominator,
        ok: daysDocumented,
        notOk: 0,
        partial: 0,
        na: 0,
        pending: Math.max(0, complianceDenominator - daysDocumented),
        photos: reqPhotos,
        daysDocumented,
        compliancePercent: daysDocumented / complianceDenominator * 100
      };
    }
    if (PTW_TEMPLATE_CONFIG[submission.templateId]) {
      const items = submission.templateSnapshot.sections.flatMap((section) => section.items).filter((item) => !item.commentOnly && !item.hideStatus);
      const responses = items.map((item) => getItemResponse(submission, item.id));
      const yes = responses.filter((response) => response.status === "Yes").length;
      const no = responses.filter((response) => response.status === "No").length;
      const na = responses.filter((response) => response.status === "N/A").length;
      return {
        total: items.length,
        yes,
        no,
        na,
        pending: Math.max(0, items.length - yes - no - na),
        photos: reqPhotos
      };
    }
    const responses = Object.values(submission.itemResponses || {});
    const statusItems = submission.templateSnapshot.sections.flatMap((section) => section.items).filter((item) => !item.commentOnly && !item.hideStatus);
    const total = statusItems.length;
    const ok = responses.filter((response) => response.status === "OK").length;
    const notOk = responses.filter((response) => response.status === "Not OK").length;
    const na = responses.filter((response) => response.status === "N/A").length;
    const partial = responses.filter((response) => response.status === "Partial OK").length;
    const pending = Math.max(0, total - ok - notOk - na - partial);
    return { total, ok, notOk, partial, na, pending, photos: reqPhotos };
  }

  function getReadingValues(response, count) {
    return Array.from({ length: Number(count) || 0 }, (_, index) => response.readings?.[index] ?? "");
  }

  function calculateAveragePoint(readings) {
    const values = readings
      .map((value) => value === "" || value == null ? NaN : Number(value))
      .filter(Number.isFinite);
    return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
  }

  function formatAveragePoint(value) {
    return value == null ? "" : value.toFixed(2);
  }

  function areReadingsComplete(response, count) {
    const readings = getReadingValues(response, count);
    return readings.length === Number(count) && readings.every((value) =>
      value !== "" && value != null && Number.isFinite(Number(value))
    );
  }

  function getTemplateStats(template) {
    return {
      sections: template.sections?.length || 0,
      items: (template.sections || []).reduce((sum, section) => sum + (section.items?.length || 0), 0),
      photos: template.photoRequirements?.length || 0
    };
  }

  function renderSidebar() {
    const submission = getActiveSubmission();
    if (!submission) return;
    els.sidebarReportName.textContent = submission.title || "New audit";
    if (PTW_TEMPLATE_CONFIG[submission.templateId]) {
      els.sidebarMetrics.style.display = "none";
      els.sidebarMetrics.innerHTML = "";
      return;
    }
    els.sidebarMetrics.style.display = "";
    const stats = getStats(submission);
    const metrics = submission.templateSnapshot.hoto
      ? [
          ["Pass", stats.pass],
          ["Defect", stats.defect],
          ["Fail", stats.fail],
          ["Pending", stats.pending],
          ["Photos", stats.photos]
        ]
      : submission.templateSnapshot.photoComplianceDenominator
      ? [
          ["Days", `${stats.daysDocumented}/${stats.total}`],
          ["Compliance", `${stats.compliancePercent.toFixed(1)}%`],
          ["Photos", stats.photos]
        ]
      : submission.templateSnapshot.boqMode
        ? [
            ["Filled", `${stats.ok}/${stats.total}`],
            ["Uploads", stats.photos]
          ]
      : (submission.templateId === "tpl-rfai-snags-checklist" || submission.templateSnapshot.snagListMode)
        ? [
            ["Snags Identified", stats.total],
            ["Rectified on Site", stats.rectified],
            ["Pending", stats.pending],
            ["Photos", stats.photos]
          ]
      : submission.templateId === REBOUND_HAMMER_TEMPLATE_ID
        ? [["Complete", `${stats.ok}/${stats.total}`], ["Photos", stats.photos]]
        : [
            ["OK", stats.ok],
            ["Not OK", stats.notOk],
            ["Pending", stats.pending],
            ["Photos", stats.photos]
          ];
    if (stats.partial) metrics.splice(2, 0, ["Partial OK", stats.partial]);
    els.sidebarMetrics.innerHTML = metrics
      .map(
        ([label, value]) => `
          <div class="metric">
            <strong>${value}</strong>
            <span>${label}</span>
          </div>
        `
      )
      .join("");
  }

  async function importTemplateFile(file) {
    const extension = file.name.split(".").pop().toLowerCase();
    if (extension === "json") {
      const text = await file.text();
      return JSON.parse(text);
    }
    if (!window.XLSX) {
      throw new Error("Excel import library is still loading. Try again in a few seconds.");
    }
    const buffer = await file.arrayBuffer();
    const workbook = window.XLSX.read(buffer, { type: "array" });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = window.XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
    return parseRowsToTemplate(rows, file.name);
  }

  function parseRowsToTemplate(rows, sourceName) {
    const cleanedRows = rows.map((row) => row.map((cell) => String(cell ?? "").trim()));
    const firstTextRow = cleanedRows.find((row) => row.some(Boolean)) || [];
    const name = firstTextRow[0] || sourceName.replace(/\.(xlsx|xls|csv)$/i, "");
    const siteFields = [];
    const sections = [];
    const photoRequirements = [];

    for (let i = 1; i < cleanedRows.length; i += 1) {
      const first = cleanedRows[i][0] || "";
      if (!first) continue;
      if (isSectionTitle(first) || isPhotoPlaceholder(first)) break;
      const label = first.split(":")[0].replace(/_+/g, "").trim();
      if (label && !siteFields.some((field) => field.label === label)) {
        siteFields.push({ id: slugify(label), label, type: "text" });
      }
    }

    let index = 0;
    while (index < cleanedRows.length) {
      const row = cleanedRows[index];
      const first = row[0] || "";

      if (isPhotoPlaceholder(first)) {
        const title = first.replace(/^\[?Photo Placeholder\s*\d*\s*:?\s*/i, "").replace(/\]?$/, "").trim();
        const requirementRow = cleanedRows[index + 1]?.[0] || "";
        photoRequirements.push({
          id: slugify(`photo-${title || photoRequirements.length + 1}`),
          title: title || `Photo Point ${photoRequirements.length + 1}`,
          requirement: requirementRow.replace(/^Requirement:\s*/i, "").trim(),
          limit: PHOTO_LIMIT
        });
        index += 2;
        continue;
      }

      if (isSectionTitle(first) && !/photographic documentation/i.test(first)) {
        const section = {
          id: slugify(first),
          title: first,
          description: "",
          items: []
        };
        const maybeDescription = cleanedRows[index + 1]?.[0] || "";
        const headerIndex = findHeaderRow(cleanedRows, index + 1);
        if (maybeDescription && headerIndex !== index + 1 && !isSectionTitle(maybeDescription)) {
          section.description = maybeDescription;
        }
        const headerRow = cleanedRows[headerIndex] || [];
        const inputLabel = headerRow[4] || "Remarks";
        let cursor = headerIndex + 1;
        while (cursor < cleanedRows.length) {
          const itemRow = cleanedRows[cursor];
          const itemId = itemRow[0] || "";
          const itemName = itemRow[1] || "";
          if (!itemId && !itemName) {
            cursor += 1;
            continue;
          }
          if (isSectionTitle(itemId) || isPhotoPlaceholder(itemId) || /^-{3,}/.test(itemId)) break;
          if (itemName) {
            section.items.push({
              id: itemId || `${sections.length + 1}.${section.items.length + 1}`,
              item: itemName,
              criteria: itemRow[2] || "",
              inputLabel
            });
          }
          cursor += 1;
        }
        if (section.items.length) sections.push(section);
        index = cursor;
        continue;
      }

      index += 1;
    }

    if (!sections.length) {
      throw new Error("No checklist rows were found. The sheet needs ID, checkpoint, criteria, status, and remarks columns.");
    }

    return normalizeTemplate({
      id: uid("tpl"),
      name,
      revision: "Imported",
      source: sourceName,
      siteFields: siteFields.length ? siteFields : defaultTemplate.siteFields,
      sections,
      photoRequirements
    });
  }

  function findHeaderRow(rows, start) {
    for (let index = start; index < Math.min(rows.length, start + 5); index += 1) {
      const row = rows[index].map((cell) => cell.toLowerCase());
      if (row.includes("id") && row.some((cell) => cell.includes("checkpoint"))) return index;
    }
    return start;
  }

  function isSectionTitle(value) {
    return /^\d+\.\s+\S/.test(value);
  }

  function isPhotoPlaceholder(value) {
    return /^\[?Photo Placeholder/i.test(value);
  }

  function normalizeTemplate(template) {
    if (!template.name) throw new Error("Template name is required.");
    const normalized = deepClone(template);
    normalized.id ||= uid("tpl");
    const omittedFieldIds = new Set(TEMPLATE_FIELD_OMISSIONS[normalized.id] || []);
    const forcedPhotoLimit = TEMPLATE_PHOTO_LIMITS[normalized.id];
    const templatePhotoLimit = Math.max(
      1,
      Math.min(PHOTO_LIMIT, Math.floor(Number(forcedPhotoLimit || normalized.photoLimit) || PHOTO_LIMIT))
    );
    normalized.photoLimit = templatePhotoLimit;
    const normalizedSiteFields = (normalized.siteFields?.length ? normalized.siteFields : defaultTemplate.siteFields).map((field) => ({
        id: field.id || slugify(field.label),
        label: field.label,
        type: field.type || "text",
        options: field.options || [],
        allowOther: Boolean(field.allowOther),
        otherLabel: field.otherLabel || "",
        required: Boolean(field.required),
        readOnly: Boolean(field.readOnly),
        mobilePrefix: field.mobilePrefix || "",
        mobileDigits: field.mobilePrefix ? (Number(field.mobileDigits) || 9) : 0,
        autoFillFromPrevious: Array.isArray(field.autoFillFromPrevious)
          ? field.autoFillFromPrevious.map(String).filter(Boolean)
          : []
      }));
    normalized.siteFields = (normalized.siteFieldsMode === "exact"
      ? normalizedSiteFields
      : standardizeSiteFields(normalizedSiteFields)
    ).filter((field) => !omittedFieldIds.has(field.id));
    const indusIdField = normalized.siteFields.find(isIndusIdField);
    if (!indusIdField) {
      normalized.siteFields.unshift(deepClone(STANDARD_SITE_FIELDS[0]));
    } else {
      indusIdField.required = true;
      indusIdField.label = "Indus ID";
    }
    let countryField = normalized.siteFields.find((field) => getReusableFieldKey(field) === "country");
    if (!countryField) {
      countryField = deepClone(STANDARD_SITE_FIELDS.find((field) => field.id === "country"));
      const idFieldIndex = normalized.siteFields.findIndex(isIndusIdField);
      normalized.siteFields.splice(idFieldIndex + 1, 0, countryField);
    } else {
      Object.assign(countryField, deepClone(STANDARD_SITE_FIELDS.find((field) => field.id === "country")));
    }
    let buildPartnerField = normalized.siteFields.find((field) => getReusableFieldKey(field) === "build_partner");
    if (!buildPartnerField) {
      const countryIndex = normalized.siteFields.indexOf(countryField);
      const indusIdIndex = normalized.siteFields.findIndex(isIndusIdField);
      const insertIndex = countryIndex >= 0 ? countryIndex + 1 : indusIdIndex + 1;
      buildPartnerField = deepClone(STANDARD_SITE_FIELDS.find((field) => field.id === "build_partner"));
      normalized.siteFields.splice(insertIndex, 0, buildPartnerField);
    }
    buildPartnerField.label = buildPartnerField.id === "tsp_name" ? "Build Partner / TSP Name" : "Build Partner";
    buildPartnerField.type = "select";
    buildPartnerField.options = BUILD_PARTNER_OPTIONS.slice();
    buildPartnerField.allowOther = true;
    buildPartnerField.otherLabel = "Enter build partner name";
    buildPartnerField.readOnly = false;
    const qualityAgencyField = normalized.siteFields.find((field) => getReusableFieldKey(field) === "quality_agency");
    if (qualityAgencyField) {
      qualityAgencyField.label = "Quality Agency";
      qualityAgencyField.type = "select";
      qualityAgencyField.options = ["Terrasat", "Inhouse", "Self Certified"];
      qualityAgencyField.allowOther = true;
      qualityAgencyField.otherLabel = "Enter agency name";
      qualityAgencyField.readOnly = false;
    }
    normalized.sections = (normalized.sections || []).map((section, sectionIndex) => ({
      id: section.id || slugify(section.title || `section-${sectionIndex + 1}`),
      title: section.title || `Section ${sectionIndex + 1}`,
      description: section.description || "",
      informational: Boolean(section.informational),
      prefixLines: Array.isArray(section.prefixLines) ? section.prefixLines.map(String).filter((line) => line.trim()) : [],
      items: (section.items || []).map((item, itemIndex) => ({
        id: String(item.id || `${sectionIndex + 1}.${itemIndex + 1}`),
        item: item.item || item.name || `Checkpoint ${itemIndex + 1}`,
        criteria: item.criteria || item.requirement || "",
        inputLabel: item.inputLabel || "Remarks",
        descriptionLabel: item.descriptionLabel || "",
        readingCount: Math.max(0, Math.floor(Number(item.readingCount) || 0)),
        averageLabel: item.averageLabel || "Average Point",
        curveValueLabel: item.curveValueLabel || "",
        commentOnly: Boolean(item.commentOnly),
        hideStatus: Boolean(item.hideStatus),
        statusOptions: Array.isArray(item.statusOptions) ? item.statusOptions.map(String).filter(Boolean) : [],
        answerLabel: item.answerLabel || "",
        answerType: ["select", "number", "textarea", "date", "text"].includes(item.answerType) ? item.answerType : "",
        answerOptions: Array.isArray(item.answerOptions) ? item.answerOptions.map(String) : [],
        answerPlaceholder: item.answerPlaceholder || "",
        condition: item.condition || "",
        mandatory: Boolean(item.mandatory),
        photoRequired: Boolean(item.photoRequired),
        photoLimit: Math.max(1, Math.floor(Number(item.photoLimit) || normalized.photoLimit)),
        excludeFromStats: Boolean(item.excludeFromStats),
        boqItemCode: item.boqItemCode || "",
        boqUnit: item.boqUnit || "",
        boqUom: item.boqUom || "",
        boqUnitPrice: Number(item.boqUnitPrice) || 0,
        boqStage: item.boqStage || "",
        boqValidateBy: item.boqValidateBy || "",
        boqOptionsNote: item.boqOptionsNote || "",
        boqOptions: Array.isArray(item.boqOptions) ? item.boqOptions.map((opt) => ({ ...opt })) : [],
        boqFixQty: item.boqFixQty || "",
        boqBpSuppliedRule: Boolean(item.boqBpSuppliedRule),
        boqAutoLabour: Boolean(item.boqAutoLabour),
        boqLabourRate: Number(item.boqLabourRate) || 0,
        boqIncludeInLabour: Boolean(item.boqIncludeInLabour)
      }))
    }));
    normalized.photoRequirements = (normalized.photoRequirements || []).map((requirement, index) => {
      const requestedLimit = Number(requirement.limit);
      const limit = forcedPhotoLimit || (Number.isFinite(requestedLimit) && requestedLimit > 0
        ? Math.min(templatePhotoLimit, Math.floor(requestedLimit))
        : templatePhotoLimit);
      return {
        id: requirement.id || slugify(requirement.title || `photo-${index + 1}`),
        title: requirement.title || `Photo Point ${index + 1}`,
        requirement: requirement.requirement || "",
        descriptionLabel: requirement.descriptionLabel || "",
        boqDesign: Boolean(requirement.boqDesign),
        boqSignature: Boolean(requirement.boqSignature),
        limit
      };
    });
    applyTemplateTextMigrations(normalized);
    assignHotoDisplayNumbers(normalized);
    return normalized;
  }

  function assignHotoDisplayNumbers(template) {
    if (!template?.hoto) return;
    let serial = 1;
    template.sections.forEach((section) => {
      section.items.forEach((item) => {
        item.displayNumber = String(serial++);
      });
    });
  }

  function applyTemplateTextMigrations(template) {
    applyFirstPhotoInstructionMigration(template);
    applyPtwDayPhotoMigration(template);
    applyRelatedPtwPhotoMigration(template);
    applyElectricalEarthingMigration(template);
    if (!C2_C3_CIVIL_TEMPLATE_IDS.has(template.id)) return;
    template.sections.forEach((section) => {
      section.items.forEach((item) => {
        if (item.id === "5.1" && /concrete grade/i.test(item.item || "")) {
          item.criteria = UPDATED_CONCRETE_GRADE_CRITERIA;
        }
      });
    });
    const postConcretingSection = template.sections.find(
      (section) => section.id === "6-post-concreting-and-foundation-finish" || /^6\./.test(section.title || "")
    );
    if (!postConcretingSection) return;
    const existingCheckpoint = postConcretingSection.items.find((item) => item.id === FOUNDATION_VOLUME_CHECKPOINT.id);
    if (existingCheckpoint) {
      Object.assign(existingCheckpoint, FOUNDATION_VOLUME_CHECKPOINT);
      return;
    }
    postConcretingSection.items.push({ ...FOUNDATION_VOLUME_CHECKPOINT });
  }

  function applyRelatedPtwPhotoMigration(template) {
    const activity = RELATED_PTW_ACTIVITY_BY_TEMPLATE[template.id];
    if (!activity) return;
    const requirement = {
      id: RELATED_PTW_PHOTO_REQUIREMENT_ID,
      title: "Permit to Work (PTW) Documents",
      requirement: `The latest two ${activity} PTWs from this Indus ID's Drive folder are shown below with their unique PTW Numbers and front-page previews. Use the field capture option if a PTW is missing or needs replacement.`,
      limit: 2
    };
    const existing = template.photoRequirements.find((photo) => photo.id === requirement.id);
    if (existing) Object.assign(existing, requirement);
    else template.photoRequirements.splice(Math.min(1, template.photoRequirements.length), 0, requirement);
  }

  function applyElectricalEarthingMigration(template) {
    if (template.id !== "tpl-electrical-and-earthing-acceptance-checksheet") return;
    template.photoRequirements = (template.photoRequirements || []).filter((requirement) =>
      requirement.id !== "photo-11-fire-extinguisher"
    );
    const updates = {
      "photo-10-swtch-socket-installation": {
        title: "Photograph 10 - External Switch Socket Installation",
        requirement: "Photograph - 10 (External Switch Socket Installation; should be present outside of the rectifier canopy)"
      },
      "photo-13-gi-strip-terminations": {
        title: "Photograph 13 - GI/AL Earthing Strips terminations",
        requirement: "Photograph - 13 (GI/AL Earthing Strips terminations)"
      },
      "photo-16-gi-strip-routing": {
        title: "Photograph 16 - GI/AL Earthing Strips routing",
        requirement: "Photograph - 16 (GI/AL Earthing Strips routing)"
      }
    };
    template.photoRequirements.forEach((requirement) => {
      const update = updates[requirement.id];
      if (update) Object.assign(requirement, update);
    });
  }

  function applyFirstPhotoInstructionMigration(template) {
    const firstPhoto = template.photoRequirements?.[0];
    if (!firstPhoto) return;
    const label = `${firstPhoto.title || ""} ${firstPhoto.requirement || ""}`.toLowerCase();
    if (!/(in[\s-]*time|start selfie|audit in-time|site readiness)/i.test(label)) return;
    firstPhoto.title = IN_TIME_PHOTO_TITLE;
    firstPhoto.requirement = IN_TIME_PHOTO_REQUIREMENT;
  }

  function applyPtwDayPhotoMigration(template) {
    if (!PTW_DAY_PHOTO_TEMPLATE_IDS.has(template.id)) return;
    const legacyIds = new Set(PTW_DAY_PHOTO_REQUIREMENTS.map((requirement) => requirement.id));
    template.photoRequirements = (template.photoRequirements || []).filter((requirement) => !legacyIds.has(requirement.id));
  }

  function migrateRelatedPtwPhotoEvidence(submission) {
    if (!RELATED_PTW_ACTIVITY_BY_TEMPLATE[submission.templateId] || submission.relatedPtwLegacyEvidenceMigrated) return false;
    const combined = getPhotoEvidence(submission, RELATED_PTW_PHOTO_REQUIREMENT_ID);
    const photos = combined.photos || (combined.photos = []);
    PTW_DAY_PHOTO_REQUIREMENTS.forEach((requirement) => {
      const previous = submission.photoEvidence[requirement.id];
      const legacyNumber = normalizePtwDisplayNumber(previous?.description);
      (previous?.photos || []).forEach((photo) => {
        if (photos.length >= 2) return;
        const ptwNumber = normalizePtwDisplayNumber(photo.ptwNumber || legacyNumber);
        const duplicate = photos.some((existing) =>
          (ptwNumber && normalizePtwDisplayNumber(existing.ptwNumber) === ptwNumber) ||
          (photo.id && existing.id === photo.id)
        );
        if (duplicate) return;
        photos.push({ ...photo, ptwNumber, source: photo.source || "manual" });
      });
      delete submission.photoEvidence[requirement.id];
    });
    submission.relatedPtwLegacyEvidenceMigrated = true;
    return true;
  }

  function standardizeSiteFields(fields) {
    const standardized = STANDARD_SITE_FIELDS.map((field) => deepClone(field));
    const existingIds = new Set(standardized.map((field) => field.id));
    fields.forEach((field) => {
      const label = field.label || "";
      const normalizedLabel = label.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (shouldRemoveOrStandardizeField(normalizedLabel)) return;
      const id = field.id || slugify(label);
      if (existingIds.has(id)) return;
      existingIds.add(id);
      standardized.push({ ...field, id, label });
    });
    return standardized;
  }

  function shouldRemoveOrStandardizeField(label) {
    if (!label) return true;
    if (label.includes("solution type")) return true;
    if (label.includes("indus id") || label.includes("indus site id")) return true;
    if (label.includes("site id") || label.includes("site name")) return true;
    if (label.includes("country") && label.includes("tower height")) return true;
    if (label === "country" || label.includes("country circle") || label.includes("circle name")) return true;
    if (label.includes("site type")) return true;
    if (label.includes("quality audit agency") || label === "quality agency") return true;
    if (label.includes("date of audit") || label.includes("date of inspection")) return true;
    if (label.includes("audit start time") || label.includes("audit end time")) return true;
    if (label.includes("audit engineer") || label.includes("auditer name")) return true;
    if (label.includes("build partner")) return true;
    return false;
  }

  async function renderPrintReport(submission) {
    ensureSubmissionShape(submission);
    const template = submission.templateSnapshot;
    const stats = getStats(submission);
    const metaRows = template.siteFields
      .map((field) => field.type === "personnel"
        ? renderPrintPersonnel(field, submission.meta[field.id])
        : `<div><strong>${escapeHtml(field.label)}:</strong> ${escapeHtml(submission.meta[field.id] || "-")}</div>`)
      .join("");
    const metaHeading = template.siteFieldsHeading
      ? `<h2 class="print-meta-heading">${escapeHtml(template.siteFieldsHeading)}</h2>`
      : "";
    const sectionHtml = template.sections
      .map((section) => {
        if (section.informational) {
          return `
            <section class="print-section print-info-section">
              <h2>${escapeHtml(section.title)}</h2>
              ${section.description ? `<p>${escapeHtml(section.description)}</p>` : ""}
              ${section.prefixLines.length ? `
                <div class="print-prefix-lines">
                  ${section.prefixLines.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
                </div>
              ` : ""}
            </section>
          `;
        }
        if (section.items.some((item) => item.readingCount)) {
          const rows = section.items.map((item) => {
            const response = getItemResponse(submission, item.id);
            const readings = getReadingValues(response, item.readingCount);
            const average = calculateAveragePoint(readings);
            const readingCells = readings.map((value, index) =>
              `<span><strong>R${index + 1}</strong> ${escapeHtml(value || "-")}</span>`
            ).join("");
            return `
              <tr>
                <td>${escapeHtml(item.item)}</td>
                <td><div class="print-reading-values">${readingCells}</div></td>
                <td>${escapeHtml(formatAveragePoint(average) || "-")}</td>
                <td>${escapeHtml(response.curveValue || "-")}</td>
              </tr>
            `;
          }).join("");
          return `
            <section class="print-section">
              <h2>${escapeHtml(section.title)}</h2>
              <table class="print-table print-reading-table">
                <thead><tr><th>Pit / Test Area</th><th>Readings 1-10</th><th>Average Point</th><th>Curve Value</th></tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </section>
          `;
        }
        if (template.boqMode) {
          const totals = getBoqTotals(submission);
          const rfaiExcluded = template.boqFatMode
            ? getRfaiFilledItemsForIndusId(submission).excludedIds
            : new Set();
          const printableItems = rfaiExcluded.size
            ? section.items.filter((item) => !rfaiExcluded.has(String(item.id)))
            : section.items;
          const boqRows = printableItems.map((item) => {
            const response = getItemResponse(submission, item.id);
            const spec = getBoqEffectiveItem(item, response);
            if (item.boqAutoLabour) {
              return `
                <tr class="print-boq-total-row">
                  <td>${escapeHtml(item.id)}</td>
                  <td><strong>${escapeHtml(spec.code)}</strong><br />${escapeHtml(item.item)} (18% of S.No 4–57)</td>
                  <td>18%</td>
                  <td class="print-boq-num">-</td>
                  <td>Auto</td>
                  <td class="print-boq-num">-</td>
                  <td class="print-boq-num">${escapeHtml(formatBoqMoney(totals.labourGrid))}</td>
                </tr>
              `;
            }
            const bpBlocked = Boolean(item.boqBpSuppliedRule && response.boqBpSupplied !== "Yes");
            const hasGrid = !bpBlocked && String(response.boqQtyGrid ?? "").trim() !== "";
            const qtyGrid = hasGrid ? parseBoqNumber(response.boqQtyGrid) : 0;
            const amt = qtyGrid * spec.unitPrice;
            const bpNote = item.boqBpSuppliedRule ? `<br /><em>BP Supplied: ${response.boqBpSupplied === "Yes" ? "Yes" : "No"}</em>` : "";
            return `
              <tr>
                <td>${escapeHtml(item.id)}</td>
                <td>${spec.code ? `<strong>${escapeHtml(spec.code)}</strong><br />` : ""}${escapeHtml(spec.description)}${bpNote}${response.remarks ? `<br /><em>${escapeHtml(response.remarks)}</em>` : ""}</td>
                <td>${escapeHtml(spec.uom)}</td>
                <td class="print-boq-num">${escapeHtml(formatBoqMoney(spec.unitPrice))}</td>
                <td>${escapeHtml(item.boqValidateBy || "-")}</td>
                <td class="print-boq-num">${escapeHtml(hasGrid ? response.boqQtyGrid : "-")}</td>
                <td class="print-boq-num">${escapeHtml(amt ? formatBoqMoney(amt) : "-")}</td>
              </tr>
            `;
          }).join("");
          const additionalItems = template.boqFatMode ? getBoqAdditionalItems(submission) : [];
          const additionalHtml = additionalItems.length ? `
            <h3 class="print-boq-subhead">Additional Line Items</h3>
            <table class="print-table print-boq-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Category &amp; Description</th>
                  <th>UOM</th>
                  <th>Unit Price</th>
                  <th>Validate</th>
                  <th>Qty</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${additionalItems.map((entry, idx) => {
                  const catLabel = BOQ_ADDITIONAL_LABELS[entry.category] || "Additional";
                  const hasQty = String(entry.qty ?? "").trim() !== "";
                  const qty = hasQty ? parseBoqNumber(entry.qty) : 0;
                  const hasPrice = entry.hasPrice !== false && Number(entry.unitPrice) > 0;
                  const amt = hasPrice ? qty * Number(entry.unitPrice) : 0;
                  return `
                    <tr>
                      <td>A${idx + 1}</td>
                      <td><strong>[${escapeHtml(catLabel)}]</strong> ${entry.code ? `<strong>${escapeHtml(entry.code)}</strong><br />` : "<br />"}${escapeHtml(entry.description)}${entry.remarks ? `<br /><em>${escapeHtml(entry.remarks)}</em>` : ""}</td>
                      <td>${escapeHtml(entry.uom || "Each")}</td>
                      <td class="print-boq-num">${escapeHtml(hasPrice ? formatBoqMoney(entry.unitPrice) : "TBD")}</td>
                      <td>${escapeHtml(entry.validateBy || "DE")}</td>
                      <td class="print-boq-num">${escapeHtml(hasQty ? entry.qty : "-")}</td>
                      <td class="print-boq-num">${escapeHtml(hasPrice ? (amt ? formatBoqMoney(amt) : "-") : "TBD")}</td>
                    </tr>
                  `;
                }).join("")}
                <tr class="print-boq-total-row">
                  <td colspan="6"><strong>Additional Line Items Subtotal</strong></td>
                  <td class="print-boq-num">${escapeHtml(formatBoqMoney(totals.additionalTotal))}</td>
                </tr>
              </tbody>
            </table>
          ` : "";
          return `
            <section class="print-section">
              <h2>${escapeHtml(section.title)}</h2>
              <table class="print-table print-boq-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Item Code &amp; Description</th>
                    <th>UOM</th>
                    <th>Unit Price</th>
                    <th>Validate</th>
                    <th>${template.id === "tpl-grid-boq" ? "Qty (Grid)" : "Qty"}</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${boqRows || `<tr><td colspan="7">All standard items were filled under RFAI BOQ.</td></tr>`}
                  ${totals.hasAutoLabour ? `
                    <tr class="print-boq-total-row">
                      <td colspan="6"><strong>Material Cost Subtotal (S.No 4–57)</strong></td>
                      <td class="print-boq-num">${escapeHtml(formatBoqMoney(totals.materialGrid))}</td>
                    </tr>
                    <tr class="print-boq-grand-row">
                      <td colspan="6"><strong>Grand Total (incl. 18% Installation Labour)</strong></td>
                      <td class="print-boq-num">${escapeHtml(formatBoqMoney(totals.grandGrid))}</td>
                    </tr>
                  ` : `
                    <tr class="print-boq-grand-row">
                      <td colspan="6"><strong>${template.boqFatMode && additionalItems.length ? "Standard BOQ Subtotal" : "Total BOQ Amount (UGX)"}</strong></td>
                      <td class="print-boq-num">${escapeHtml(formatBoqMoney(totals.subtotalGrid))}</td>
                    </tr>
                  `}
                </tbody>
              </table>
              ${additionalHtml}
              ${template.boqFatMode && additionalItems.length ? `<table class="print-table print-boq-table" style="margin-top:6px;"><tbody><tr class="print-boq-grand-row"><td colspan="6"><strong>FAT BOQ Grand Total (incl. Priced Additional Items)</strong></td><td class="print-boq-num">${escapeHtml(formatBoqMoney(totals.grandGrid))}</td></tr></tbody></table>` : ""}
            </section>
          `;
        }
        if (template.snagListMode || template.id === "tpl-rfai-snags-checklist") {
          const snagItems = section.items.filter((item) => {
            const response = getItemResponse(submission, item.id);
            return Boolean(
              String(response.description || "").trim() ||
              String(response.remarks || "").trim() ||
              response.status === "Rectified"
            );
          });
          const snagRows = snagItems.length
            ? snagItems.map((item, idx) => {
                const response = getItemResponse(submission, item.id);
                return `
                  <tr>
                    <td>${idx + 1}</td>
                    <td>${escapeHtml(response.description || item.item)}</td>
                    <td>${escapeHtml(response.status || "Pending")}</td>
                    <td>${escapeHtml(response.remarks || "-")}</td>
                  </tr>
                `;
              }).join("")
            : `<tr><td colspan="4">No snags recorded.</td></tr>`;
          return `
            <section class="print-section">
              <h2>${escapeHtml(section.title)}</h2>
              <table class="print-table print-snag-table">
                <thead>
                  <tr><th>S. No.</th><th>Snag Point</th><th>Status</th><th>Remarks</th></tr>
                </thead>
                <tbody>${snagRows}</tbody>
              </table>
            </section>
          `;
        }
        const rows = section.items
          .map((item) => {
            const response = getItemResponse(submission, item.id);
            const remarks = [
              item.descriptionLabel && response.description ? `${item.descriptionLabel}: ${response.description}` : "",
              response.remarks || ""
            ].filter(Boolean).join("\n");
            return `
              <tr>
                <td>${escapeHtml(getCheckpointSerial(template, item))}</td>
                <td><strong>${escapeHtml(item.item)}</strong><br />${escapeHtml(item.criteria)}</td>
                <td>${escapeHtml(item.commentOnly || item.hideStatus ? "-" : response.status || "Pending")}</td>
                ${template.hasRecordedValues ? `<td>${escapeHtml(response.value || "-")}</td>` : ""}
                <td>${escapeHtml(remarks || "-")}</td>
              </tr>
            `;
          })
          .join("");
        return `
          <section class="print-section">
            <h2>${escapeHtml(section.title)}</h2>
            ${section.description ? `<p>${escapeHtml(section.description)}</p>` : ""}
            <table class="print-table ${template.hoto ? "print-hoto-table" : template.hasRecordedValues ? "print-recorded-table" : "print-checkpoint-table"}">
              <thead>
                <tr><th>${template.hoto ? "S. No." : "ID"}</th><th>Checkpoint / Requirement</th><th>Status</th>${template.hasRecordedValues ? "<th>Recorded Value</th>" : ""}<th>Remarks / Actual Value</th></tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </section>
        `;
      })
      .join("");

    const checkpointPhotoHtml = template.hoto
      ? await Promise.all(template.sections.flatMap((section) => section.items)
          .filter((item) => getItemResponse(submission, item.id).photos?.length)
          .map(async (item) => {
            const photos = await Promise.all(getItemResponse(submission, item.id).photos.map(async (photo) => {
              const src = await resolvePhotoSrc(photo);
              return `<div class="print-photo"><div class="photo-image-frame"><img src="${escapeAttr(src)}" alt="Checkpoint ${escapeAttr(getCheckpointSerial(template, item))} evidence photo" /></div></div>`;
            }));
            return `<div class="print-photo-group"><h2>${escapeHtml(getCheckpointSerial(template, item))}. ${escapeHtml(item.item)}</h2><div class="print-photos">${photos.join("")}</div></div>`;
          }))
      : [];
    const photoRequirementHtml = template.photoRequirements?.length
      ? await Promise.all(
          template.photoRequirements.map(async (requirement) => {
            const evidence = getPhotoEvidence(submission, requirement.id);
            if (template.boqMode && (requirement.id === "boq-site-grid-design" || requirement.boqDesign)) {
              const firstPhoto = (evidence.photos || [])[0];
              const src = firstPhoto ? await resolvePhotoSrc(firstPhoto) : "";
              return `
                <div class="print-photo-group print-boq-design-group">
                  <h2>${escapeHtml(requirement.title)}</h2>
                  ${src ? `<div class="photo-image-frame"><img src="${escapeAttr(src)}" alt="Site Grid Design" /></div>` : "<p>No design uploaded.</p>"}
                </div>
              `;
            }
            if (template.boqMode && requirement.id === "boq-sign-build-partner") {
              const firstPhoto = (evidence.photos || [])[0];
              const src = firstPhoto ? await resolvePhotoSrc(firstPhoto) : "";
              const repName = String(submission.meta?.boq_bp_rep_name || "").trim() || "-";
              const repMobile = String(submission.meta?.boq_bp_rep_mobile || "").trim() || "-";
              return `
                <div class="print-photo-group print-boq-sign-group">
                  <h2>${escapeHtml(requirement.title)}</h2>
                  <div class="print-boq-sign-box">
                    <div class="print-boq-sign-meta">
                      <div><strong>Representative Name:</strong> ${escapeHtml(repName)}</div>
                      <div><strong>Mobile Number:</strong> ${escapeHtml(repMobile)}</div>
                    </div>
                    <div class="print-boq-sign-frame">
                      ${src ? `<img src="${escapeAttr(src)}" alt="Build Partner Signature" />` : "<span>No signature</span>"}
                    </div>
                  </div>
                </div>
              `;
            }
            const descriptionHtml = evidence.description?.trim()
              ? `<p><strong>${escapeHtml(requirement.descriptionLabel || "Description")}:</strong> ${escapeHtml(evidence.description)}</p>`
              : "";
            const photos = await Promise.all(
              (evidence.photos || []).map(async (photo) => {
                const src = await resolvePhotoSrc(photo);
                return `
                  <div class="print-photo">
                    <div class="photo-image-frame">
                      <img src="${escapeAttr(src)}" alt="Captured evidence photo" />
                    </div>
                    ${photo.ptwNumber ? `<p class="print-photo-ptw-number"><strong>PTW Number:</strong> ${escapeHtml(photo.ptwNumber)}</p>` : ""}
                  </div>
                `;
              })
            );
            return `
              <div class="print-photo-group">
                <h2>${escapeHtml(requirement.title)}</h2>
                <p>${escapeHtml(requirement.requirement)}</p>
                ${descriptionHtml}
                <div class="print-photos">${photos.join("") || "<p>No photos attached.</p>"}</div>
              </div>
            `;
          })
        )
      : [];
    const photoGroups = [...checkpointPhotoHtml, ...photoRequirementHtml];
    const photoLayoutTwoUp = TEMPLATE_PHOTO_LIMITS[template.id] === 1;
    const photoGroupsHtml = photoLayoutTwoUp
      ? Array.from({ length: Math.ceil(photoGroups.length / 2) }, (_, index) =>
          `<div class="print-photo-row">${photoGroups.slice(index * 2, index * 2 + 2).join("")}</div>`
        ).join("")
      : photoGroups.join("");
    const photoSection = photoGroups.length
      ? `
        <section class="print-section print-photo-documentation ${photoLayoutTwoUp ? "print-photo-two-up" : ""}">
          <h2>${template.boqMode ? "Design & Sign-off" : "Photographic Documentation"}</h2>
          ${photoGroupsHtml}
        </section>
      `
      : "";

    const printSummary = template.photoComplianceDenominator
      ? [
          ["Curing Days Documented", `${stats.daysDocumented}/${stats.total}`],
          ["Photos Submitted", stats.photos],
          ["Curing Compliance", `${stats.compliancePercent.toFixed(1)}%`]
        ]
      : template.id === REBOUND_HAMMER_TEMPLATE_ID
        ? [
            ["Test Areas", stats.total],
            ["Complete", stats.ok],
            ["Awaiting Readings", stats.pending],
            ["Photos", stats.photos]
          ]
        : template.hoto
          ? [
              ["Total Checkpoints", stats.total],
              ["Pass", stats.pass],
              ["Defect", stats.defect],
              ["Fail", stats.fail],
              ["N/A", stats.na],
              ["Pending", stats.pending],
              ["Photos", stats.photos]
            ]
          : PTW_TEMPLATE_CONFIG[template.id]
          ? [
              ["Total", stats.total],
              ["Yes", stats.yes],
              ["No", stats.no],
              ["N/A", stats.na],
              ["Pending", stats.pending],
              ["Photos", stats.photos]
            ]
        : template.boqMode
          ? (stats.boqTotals.hasAutoLabour
              ? [
                  ["Lines Filled", `${stats.ok}/${stats.total}`],
                  ["Material (18% Base)", formatBoqMoney(stats.boqTotals.materialEffective)],
                  ["Installation Labour (18%)", formatBoqMoney(stats.boqTotals.labourEffective)],
                  ["Grand Total", formatBoqMoney(stats.boqTotals.grandEffective)],
                  ["Uploads", stats.photos]
                ]
              : [
                  ["Lines Filled", `${stats.ok}/${stats.total}`],
                  ...(stats.boqTotals.additionalCount ? [["Additional Items", stats.boqTotals.additionalCount]] : []),
                  ["Total Amount (UGX)", formatBoqMoney(stats.boqTotals.grandEffective)],
                  ["Uploads", stats.photos]
                ])
        : (template.id === "tpl-rfai-snags-checklist" || template.snagListMode)
          ? [
              ["Snags Identified", stats.total],
              ["Rectified on Site", stats.rectified],
              ["Pending", stats.pending],
              ["Photos", stats.photos]
            ]
        : [
            ["Total", stats.total],
            ["OK", stats.ok],
            ["Not OK", stats.notOk],
            ...(stats.partial ? [["Partial OK", stats.partial]] : []),
            ["Pending", stats.pending],
            ["Photos", stats.photos]
          ];
    const printSummaryHtml = `
      <div class="print-summary">
        ${printSummary.map(([label, value]) => `<div><strong>${escapeHtml(label)}</strong><br />${escapeHtml(value)}</div>`).join("")}
      </div>
    `;

    els.printRoot.innerHTML = `
      <div class="print-cover">
        <h1>${escapeHtml(template.name)}</h1>
        <div class="print-meta">
          ${template.boqMode ? "" : metaHeading}
          ${metaRows}
          <div><strong>Report Generated:</strong> ${escapeHtml(formatDateTime(new Date().toISOString()))}</div>
          ${template.boqMode ? "" : `<div><strong>Draft Last Updated:</strong> ${escapeHtml(formatDateTime(submission.updatedAt))}</div>`}
        </div>
      </div>
      ${printSummaryHtml}
      ${sectionHtml}
      ${photoSection}
    `;
    await hydratePrintPhotoFrames(els.printRoot);
  }

  async function hydratePrintPhotoFrames(root) {
    const images = Array.from(root.querySelectorAll(".photo-image-frame img"));
    await Promise.all(
      images.map((image) => {
        if (image.complete) {
          updatePhotoFrameOrientation(image);
          return Promise.resolve();
        }
        return new Promise((resolve) => {
          image.addEventListener("load", () => {
            updatePhotoFrameOrientation(image);
            resolve();
          }, { once: true });
          image.addEventListener("error", resolve, { once: true });
        });
      })
    );
  }

  function statusPill(status) {
    const statusClasses = {
      OK: "status-ok",
      Pass: "status-ok",
      Rectified: "status-ok",
      "Not OK": "status-not-ok",
      Defect: "status-not-ok",
      Fail: "status-not-ok",
      "Partial OK": "status-partial",
      "N/A": "status-na"
    };
    const className = statusClasses[status] || "status-pending";
    return `<span class="status-pill ${className}">${escapeHtml(status || "Pending")}</span>`;
  }

  function formatDateTime(value) {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  function formatPhotoStampDateTime(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(date);
  }

  function formatPhotoCoordinates(location) {
    const latitude = Number(location?.latitude);
    const longitude = Number(location?.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return "";
    return `Lat ${latitude.toFixed(6)}, Long ${longitude.toFixed(6)}`;
  }

  function renderPrintPersonnel(field, value) {
    const people = normalizePersonnelRows(value);
    const filledPeople = people.filter((person) =>
      [person.name, person.trained, person.trainingName, person.certificateNumber].some((item) => item.trim())
    );
    const legacyDetails = people.map((person) => person.legacyDetails).filter(Boolean).join("\n");
    if (!filledPeople.length && !legacyDetails) {
      return `<div><strong>${escapeHtml(field.label)}:</strong> -</div>`;
    }
    const rows = filledPeople.map((person) => `
      <tr>
        <td>${escapeHtml(person.name || "-")}</td>
        <td>${escapeHtml(person.trained || "-")}</td>
        <td>${escapeHtml(person.trainingName || "-")}</td>
        <td>${escapeHtml(person.certificateNumber || "-")}</td>
      </tr>
    `).join("");
    return `
      <div class="print-meta-personnel">
        <strong>${escapeHtml(field.label)}:</strong>
        ${filledPeople.length ? `
          <table class="print-personnel-table">
            <thead><tr><th>Name</th><th>Trained</th><th>Training Name</th><th>Training Certificate Number</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        ` : ""}
        ${legacyDetails ? `<p><strong>Previously entered details:</strong> ${escapeHtml(legacyDetails)}</p>` : ""}
      </div>
    `;
  }

  function drawPhotoStamp(context, width, height, capturedAt, location) {
    const lines = [formatPhotoStampDateTime(capturedAt), formatPhotoCoordinates(location)].filter(Boolean);
    if (!lines.length) return;

    const padding = Math.max(10, Math.round(Math.min(width, height) * 0.018));
    const fontSize = Math.max(16, Math.round(Math.min(width, height) * 0.026));
    const lineHeight = Math.round(fontSize * 1.35);
    context.save();
    context.font = `600 ${fontSize}px Arial, sans-serif`;
    const textWidth = Math.max(...lines.map((line) => context.measureText(line).width));
    const boxWidth = Math.min(width - padding * 2, Math.ceil(textWidth) + padding * 2);
    const boxHeight = lineHeight * lines.length + padding * 2;
    const boxX = padding;
    const boxY = height - padding - boxHeight;

    context.fillStyle = "rgba(15, 23, 42, 0.68)";
    context.fillRect(boxX, boxY, boxWidth, boxHeight);
    context.fillStyle = "#ffffff";
    context.textBaseline = "middle";
    lines.forEach((line, index) => {
      context.fillText(line, boxX + padding, boxY + padding + lineHeight * (index + 0.5));
    });
    context.restore();
  }

  function refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  function requestPersistentStorage() {
    if (!navigator.storage?.persist) return;
    navigator.storage.persist().catch(() => {});
  }

  function toast(message, duration = 3200) {
    const oldToast = document.querySelector(".toast");
    if (oldToast) oldToast.remove();
    const element = document.createElement("div");
    element.className = "toast";
    element.textContent = message;
    Object.assign(element.style, {
      position: "fixed",
      right: "18px",
      bottom: "18px",
      padding: "12px 14px",
      background: "#17202a",
      color: "#fff",
      borderRadius: "8px",
      boxShadow: "0 10px 30px rgba(15,23,42,.18)",
      zIndex: 1000
    });
    document.body.appendChild(element);
    setTimeout(() => element.remove(), duration);
  }

  function downloadJson(value, filename) {
    const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportSubmissionExcel(submission) {
    if (!window.XLSX) {
      toast("Excel export is unavailable. Check your internet connection and reload the app.");
      return;
    }
    ensureSubmissionShape(submission);
    const template = submission.templateSnapshot;
    const stats = getStats(submission);
    const workbook = window.XLSX.utils.book_new();
    const summaryRows = [
      ["Checklist", template.name],
      ["Report Title", getReportDisplayTitle(submission)],
      ["Generated", new Date().toISOString()],
      ...template.siteFields.map((field) => [field.label, submission.meta[field.id] || ""]),
      ["Total Checkpoints", stats.total],
      ...(template.hoto
        ? [["Pass", stats.pass], ["Defect", stats.defect], ["Fail", stats.fail], ["N/A", stats.na]]
        : [["OK", stats.ok], ["Not OK", stats.notOk], ["N/A", stats.na]]),
      ["Pending", stats.pending],
      ["Photos", stats.photos]
    ];
    const checkpointRows = [[
      "Section", template.hoto ? "S. No." : "Checkpoint ID", "Checkpoint", "Acceptance Criteria", "Mandatory", "Condition",
      "Recorded Value", "Status", "Remarks", "Photo Count"
    ]];
    const photoRows = [["Photo Point", template.hoto ? "S. No." : "Checkpoint ID", "Captured At", "Latitude", "Longitude", "Upload Status"]];

    template.sections.forEach((section) => {
      section.items.forEach((item) => {
        const response = getItemResponse(submission, item.id);
        checkpointRows.push([
          section.title,
          getCheckpointSerial(template, item),
          item.item,
          item.criteria,
          item.mandatory ? "Yes" : "No",
          item.condition,
          response.value || "",
          response.status || "Pending",
          [response.description, response.remarks].filter(Boolean).join("\n"),
          response.photos?.length || 0
        ]);
        (response.photos || []).forEach((photo) => photoRows.push([
          item.item,
          getCheckpointSerial(template, item),
          photo.capturedAt || "",
          photo.location?.latitude ?? "",
          photo.location?.longitude ?? "",
          "Uploaded"
        ]));
      });
    });
    (template.photoRequirements || []).forEach((requirement) => {
      const photos = getPhotoEvidence(submission, requirement.id).photos || [];
      if (!photos.length) photoRows.push([requirement.title, "", "", "", "", "Not uploaded"]);
      photos.forEach((photo) => photoRows.push([
        requirement.title,
        "",
        photo.capturedAt || "",
        photo.location?.latitude ?? "",
        photo.location?.longitude ?? "",
        "Uploaded"
      ]));
    });

    window.XLSX.utils.book_append_sheet(workbook, window.XLSX.utils.aoa_to_sheet(summaryRows), "Audit Summary");
    window.XLSX.utils.book_append_sheet(workbook, window.XLSX.utils.aoa_to_sheet(checkpointRows), "Checkpoints");
    window.XLSX.utils.book_append_sheet(workbook, window.XLSX.utils.aoa_to_sheet(photoRows), "Photo Evidence");
    const fileName = `${getReportFilenameBase(submission)}.xlsx`;
    window.XLSX.writeFile(workbook, fileName);
  }

  function uid(prefix) {
    const random = window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    return `${prefix}-${random}`;
  }

  function slugify(value) {
    return String(value || "item")
      .trim()
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72);
  }

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }
})();
