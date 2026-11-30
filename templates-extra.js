(function () {
  const rfaiStatuses = ["Pending", "OK", "Not OK", "Partial OK", "N/A"];
  const fields = [
    { id: "opco_id", label: "Opco ID", type: "text" },
    { id: "installation_environment", label: "Installation Environment", type: "select", options: ["Indoor", "Outdoor"] },
    { id: "tower_type", label: "Tower Type", type: "select", options: ["GBT", "GBM", "RTT", "RTP"] }
  ];
  const makeItems = (rows, inputLabel, statusOptions) =>
    rows.map(([id, item, criteria]) => ({
      id,
      item,
      criteria,
      inputLabel,
      ...(statusOptions ? { statusOptions } : {})
    }));
  const makePhotos = (rows) => rows.map(([id, title, requirement]) => ({ id, title, requirement }));
  const sitePhotoRequirements = [
    ["site-view-angle-1", "Site View - Angle 1", "Capture a full view of the site from angle 1."],
    ["site-view-angle-2", "Site View - Angle 2", "Capture a full view of the site from angle 2."],
    ["complete-tower-view", "Complete Tower View", "Capture the complete tower view."],
    ["dg-set", "DG Set", "Capture the DG set."],
    ["rectifier", "Rectifier", "Capture the rectifier."],
    ["dcdb", "DCDB", "Capture the DCDB."],
    ["mccb-spd", "MCCB + SPD", "Capture the MCCB and SPD."],
    ["earthing-value", "Earthing Value", "Capture the earth resistance value."],
    ["bts-foundation", "BTS Foundation", "Capture the BTS foundation."],
    ["tower-foundation", "Tower Foundation", "Capture the tower foundation."]
  ];

  window.CHECKSHEET_TEMPLATES.push(
    {
      id: "tpl-rfai-checklist",
      name: "RFAI Checklist",
      revision: "Embedded",
      source: "-1Checklist.xlsx - RFAI Checklist",
      photoLimit: 1,
      siteFields: fields,
      sections: [
        {
          id: "rfai-site-checks",
          title: "RFAI Site Checks",
          description: "Select OK, Not OK, Partial OK, or N/A. Use remarks to explain partial verification.",
          items: makeItems(
            [
              ["1", "External Alarms", "All external alarms are extended, connected, and validated."],
              ["2", "Lightning Arrester Connection", "Lightning arrester is installed over the insulator and connected to the earth pit using a 70 sq.mm earthing cable."],
              ["3", "Earthing Terminations", "All earthing terminations are completed as per the approved layout/design."],
              ["4", "Electrical Cable Routing", "All electrical cables are laid and terminated according to the approved layout."],
              ["5", "Cable Thimbles and Terminations", "All earthing and electrical cables are properly thimbled and terminated."],
              ["6", "Earth Pit Installation", "Earth pits are installed correctly and in accordance with standards."],
              ["7", "Earth Resistance", "Earth resistance value of all earth pits is less than 5 Ohms."],
              ["8", "Tower Nuts and Bolts", "All tower nuts and bolts are tightened to the required torque values and verified."],
              ["9", "Tower Verticality", "Tower verticality has been checked and verified."],
              ["10", "Power Socket", "Power socket is installed near the DCDB stand."],
              ["11", "Cable Dressing and Protection", "All cables are properly routed, dressed, and protected."],
              ["12", "DG Automation Integration", "DG (Diesel Generator) is integrated with the automation system and functioning properly."],
              ["13", "DG Leakage", "No fuel or oil leakage is observed inside the DG set."],
              ["14", "Rectifier Operation", "All rectifiers are operational and functioning properly."],
              ["15", "Remote Monitoring System", "RMS (Remote Monitoring System) is connected and working properly."],
              ["16", "Signage Boards", "All required signage boards are installed."],
              ["17", "Security Light", "Security light is installed and functioning properly."],
              ["18", "Boundary Wall and Gate", "Boundary wall and gate are completed and in acceptable condition."]
            ],
            "Remarks",
            rfaiStatuses
          )
        }
      ],
      photoRequirements: [
        { id: "rfai-in-time-safety", title: "In-Time Photo & Site Safety", requirement: "Capture the audit engineer at the site and show the site safety conditions at the audit start." },
        ...makePhotos(sitePhotoRequirements)
      ]
    },
    {
      id: "tpl-rfai-document-checklist",
      name: "RFAI Document Checklist",
      revision: "Embedded",
      source: "-1Checklist.xlsx - Document Checklist",
      siteFields: fields,
      sections: [
        {
          id: "rfai-document-submissions",
          title: "Document Submissions",
          description: "Mark OK when submitted, Pending while awaiting submission, Not OK if missing or incomplete, or N/A when not applicable.",
          items: makeItems(
            [
              ["1", "SBC Report", "Responsible: Build Partner. Stage: C2 Stage."],
              ["2", "Site Drawing", "Responsible: Build Partner. Stage: C2 Stage."],
              ["3", "C2 Checklist", "Responsible: QA. Stage: C2 Stage."],
              ["4", "C3 Checklist", "Responsible: Build Partner. Stage: RFAI Offerance Stage."],
              ["5", "14 Days Curing Report", "Responsible: Build Partner. Stage: RFAI Offerance Stage."],
              ["6", "CTR Report - 7 & 28 Days", "Responsible: Build Partner. Stage: RFAI Offerance Stage."],
              ["7", "Verticality Report", "Responsible: Build Partner. Stage: RFAI Offerance Stage."],
              ["8", "T1 Checklist", "Responsible: QA. Stage: RFAI Stage."],
              ["9", "SMPS Checklist", "Responsible: QA. Stage: RFAI Stage."],
              ["10", "Electrical & Earthing Checklist", "Responsible: QA. Stage: RFAI Stage."],
              ["11", "BB Checklist", "Responsible: QA. Stage: RFAI Stage."],
              ["12", "ATS/SPS Checklist", "Responsible: QA. Stage: RFAI Stage."],
              ["13", "DG Checklist", "Responsible: QA. Stage: RFAI Stage."],
              ["14", "Grid/EB Checklist", "Responsible: QA. Stage: RFAI/FAT Stage."],
              ["15", "Inventory Checklist", "Responsible: QA. Stage: RFAI Stage."]
            ],
            "Submission Remarks"
          )
        }
      ],
      photoRequirements: []
    },
    {
      id: "tpl-rfai-snags-checklist",
      name: "RFAI Snags Checklist",
      revision: "Embedded",
      source: "-1Checklist.xlsx - Snags Checklist",
      photoLimit: 1,
      siteFields: [...fields, { id: "partner_supervisor", label: "Partner Supervisor Name", type: "text" }],
      sections: [
        {
          id: "snag-register",
          title: "Snag Register",
          description: "Enter each snag and its location in the description field. Mark unused rows N/A. Keep status Pending until rectified, then mark OK.",
          items: makeItems(
            Array.from({ length: 15 }, (_, index) => [
              String(index + 1),
              `Snag ${index + 1}`,
              "Write the snag description and exact location in the field below. Use N/A for unused rows."
            ]),
            "Rectification / Closure Remarks"
          )
          .map((item) => ({ ...item, descriptionLabel: "Snag Description" }))
        }
      ],
      photoRequirements: [
        { id: "snags-in-time-safety", title: "In-Time Photo & Site Safety", requirement: "Capture the auditor at the site and show site safety conditions at inspection start." },
        ...Array.from({ length: 10 }, (_, index) => ({
          id: `snag-defect-${index + 1}`,
          title: `Defect ${index + 1} Photo`,
          requirement: "Capture the defect and enough surrounding area to identify its location and condition.",
          descriptionLabel: "Defect Description"
        }))
      ]
    },
    {
      id: "tpl-rebound-hammer-checklist",
      name: "Rebound Hammer Checklist",
      revision: "Embedded",
      source: "Rebound Hammer Checklist.xlsx - Rebound Hammer",
      siteFieldsMode: "exact",
      photoLimit: 1,
      siteFields: [
        { id: "indus_id", label: "Indus ID", type: "text", required: true },
        {
          id: "site_name",
          label: "Site Name",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["site_name", "site_id_name"]
        },
        { id: "inspection_date", label: "Date of Inspection", type: "date", readOnly: true },
        {
          id: "opco_id",
          label: "Opco ID",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["opco_id", "opco-site-id", "opco_site_id"]
        },
        {
          id: "build_partner",
          label: "Build Partner Name",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["build_partner", "build_partner_name"]
        },
        {
          id: "partner_supervisor",
          label: "Build Partner Supervisor Name",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["partner_supervisor", "supervisor", "site_contact"]
        },
        {
          id: "quality_agency",
          label: "Quality Audit Agency",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["quality_agency", "quality_audit_agency"]
        },
        {
          id: "audit_engineer",
          label: "Quality Engineer Name",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["audit_engineer", "quality_engineer_name", "auditor"]
        }
      ],
      sections: [
        {
          id: "foundation-rebound-readings",
          title: "Foundation Rebound Readings",
          items: [1, 2, 3].map((leg) => ({
          id: String(leg),
          item: `Foundation Leg ${leg}`,
          criteria: "Enter the ten rebound hammer readings for this foundation leg.",
          readingCount: 10,
          averageLabel: "Average Point",
          curveValueLabel: "Curve Value (from graph)"
          }))
        }
      ],
      photoRequirements: [
        ...[1, 2, 3].flatMap((pit) => [1, 2].map((reading) => ({
          id: `pit-${pit}-reading-${reading}`,
          title: `Pit ${pit} (Reading ${reading}) Photo`,
          requirement: `Capture the rebound hammer test at Pit ${pit}, Reading ${reading}.`,
          limit: 1
        }))),
        {
          id: "rebound-hammer-curve-graph",
          title: "Rebound Hammer Curve/Graph Photo",
          requirement: "Capture the curve or graph used to determine the curve values.",
          limit: 1
        }
      ]
    },
    {
      id: "tpl-curing-checklist",
      name: "Curing Compliance Checklist",
      revision: "Embedded",
      source: "Curing.xlsx - Curing Compliance",
      siteFieldsMode: "exact",
      photoLimit: 1,
      photoComplianceDenominator: 14,
      siteFields: [
        { id: "indus_id", label: "Indus ID", type: "text", required: true },
        {
          id: "site_name",
          label: "Site Name",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["site_name", "site_id_name"]
        },
        { id: "inspection_date", label: "Date of Inspection", type: "date", readOnly: true },
        {
          id: "opco_id",
          label: "Opco ID",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["opco_id", "opco-site-id", "opco_site_id"]
        },
        {
          id: "build_partner",
          label: "Build Partner Name",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["build_partner", "build_partner_name"]
        },
        {
          id: "partner_supervisor",
          label: "Build Partner Supervisor Name",
          type: "text",
          readOnly: true,
          autoFillFromPrevious: ["partner_supervisor", "supervisor", "site_contact"]
        }
      ],
      sections: [],
      photoRequirements: Array.from({ length: 14 }, (_, index) => ({
        id: `curing-day-${index + 1}`,
        title: `Day ${index + 1} Curing Photo`,
        requirement: `Attach the curing photograph for Day ${index + 1}.`,
        limit: 1
      }))
    },
    {
      id: "tpl-site-kickoff-form-indus-infra-uganda",
      name: "Site Kick Off Form Indus Infra Uganda Limited",
      revision: "Draft 18.10.2026",
      source: "Site Kick Off Form Indus Infra Uganda Limited_Draft_18.10.2026.docx",
      siteFieldsMode: "exact",
      photoLimit: 1,
      siteFields: [
        { id: "kickoff_date", label: "Date of Site Kick Off", type: "date" },
        { id: "indus_site_id", label: "Indus Site ID", type: "text" },
        { id: "airtel_site_id", label: "Airtel Site ID", type: "text" },
        { id: "site_name", label: "Site Name", type: "text" },
        { id: "vendor_name", label: "Vendor Name", type: "text" },
        { id: "site_type", label: "Site Type (GF/RT)", type: "select", options: ["GF", "RT"] },
        { id: "approved_sp_latitude", label: "Approved SP Latitude", type: "text" },
        { id: "approved_sp_longitude", label: "Approved SP Longitude", type: "text" },
        { id: "actual_site_latitude", label: "Actual Site Latitude", type: "text" },
        { id: "actual_site_longitude", label: "Actual Site Longitude", type: "text" },
        { id: "site_location_correct", label: "Site Location Correct: GPS aligned with Drawings and SP?", type: "select", options: ["Yes", "No"] },
        { id: "leased_space", label: "Leased Space", type: "text" },
        { id: "vendor_representative_name", label: "Vendor Representative Name", type: "text" },
        { id: "vendor_representative_contact", label: "Vendor Representative Contact", type: "tel" },
        { id: "indus_representative_name", label: "Indus Representative Name", type: "text" },
        { id: "indus_representative_contact", label: "Indus Representative Contact", type: "tel" },
        { id: "ppe_sets", label: "PPE for Site Activities (Number of Sets)", type: "number" },
        { id: "general_site_comments", label: "General Site Comments", type: "textarea" }
      ],
      sections: [
        {
          id: "constructability",
          title: "Constructability",
          items: makeItems([
            ["constructability-approved-drawings", "Approved Construction Drawings (CDs):", ""],
            ["constructability-geotechnical-report", "Geotechnical Report / Soil Test Report:", ""],
            ["constructability-boundaries-orientation", "Site Boundaries and Orientation per CDs:", ""],
            ["constructability-setbacks-easements", "Setbacks and easements per CDs:", ""],
            ["constructability-no-modifications", "Site can be constructed as shown on the CDs without Modifications:", ""],
            ["constructability-establishment-sketch", "Site Establishment Sketch:", ""],
            ["constructability-land-surveyor", "Land Surveyor required:", ""],
            ["constructability-comments", "Constructability Comments:", ""]
          ], "Details / Comments", ["Pending", "OK", "Not OK", "N/A"])
        },
        {
          id: "documents-verification",
          title: "Documents Verification",
          items: makeItems([
            ["documents-approved-sp", "Approved SP:", ""],
            ["documents-lease-agreement", "Lease Agreement:", ""],
            ["documents-build-permit", "Build permit:", ""],
            ["documents-caa-permit", "Civil Aviation Authority (CAA) Permit:", ""],
            ["documents-eia-permit", "Environmental Impact Assessment (EIA) Permit:", ""],
            ["documents-nema-tor-certificate", "NEMA TOR / Certificate:", ""],
            ["documents-landlord-rental-pop", "Landlord Rental Payment POP:", ""],
            ["documents-fire-permit", "Fire Permit:", ""],
            ["documents-emergency-equipment-signage", "Emergency Equipment and Signage:", ""],
            ["documents-certificates-of-competency", "Certificates of Competency: Elect., Civil, Riggers, First Aid", ""],
            ["documents-schedule-of-works", "Agreed Schedule of Works (PIP):", ""],
            ["documents-site-logbook-daily-diary", "Site Logbook, Daily Diary:", ""],
            ["documents-verification-comments", "Document Verification Comments:", ""]
          ], "Details / Comments", ["Pending", "OK", "Not OK", "N/A"])
        },
        {
          id: "site-access",
          title: "Site Access",
          items: makeItems([
            ["access-landlord-present", "Landlord Present on Site:", ""],
            ["access-landlord-name", "Landlord Name:", ""],
            ["access-notice-required", "Notice for access required:", ""],
            ["access-days", "Access days:", ""],
            ["access-hours", "Access hours:", ""],
            ["access-primary-contact-name", "Access Primary Contact Name:", ""],
            ["access-primary-contact-number", "Access Primary Contact Number:", ""],
            ["access-primary-contact-email", "Access Primary Contact Email Address:", ""],
            ["access-alternate-contact-name", "Access Alternate Contact Name:", ""],
            ["access-alternate-contact-number", "Access Alternate Contact Number:", ""],
            ["access-alternate-contact-email", "Access Alternate Contact Email Address:", ""],
            ["access-comments", "Site Access Comments:", ""]
          ], "Details / Comments", ["Pending", "OK", "Not OK", "N/A"])
        },
        {
          id: "start-work",
          title: "Start Work",
          items: makeItems([
            ["start-work-levelling-equipment", "Equipment for Levelling and Setting Out:", ""],
            ["start-work-datum-benchmark", "Datum / Benchmark validated:", ""],
            ["start-work-potable-water", "Potable water on site:", ""],
            ["start-work-material-storage", "Storage facilities for building materials:", ""],
            ["start-work-security-guard", "Security guard on site:", ""],
            ["start-work-comments", "Start Work Comments:", ""],
            ["start-work-toilet-washing", "Toilet and washing facilities available on site:", ""],
            ["start-work-general-observations", "General Observations and Comments:", ""]
          ], "Details / Comments", ["Pending", "OK", "Not OK", "N/A"])
        }
      ],
      photoRequirements: makePhotos([
        ["kickoff-safety-toolbox-talk", "Health and Safety Toolbox talk Photo", "Capture the Health and Safety Toolbox talk photo."],
        ["kickoff-gps-coordinates", "GPS Co-Ordinates photo", "Capture the GPS Co-Ordinates photo."],
        ["kickoff-site-establishment-sketch", "Site Establishment Sketch Photo", "Capture the Site Establishment Sketch Photo."],
        ["kickoff-site-entrance", "Site Entrance Photo", "Capture the Site Entrance Photo."],
        ["kickoff-general-site-north", "General Site Photos (Northern Direction)", "Capture the general site view from the northern direction."],
        ["kickoff-general-site-east", "General Site Photos (Eastern Direction)", "Capture the general site view from the eastern direction."],
        ["kickoff-general-site-south", "General Site Photos (Southern Direction)", "Capture the general site view from the southern direction."],
        ["kickoff-general-site-west", "General Site Photos (Western Direction)", "Capture the general site view from the western direction."],
        ["kickoff-levelling-equipment", "Equipment for Levelling", "Capture the equipment for levelling."],
        ["kickoff-datum-benchmark", "Datum / Benchmark Photo", "Capture the datum / benchmark."],
        ["kickoff-setting-out-north", "Setting Out Photo (Northern Side) - 0° and 360°", "Capture the setting out on the northern side at 0° and 360°."],
        ["kickoff-setting-out-east", "Setting Out Photo (Eastern Side) - 90°", "Capture the setting out on the eastern side at 90°."],
        ["kickoff-setting-out-south", "Setting Out Photo (Southern Side) - 180°", "Capture the setting out on the southern side at 180°."],
        ["kickoff-setting-out-west", "Setting Out Photo (Western Side) - 270°", "Capture the setting out on the western side at 270°."],
        ["kickoff-tower-leg-setback-north", "Setback from tower legs Photo (Northern Side) - 0° and 360°", "Capture the setback from the northern tower legs at 0° and 360°."],
        ["kickoff-tower-leg-setback-east", "Setback from tower legs Photo (Eastern Side) - 90°", "Capture the setback from the eastern tower legs at 90°."],
        ["kickoff-tower-leg-setback-south", "Setback from tower legs Photo (Southern Side) - 180°", "Capture the setback from the southern tower legs at 180°."],
        ["kickoff-tower-leg-setback-west", "Setback from tower legs Photo (Western Side) - 270°", "Capture the setback from the western tower legs at 270°."]
      ])
    }
  );
})();
