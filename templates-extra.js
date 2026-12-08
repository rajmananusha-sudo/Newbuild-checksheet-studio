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
  const ptwStatuses = ["Pending", "Yes", "No", "N/A"];
  const makePtwItems = (rows, inputLabel = "Remarks") => makeItems(rows, inputLabel, ptwStatuses);
  const makePtwSiteFields = (fields) => [
    { id: "indus_id", label: "Indus ID", type: "text", required: true },
    { id: "activity_type", label: "Type of Activity", type: "text", readOnly: true },
    { id: "tsp_name", label: "Partner/TSP Name", type: "text", required: true },
    { id: "ptw_number", label: "PTW Number (Auto-generated)", type: "text", required: true, readOnly: true },
    ...fields
  ];
  const makeTrainingCertificatePhotos = (prefix) => Array.from({ length: 6 }, (_, index) => ({
    id: `${prefix}-training-certificate-${index + 1}`,
    title: `Training Certificate Photo ${index + 1}`,
    requirement: "Upload a clear photo of the training certificate for a person who will perform this work.",
    descriptionLabel: "Worker Name",
    limit: 1
  }));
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
    },
    {
      id: "tpl-ptw-height",
      name: "Height Work Permit (For Group Working Only)",
      revision: "Release Date 02/09/2011",
      source: "Height PTW.pdf - ITL / Corp / ESH / F / 00 / HWP",
      siteFieldsMode: "exact",
      photoLimit: 1,
      siteFieldsHeading: "Section 1: To be filled by Contractor / Permit Raiser | ITL / Corp / ESH / F / 00 / HWP | Release Date 02/09/2011",
      siteFields: makePtwSiteFields([
        { id: "circle", label: "Circle", type: "text" },
        { id: "cluster", label: "Cluster", type: "text" },
        { id: "work_location", label: "Location of Work", type: "text" },
        { id: "contractor_company", label: "Contractor Company Name", type: "text" },
        { id: "company_name", label: "Company", type: "text" },
        { id: "manager_name", label: "Manager Name", type: "text" },
        { id: "contact_number", label: "Contact No.", type: "tel" },
        {
          id: "work_activity",
          label: "Description of Work to be Undertaken",
          type: "select",
          options: ["Tower Erection", "Tower Dismantling", "Working on Tower", "Working on Unprotected Roof", "Working on Parapet Wall", "Others"]
        },
        { id: "other_work_activity", label: "Other Work Activity Details", type: "text" },
        { id: "work_description", label: "Work Description", type: "textarea" },
        { id: "assigned_persons", label: "Persons Assigned to Task (must be trained in working at heights) - Name / Trained Yes-No (8 entries)", type: "textarea" }
      ]),
      sections: [
        {
          id: "height-permit-issuer",
          title: "Section 2: To be Filled by Permit Issuer",
          items: makePtwItems([
            ["height-issuer-declaration", "Permit Issuer Declaration", "I hereby declare that the person identified on this permit is authorized to carry out the work at height subject to the terms and conditions of this permit."],
            ["height-permit-period", "Permit Period", "Permit is valid for 7 days only. Record the date and time from which the permit is valid (the source form shows 5 PM)."],
            ["height-issuer-details", "Details of Permit Issuer", "Record the Permit Issuer Name and Contact."],
            ["height-cluster-manager", "Cluster Manager", "Record Cluster Manager Sign / Name."]
          ], "Date / Time / Name / Contact / Signature")
        },
        {
          id: "height-power-lines",
          title: "Section 3: Power Lines",
          description: "To be checked by Permit Authorizer.",
          items: makePtwItems([
            ["height-power-lines-clear", "Power Lines", "Area must be clear of power lines or power lines must be de-energized."]
          ])
        },
        {
          id: "height-site-condition",
          title: "Section 3: Site Condition",
          items: makePtwItems([
            ["height-access-adequate", "Access to Work", "Access to work adequate."],
            ["height-housekeeping", "Housekeeping", "Housekeeping acceptable."],
            ["height-vegetation", "Wild Vegetation", "Clear of wild vegetation growth."],
            ["height-nest-bee-hive", "Nest / Bee Hive", "Free from nest, bee hive."],
            ["height-protected-edge", "Protected Building Edge / Parapet Wall / Excavation", "Protected Building Edge / Parapet Wall / Excavation."]
          ])
        },
        {
          id: "height-lifting-tools",
          title: "Section 3: Lifting & Working Tools",
          items: makePtwItems([
            ["height-tools-approved", "Approved / Appropriate Tools", "Approved / appropriate tools."],
            ["height-tools-condition", "Tools in Good Condition", "Tools in good condition."],
            ["height-lifting-tools-inspection", "Lifting Tools Inspection", "Lifting tools inspected by a competent person in the last six months (attach copy of certificate)."]
          ])
        },
        {
          id: "height-ppe",
          title: "Section 3: Personal Protective Equipment",
          description: "The following PPE shall be worn and must be checked for wear and tear.",
          items: makePtwItems([
            ["height-ppe-harness", "Full Body Harness", "Full Body Harness."],
            ["height-ppe-eye", "Eye Protection", "Eye protection."],
            ["height-ppe-hands", "Hand Protection", "Hand protection."],
            ["height-ppe-foot", "Foot Protection", "Foot protection."],
            ["height-ppe-clothing", "Protective Clothing", "Protective clothing."],
            ["height-ppe-helmet", "Safety Helmet", "Safety helmet."],
            ["height-ppe-other", "Other PPE", "Other (please specify)."]
          ])
        },
        {
          id: "height-fall-protection",
          title: "Section 3: Fall Protection",
          items: makePtwItems([
            ["height-double-lanyard", "Double Lanyard Harness", "Double Lanyard Harness."],
            ["height-approved-harness", "Approved Harness", "Approved Harness."],
            ["height-harness-dry", "Harness in Dry Condition", "Harness in dry condition."],
            ["height-harness-complete", "No Part of Harness Missing", "No part of harness missing."],
            ["height-harness-undamaged", "Harness and Parts Undamaged", "Harness and its parts are not damaged / defective."],
            ["height-lanyard-undamaged", "Lanyard Undamaged", "Lanyard not damaged."],
            ["height-harness-inspection", "Harness Inspection", "Harness inspected by a competent person in the last six months."]
          ])
        },
        {
          id: "height-fall-prevention",
          title: "Section 3: Fall Prevention (For RTT & RTP)",
          items: makePtwItems([
            ["height-fall-restraint", "Fall Restraint", "Fall restraint required and available."]
          ])
        },
        {
          id: "height-movement-restriction",
          title: "Section 3: Restriction of Movement",
          items: makePtwItems([
            ["height-barricades-under-tower", "Barricades Under Tower", "Barricades provided to restrict movement under tower."],
            ["height-caution-tape-tower", "Caution Tape Around Tower", "Caution tape provided around tower."],
            ["height-caution-tape-materials", "Caution Tape Around Material Stocking Area", "Caution tape provided around material stocking area."]
          ])
        },
        {
          id: "height-edge-protection",
          title: "Section 3: Edge Protection (For RTT & RTP)",
          items: makePtwItems([
            ["height-edge-barricades", "Building Edge Barricades", "Barricades provided along building edges to prevent material falling beyond site."]
          ])
        },
        {
          id: "height-fitness",
          title: "Section 3: Fitness of Personnel",
          items: makePtwItems([
            ["height-no-illness", "Personnel Health", "Personnel not suffering from illness including cough / cold."],
            ["height-no-alcohol-medication", "Alcohol / Heavy Medication", "Personnel not under influence of alcohol / heavy medication."],
            ["height-no-religious-fast", "Religious Fast (Tower Work Only)", "Personnel not on religious fast (for tower work only)."]
          ])
        },
        {
          id: "height-competence",
          title: "Section 3: Competence of Personnel",
          items: makePtwItems([
            ["height-personnel-trained", "Personnel Trained and Experienced", "Personnel are trained and experienced in height work. Each person should be able to demonstrate: (a) PPEs required and their use; (b) wearing of PPEs; (c) knowledge of hazards and safe work method associated with work."]
          ])
        },
        {
          id: "height-toolbox-talk",
          title: "Section 3: Tool Box Safety Talk",
          items: makePtwItems([
            ["height-tbt-dos-donts", "Do's & Don'ts", "Do's & Don'ts."],
            ["height-tbt-general-guidelines", "General Safety Guidelines", "General Safety Guidelines."],
            ["height-tbt-ppe", "PPEs", "PPEs."]
          ])
        },
        {
          id: "height-precautions",
          title: "Section 3: Precautions",
          description: "The following precautions have been implemented:",
          items: makePtwItems([
            ["height-warning-sign", "Warning Notice & Safety Sign", "Warning notice and safety sign provided."],
            ["height-emergency-first-aid", "Emergency Contact Numbers & First Aid Box", "Emergency contact numbers and First Aid box."],
            ["height-barricades-position", "Barricades", "Barricades in position."],
            ["height-special-precautions", "Special Precautions", "Record special precautions (a) First Aid Trained Person; (b) ______; (c) ______; (d) ______."]
          ])
        },
        {
          id: "height-release-authorization",
          title: "Section 4: Permit Release and Authorization (To be Filled by Permit Authorizer)",
          items: makePtwItems([
            ["height-vendor-release", "Vendor Supervisor / Manager Declaration", "I hereby declare that work will be carried out in safe condition only, and all precautions provided above will be fully observed all time. Record Vendor Supervisor / Manager name and signature."],
            ["height-indus-authorization", "Indus Manager / Supervisor Authorization", "The work at height described above is in my opinion in a safe condition for the work to be done, provided that the precautions above are fully observed all time. Record Indus Manager / Supervisor name and signature."]
          ], "Name / Signature")
        },
        {
          id: "height-daily-certification",
          title: "Section 5: Certification (To be Filled Daily by Vendor Site Supervisor)",
          description: "I agree to work within the conditions indicated on this permit and accept the responsibility as the person directly in charge of the work. I declare that all work at height will be carried out in accordance with the requirements of this Work Permit System.",
          items: makePtwItems([
            ["height-certification-day-1", "Daily Certification Entry 1", "Record Date, Name and Signature."],
            ["height-certification-day-2", "Daily Certification Entry 2", "Record Date, Name and Signature."]
          ], "Date / Name / Signature")
        },
        {
          id: "height-inspection-compliance",
          title: "Section 6: Inspection / Compliance",
          description: "To be completed by the person inspecting the site / auditing permit compliance. I have checked the permit compliance and found (tick the appropriate box):",
          items: makePtwItems([
            ["height-compliance-fulfilled", "Permit Conditions and Requirements Fulfilled", "Permit conditions and requirements are fulfilled. Record inspector Name, Sign and Date."],
            ["height-compliance-violated", "Permit Conditions Violated / Work Stopped", "Permit conditions and requirements are violated; hence I have stopped the work and informed the ESH Manager. Record inspector Name, Sign and Date."]
          ], "Inspector Name / Signature / Date")
        }
      ],
      photoRequirements: makeTrainingCertificatePhotos("ptw-height")
    },
    {
      id: "tpl-ptw-electrical",
      name: "Electrical Work Permit",
      revision: "Source form ITL/Corp/ESH/F/00/EWP",
      source: "PTW ELECTRICAL.pdf",
      siteFieldsMode: "exact",
      photoLimit: 1,
      siteFieldsHeading: "PROCESS FOR WORK PERMIT | Section 1: Electrical Work Permit - ITL/Corp/ESH/F/00/EWP",
      siteFields: makePtwSiteFields([
        { id: "circle", label: "Circle", type: "text" },
        { id: "cluster", label: "Cluster", type: "text" },
        { id: "permit_date", label: "Date", type: "date" },
        { id: "permit_raiser_name", label: "Name of Permit Raiser", type: "text" },
        { id: "contact_number", label: "Contact No.", type: "tel" },
        { id: "company_name", label: "Name of Company", type: "text" },
        { id: "company_category", label: "Company Type", type: "select", options: ["OME", "SME", "TSP", "Other"] },
        { id: "site_name_id", label: "Site Name / ID", type: "text" },
        { id: "work_description", label: "Work to be Done", type: "textarea" },
        { id: "equipment_involved", label: "Name of Equipment(s) Involved", type: "textarea" },
        { id: "authorized_persons", label: "Authorized Persons (Name & Signature)", type: "textarea" },
        { id: "permit_valid_date", label: "Permit Valid for Date", type: "date" },
        { id: "permit_time_from", label: "Permit Time From", type: "time" },
        { id: "permit_time_to", label: "Permit Time To", type: "time" }
      ]),
      sections: [
        {
          id: "electrical-general-conditions",
          title: "Section 2: General Conditions",
          description: "Wherever requirements are not fulfilled, work should not be allowed until the requirements are satisfied by the person working.",
          items: makePtwItems([
            ["electrical-risk-assessed", "1. Risk Associated with Work Assessed", "Is risk associated with work assessed?"],
            ["electrical-risk-communicated", "2. Risk Communicated", "Is risk communicated to all persons?"],
            ["electrical-safe-work-method", "3. Safe Work Method", "Are person(s) made aware of safe work method?"]
          ])
        },
        {
          id: "electrical-tools-equipment",
          title: "Section 2: Tools and Equipment",
          items: makePtwItems([
            ["electrical-approved-tools", "4. Approved Tools", "Are approved tools available and maintained?"],
            ["electrical-equipment-condition", "5. Equipment Condition", "Is equipment used not damaged and maintained well?"],
            ["electrical-cable-condition", "6. Wires / Cables", "Wires / cables not damaged; joints secured properly."],
            ["electrical-approved-power-connection", "7. Power Connection", "Power connection through approved socket / MCB (no naked / unauthorized connection)."],
            ["electrical-equipment-earthing", "8. Equipment / Panel Earthing", "Earthing to Equipment / Panels provided properly."]
          ])
        },
        {
          id: "electrical-isolation",
          title: "Section 2: Power / Equipment Isolation",
          items: makePtwItems([
            ["electrical-equipment-isolated", "9. Equipment / Panel Isolation", "Is Equipment / Panel isolated / disconnected?"],
            ["electrical-isolation-confirmed", "10. Power / Equipment Disconnection Confirmed", "Disconnection / isolation of power or equipment confirmed (e.g. battery disconnected from DG)."],
            ["electrical-danger-tag", "11. Danger Tag / Warning Notice", "Is Danger Tag / Warning Notice provided?"]
          ])
        },
        {
          id: "electrical-ppe",
          title: "Section 2: Personal Protective Equipment",
          items: makePtwItems([
            ["electrical-ppe-available", "12. PPE Available", "PPE available - Electrical Gloves / Safety Goggles / Shoes / Screen."],
            ["electrical-ppe-condition", "13. PPE Condition", "PPEs are in good condition."]
          ])
        },
        {
          id: "electrical-other-safety",
          title: "Section 2: Other Safety Measures",
          items: makePtwItems([
            ["electrical-toolbox-talk", "14. Tool Box Talk", "Tool Box Talk conducted on Do's & Don'ts / PPEs."],
            ["electrical-weather-safe", "15. Weather Condition", "Is weather condition safe to work (rain, storm, etc.)?"],
            ["electrical-special-precaution", "16. Special Precaution", "Record any special precaution."]
          ])
        },
        {
          id: "electrical-acknowledgment",
          title: "Section 2: Acknowledgment",
          items: makePtwItems([
            ["electrical-ack-raiser", "Permit Raiser", "I accept the requirements."],
            ["electrical-ack-authorizer", "Permit Authorizer", "Requirements are fulfilled."],
            ["electrical-ack-compliance", "Permit Compliance", "Record OK / Violation Observed."]
          ], "Signature / Name / Remarks")
        },
        {
          id: "electrical-extension",
          title: "Section 3: Permit Extension",
          items: makePtwItems([
            ["electrical-extension-details", "Permit Extension Details", "Record Reason of Extension, Extended up to (Time), Extended By, and Sign."]
          ], "Reason / Time / Extended By / Signature")
        },
        {
          id: "electrical-handover",
          title: "Section 4: Work Completion and Handover",
          description: "Consideration to be ensured. Record Remarks / Any Incident.",
          items: makePtwItems([
            ["electrical-job-completed", "Job Completed", "Job completed."],
            ["electrical-power-restored", "Equipment / Power Restored", "Equipment / power restored."],
            ["electrical-equipment-operational", "Equipment Made Operational", "Equipment made operational."],
            ["electrical-area-cleared", "Area Cleared", "Area cleared of material and tool."],
            ["electrical-tags-removed", "Tags Removed", "Tags removed."],
            ["electrical-incident", "Any Incident Happened", "Any incident happened (report incident to Permit Issuer)."]
          ], "Remarks / Any Incident")
        },
        {
          id: "electrical-endorsement",
          title: "Section 5: Verification and Endorsement",
          items: makePtwItems([
            ["electrical-endorsement-raiser", "Permit Raiser / Receiver", "Confirmation: Above activities completed."],
            ["electrical-endorsement-certifier", "Permit Certifier", "Confirmation: Above activities completed."],
            ["electrical-endorsement-issuer", "Permit Issuer", "Confirmation: Permit returned and checked."]
          ], "Sign / Date / Confirmation")
        },
        {
          id: "electrical-general-guidelines",
          title: "General Guidelines and Conditions",
          items: makePtwItems([
            ["electrical-guideline-authorized-workers", "1. Authorized and Competent Workers", "Person working must be authorized, trained and competent for electrical work."],
            ["electrical-guideline-one-day", "2. Permit Validity", "Permit shall be valid for one day and for specified time."],
            ["electrical-guideline-extension", "3. Permit Extension", "Permit can be extended for the same day for specified time."],
            ["electrical-guideline-extension-check", "4. Extension Checks", "Extension can be issued after checking the requirements are still valid and being complied with."],
            ["electrical-guideline-authorized-issuers", "5. Authorized Permit Issuers", "Cluster Manager - all electrical activities. Indus Supervisor - equipment servicing / maintenance, DG, AC, PIU, etc."],
            ["electrical-guideline-role-meanings", "6. Meaning of Permit Roles", "Permit Raiser - Person / Vendor intending to execute electrical work. Permit Certifier - Indus Supervisor. When a permit is issued by CM, the CM has to certify the permit at site before execution."],
            ["electrical-guideline-termination", "7. Permit Termination", "Permit shall stand terminated in case of occurrence of incident / injury and safety / permit violations observed."],
            ["electrical-guideline-acceptance", "8. Acceptance", "Acceptance of permit signifies assent of Permit Raiser to comply with requirements, guidelines and conditions of this permit, all time."]
          ])
        }
      ],
      photoRequirements: makeTrainingCertificatePhotos("ptw-electrical")
    },
    {
      id: "tpl-ptw-excavation",
      name: "Excavation, Piling & Other Below Ground Level Work Permit",
      revision: "Release Date 12-6-19",
      source: "PTW New Excavation.pdf - ITL / Corp / ESH / F / 00 / HWP",
      siteFieldsMode: "exact",
      photoLimit: 1,
      siteFieldsHeading: "Section 1: To be filled by Partner / Permit Raiser | ITL / Corp / ESH / F / 00 / HWP | Release Date 12-6-19",
      siteFields: makePtwSiteFields([
        { id: "circle", label: "Circle", type: "text" },
        { id: "cluster", label: "Cluster", type: "text" },
        { id: "work_location", label: "Location of Work", type: "text" },
        { id: "permit_date", label: "Date", type: "date" },
        { id: "start_time", label: "Start Time", type: "time" },
        { id: "end_time", label: "End Time", type: "time" },
        { id: "company_name", label: "Company", type: "text" },
        { id: "manager_name", label: "Manager Name", type: "text" },
        { id: "contact_number", label: "Contact No.", type: "tel" },
        {
          id: "work_activity",
          label: "Description of Work to be Undertaken",
          type: "select",
          options: ["Excavation of pit", "Horizontal Directional Drilling (HDD)", "Piling work", "Trench Excavation", "Other below ground level work"]
        },
        { id: "other_work_activity", label: "Other Work Activity Details", type: "text" },
        { id: "work_description", label: "Additional Work Description", type: "textarea" }
      ]),
      sections: [
        {
          id: "excavation-checklist",
          title: "Section 2: To be Checked by Indus Manager / Engineer",
          description: "12. H) Manual PTW for Excavation / Piling & other underground activities. Manual PTW for all the activities prescribed below: Excavation of pit; Horizontal Directional Drilling (HDD); Pilling work; Trench Excavation. Work permit shall be raised for one day. Work shall be carried out in the presence of supervisor. TSP supervisor will fill the PTW checklist on daily basis, will sign and keep it with himself. Corp or circle Dep or ESH team will randomly ask for 20% signed sheets to cross check the details on daily basis for sites where civil work is in progress. Quality engineer, FSE, CM, ZH or Deployment team mate who ever will visit the site during civil stage will validate the same and share if any discrepancies are observed.",
          items: makePtwItems([
            ["excavation-1", "1. Depth of Excavation", "Record depth of excavation."],
            ["excavation-2", "2. Underground Services / NOC", "Are all underground services identified and NOC (No Objection Certificate) taken from the required stakeholder?"],
            ["excavation-3", "3. PPE and Hazard Signage", "Are suitable PPEs provided to execute the task safely and hazard warning signages displayed?"],
            ["excavation-4", "4. Execution Team Competence and Fitness", "Execution team including Operator, Supervisor and workers are competent and physically fit to work and aware."],
            ["excavation-5", "5. Mechanical Excavation", "Is it mechanical excavation (use of mechanical means)?"],
            ["excavation-6", "6. Excavator Operator Competence", "If yes: is the excavator operator experienced and competent and does the operator have a valid license / certification?"],
            ["excavation-7", "7. Equipment / Machine Inspection", "Excavator / Piling machine / Tripod / HDD (Horizontal Directional Drilling) machine / Hydra is inspected and fit for use?"],
            ["excavation-8", "8. Hard Barricading", "Is working area hard barricaded to avoid unauthorized entry?"],
            ["excavation-9", "9. Tools and Holding Point", "All tools inspected and fit for use? And holding point is electrically insulated?"],
            ["excavation-10", "10. Worker Training and Fitness", "Workers are trained and physically fit to perform activity?"],
            ["excavation-11", "11. Safe Access / Pit Barricading", "Safe means of access available to enter into pit and surrounding area barricaded with three levels (Toe, Mid & Top railing). In any case, entry in pile bore restricted."],
            ["excavation-12", "12. Equipment Distance from Edge", "All equipment kept at least 2 m away from the edge of excavation / pit?"],
            ["excavation-13", "13. Excavated Earth / Muck Placement", "Is all loosened earth removed from excavated pit kept at least 1.5 m away from the edge of excavation? In case of piling activity, muck shall be placed minimum 3 m away from pile bore?"],
            ["excavation-14", "14. Excavation Side Protection", "Are the sides of the excavation protected against collapse by shoring etc. and stability of adjoining buildings, walls and other structures ensured?"],
            ["excavation-15", "15. Water Accumulation", "Is adequate precaution taken to protect against water accumulation?"],
            ["excavation-16", "16. Backfilling Arrangement", "Is backfilling arrangement considered during planning?"],
            ["excavation-17", "17. Live Road Approval", "Take prior approval from legal authority while working on live roads for smooth traffic movement."],
            ["excavation-18", "18. Traffic Diversion", "Is traffic diversion done by using hard barricading boards?"],
            ["excavation-19", "19. Overhead Power Lines", "Is overhead power lines at site and safe distance maintained from people and equipment?"],
            ["excavation-20", "20. Equipment and Machinery Stability", "Stability of equipment and machinery used at site."],
            ["excavation-21", "21. Pile Bore Cover Cage", "Is cage available to cover the opening (pile bore) to avoid people and material fall?"],
            ["excavation-22", "22. Full Body Harness / Life Lines", "Is full body harness with horizontal life and vertical life line available and in use?"],
            ["excavation-23", "23. Tool Box Talk", "Tool box talk conducted before start of work."]
          ])
        },
        {
          id: "excavation-authorization",
          title: "Section 3: Authorization",
          description: "I hereby declare that the person identified on this permit is authorized to carry out excavation / piling and other activity below ground level subject to the terms and conditions of this permit. The work described above is in my opinion in a safe condition for the work to be done, provided that the precautions above are fully observed.",
          items: makePtwItems([
            ["excavation-contractor-authorization", "Contractor Supervisor / Manager", "Record name and signature."],
            ["excavation-indus-authorization", "Indus Manager / Engineer Officer", "Record name and signature."],
            ["excavation-permit-valid-until", "Permit Valid Until", "Record permit valid until Date and Time."]
          ], "Name / Signature / Date / Time")
        },
        {
          id: "excavation-daily-certification",
          title: "Section 4: Certification (To be Filled Daily by Site Supervisor)",
          description: "I agree to work within the conditions indicated on this permit and accept the responsibility as the person directly in charge of the work. I declare that all excavation / piling and other activity below ground level will be carried out in accordance with the requirements published in the most current version of Work Permit System.",
          items: makePtwItems([
            ["excavation-certification-day-1", "Daily Certification Entry 1", "Record Date, Name and Signature."],
            ["excavation-certification-day-2", "Daily Certification Entry 2", "Record Date, Name and Signature."]
          ], "Date / Name / Signature")
        },
        {
          id: "excavation-audit",
          title: "Audit",
          items: makePtwItems(Array.from({ length: 5 }, (_, index) => [
            `excavation-audit-${index + 1}`,
            `Audit Record ${index + 1}`,
            "Record Name, Function, Observation, Activity Stop (Yes / No), and Signature."
          ]), "Name / Function / Observation / Activity Stop / Signature")
        }
      ],
      photoRequirements: makeTrainingCertificatePhotos("ptw-excavation")
    }
  );
})();
