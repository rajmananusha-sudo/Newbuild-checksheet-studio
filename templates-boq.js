(function () {
  const existing = Array.isArray(window.CHECKSHEET_TEMPLATES) ? window.CHECKSHEET_TEMPLATES : [];

  const gridBoqItems = [
    {
      id: "1",
      item: "Survey Transport (one round trip) including line survey costs",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-197",
      boqUnit: "Each",
      boqUom: "km",
      boqUnitPrice: 2300,
      boqStage: "Grid",
      boqValidateBy: "DE",
      boqIncludeInLabour: false
    },
    {
      id: "2",
      item: "Transport for Wayleaves and Materials - Max of two (2) round trips per site",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-198",
      boqUnit: "Each",
      boqUom: "km",
      boqUnitPrice: 4300,
      boqStage: "Grid",
      boqValidateBy: "DE",
      boqIncludeInLabour: false
    },
    {
      id: "3",
      item: "Utility meters, Commissioning & inspection fees UEDCL",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-199",
      boqUnit: "Each",
      boqUom: "per site",
      boqUnitPrice: 2974980,
      boqStage: "Grid",
      boqValidateBy: "DE",
      boqIncludeInLabour: false
    },
    {
      id: "4-5",
      item: "ACSR Grease Impregnated Conductors (3 lines)",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select either BA-300000-C-00-ZZ-ZZ-200 or BA-300000-C-00-ZZ-ZZ-201",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-200",
          description: "ACSR- 50mm2 Rabbit Grease impregnated Conductors - (Conductor length for 33KV Network) 3lines",
          unit: "Each",
          uom: "m",
          unitPrice: 5100
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-201",
          description: "ACSR- 100mm2 Dog Grease impregnated Conductors - (Conductor length for LV Network) 3lines",
          unit: "Each",
          uom: "m",
          unitPrice: 7700
        }
      ]
    },
    {
      id: "6",
      item: "HV-Underground cable 70mm2",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-202",
      boqUnit: "Each",
      boqUom: "m",
      boqUnitPrice: 245000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "7",
      item: "3-Phase Horizontal Intermediate Structure Assemble ( Including Pin angle)",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-203",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 1600000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "8",
      item: "Vertical Light Angle Section Structure",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-204",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 1780000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "9",
      item: "3-Phase Horizontal Intermediate angle Structure Assemble",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-205",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 1507500,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "10",
      item: "3-Phase Vertical Heavy angle Strain 300 - 900 Deviation",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-206",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 2164549,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "11",
      item: "1-Pole Horizontal Terminal Structure Assembly",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-207",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 2100000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "12",
      item: "3-Phase H-Pole Strain Structure 00 - 900 Deviation",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-208",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 2943000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "13",
      item: "3-Phase Horizontal Strain Terminal",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-209",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 2646000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "14",
      item: "3-Phase Horizontal Take-off Strain -Double pole",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-210",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 3260000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "15",
      item: "3-Phase Horizontal Take-off Strain -Single pole",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-211",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 2320000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "16",
      item: "Existing Main Pole+ New Lay Pole T-OFF Structure Assembly",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-212",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 1820000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "17",
      item: "Complete MV Stay set",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-213",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 242000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "18",
      item: "Complete LV Stay set including stay wire",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-214",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 175000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "19",
      item: "MV Flying stay",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-215",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 900000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "20",
      item: "Out trigger Stays",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-216",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 50000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "21-26",
      item: "Transformer (3-phase, platform mounted under line general arrangement)",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select one item code from BA-300000-C-00-ZZ-ZZ-217 to BA-300000-C-00-ZZ-ZZ-222",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-217",
          description: "Transformer 50kVA , 33kV/415V, 3-phase, platform mounted under line general arrangement - Cu Winding",
          unit: "Each",
          uom: "Each",
          unitPrice: 15500000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-218",
          description: "Transformer 50kVA , 11kV/415V, 3-phase, platform mounted under line general arrangement - Cu Winding",
          unit: "Each",
          uom: "Each",
          unitPrice: 12000000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-219",
          description: "Transformer 50kVA , 33kV/415V, 3-phase, platform mounted under line general arrangement - Al winding",
          unit: "Each",
          uom: "Each",
          unitPrice: 11316000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-220",
          description: "Transformer 50kVA , 11kV/415V, 3-phase, platform mounted under line general arrangement - Al winding",
          unit: "Each",
          uom: "Each",
          unitPrice: 8230000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-221",
          description: "Transformer 25kVA , 33kV/433V/250 V, 3-phase, platform mounted under line general arrangement - Cu winding",
          unit: "Each",
          uom: "Each",
          unitPrice: 14000000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-222",
          description: "Transformer 25kVA , 33kV/433V/250 V, 3-phase, platform mounted under line general arrangement - Al winding",
          unit: "Each",
          uom: "Each",
          unitPrice: 8000000
        }
      ]
    },
    {
      id: "27-28",
      item: "Complete Transformer Structure",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select either BA-300000-C-00-ZZ-ZZ-223 or BA-300000-C-00-ZZ-ZZ-224",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-223",
          description: "Complete Transformer structure - Pole mounted",
          unit: "Each",
          uom: "Each",
          unitPrice: 4000000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-224",
          description: "Complete Transformer structure - Ground mounted",
          unit: "Each",
          uom: "Each",
          unitPrice: 5500000
        }
      ]
    },
    {
      id: "29",
      item: "3-Phase Vertical Take-off Strain",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-225",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 850000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "30-35",
      item: "ABC Conductor",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select one item code from BA-300000-C-00-ZZ-ZZ-226 to BA-300000-C-00-ZZ-ZZ-231",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-226",
          description: "35MMsq. 3-phase ABC conductor",
          unit: "Each",
          uom: "m",
          unitPrice: 12000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-227",
          description: "70MMsq. 3-phase ABC conductor",
          unit: "Each",
          uom: "m",
          unitPrice: 20000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-228",
          description: "50MMsq. 3-phase ABC conductor",
          unit: "Each",
          uom: "m",
          unitPrice: 15000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-229",
          description: "35MMsq. Single-phase ABC conductor",
          unit: "Each",
          uom: "m",
          unitPrice: 10450
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-230",
          description: "70MMsq. Single-phase ABC conductor",
          unit: "Each",
          uom: "m",
          unitPrice: 12000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-231",
          description: "50MMsq. Single-phase ABC conductor",
          unit: "Each",
          uom: "m",
          unitPrice: 12100
        }
      ]
    },
    {
      id: "36",
      item: "Shield wire for Overhead Structure",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-232",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 1800,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "37-38",
      item: "LV Power Cable (4C 600/1000V)",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select either BA-300000-C-00-ZZ-ZZ-233 or BA-300000-C-00-ZZ-ZZ-234",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-233",
          description: "35mm2 XLPE PVC SWA 4C Cable 600/1000V",
          unit: "Each",
          uom: "m",
          unitPrice: 47000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-234",
          description: "16mm2 XLPE PVC 4C Copper Cable 600/1000V",
          unit: "Each",
          uom: "m",
          unitPrice: 48000
        }
      ]
    },
    {
      id: "39",
      item: "3-Phase Circuit Breaker complete with connectors etc",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-235",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 200000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "40-41",
      item: "MV Two-Member Terminal / Angle Structure",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select either BA-300000-C-00-ZZ-ZZ-236 or BA-300000-C-00-ZZ-ZZ-237",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-236",
          description: "MV two-member terminal structure -12M",
          unit: "Each",
          uom: "Each",
          unitPrice: 2700000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-237",
          description: "MV two-member angle with aerial earth - 14M pole",
          unit: "Each",
          uom: "Each",
          unitPrice: 3100000
        }
      ]
    },
    {
      id: "42-43",
      item: "MV Two-Member Horizontal / Support Structure",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select either BA-300000-C-00-ZZ-ZZ-238 or BA-300000-C-00-ZZ-ZZ-239",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-238",
          description: "MV two-member horizontal section with aerial earth - 14M pole",
          unit: "Each",
          uom: "Each",
          unitPrice: 3100000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-239",
          description: "MV two-member support structure with aerial earth - 12M",
          unit: "Each",
          uom: "Each",
          unitPrice: 2300000
        }
      ]
    },
    {
      id: "44-52-53",
      item: "Yellow/Green Aluminium BTS Cabinet Main Grounding Cable",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select either BA-300000-C-00-ZZ-ZZ-240, BA-300000-C-00-ZZ-ZZ-248, or BA-300000-C-00-ZZ-ZZ-249",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-240",
          description: "35mm2 Yellow/Green Aluminium BTS cabinet main grounding cable",
          unit: "Each",
          uom: "m",
          unitPrice: 12000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-248",
          description: "10mm2 Yellow/Green Aluminium BTS cabinet main grounding cable",
          unit: "Each",
          uom: "m",
          unitPrice: 5200
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-249",
          description: "25mm2 Yellow/Green Aluminium BTS cabinet main grounding cable",
          unit: "Each",
          uom: "m",
          unitPrice: 10500
        }
      ]
    },
    {
      id: "45",
      item: "3-Phase Vertical Strain Terminal on 9m support",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-241",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 209000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "46",
      item: "35mm2 Aluminium DC Cables Black",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-242",
      boqUnit: "Each",
      boqUom: "m",
      boqUnitPrice: 11500,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "47",
      item: "35mm2 Aluminium DC Cables blue",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-243",
      boqUnit: "Each",
      boqUom: "m",
      boqUnitPrice: 11500,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "48",
      item: "50mm2 Aluminium DC Cables Black",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-244",
      boqUnit: "Each",
      boqUom: "m",
      boqUnitPrice: 17250,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "49",
      item: "50mm2 Aluminium DC Cables blue",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-245",
      boqUnit: "Each",
      boqUom: "m",
      boqUnitPrice: 17250,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "50",
      item: "50mm2 Lugs aluminium",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-246",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 4000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "51",
      item: "35mm2 Lugs aluminium",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-247",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 3000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "54-56-57",
      item: "Aluminium RRU Power Cable (Pair)",
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true,
      boqOptionsNote: "Select either BA-300000-C-00-ZZ-ZZ-250, BA-300000-C-00-ZZ-ZZ-253, or BA-300000-C-00-ZZ-ZZ-254",
      boqOptions: [
        {
          code: "BA-300000-C-00-ZZ-ZZ-250",
          description: "35mm2 Aluminium RRU Power Cable(Pair)",
          unit: "Each",
          uom: "m",
          unitPrice: 16000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-253",
          description: "25mm2 Aluminium RRU Power Cable(Pair)",
          unit: "Each",
          uom: "m",
          unitPrice: 13000
        },
        {
          code: "BA-300000-C-00-ZZ-ZZ-254",
          description: "16mm2 Aluminium RRU Power Cable(Pair)",
          unit: "Each",
          uom: "m",
          unitPrice: 8000
        }
      ]
    },
    {
      id: "55",
      item: "25mm2 Lugs Aluminium",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-251",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 2200,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: true
    },
    {
      id: "58",
      item: "Right of Way (Per structure)",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-255",
      boqUnit: "Each",
      boqUom: "Each",
      boqUnitPrice: 300000,
      boqStage: "Grid",
      boqValidateBy: "QE",
      boqIncludeInLabour: false
    },
    {
      id: "59",
      item: "Installation Labour",
      boqItemCode: "BA-300000-C-00-ZZ-ZZ-196",
      boqUnit: "18% of total material cost per site",
      boqUom: "18%",
      boqUnitPrice: 0,
      boqStage: "Grid",
      boqValidateBy: "Auto Approval (18% of S.No 4–57)",
      boqAutoLabour: true,
      boqLabourRate: 0.18,
      boqIncludeInLabour: false
    }
  ];

  const gridBoqTemplate = {
    id: "tpl-grid-boq",
    name: "Grid BOQ",
    schemaVersion: 4,
    boqMode: true,
    revision: "Embedded",
    source: "Grid BOQ.xlsx",
    siteFieldsMode: "exact",
    photoLimit: 1,
    siteFieldsHeading: "Basic Details",
    siteFields: [
      { id: "indus_id", label: "Indus ID", type: "text", required: true },
      { id: "filling_date", label: "Date of Filling", type: "date", required: true },
      { id: "country", label: "Country", type: "select", options: ["Uganda", "Zambia", "Nigeria"], required: true },
      {
        id: "site_name",
        label: "Site Name",
        type: "text",
        autoFillFromPrevious: ["site_name", "work_location", "site_id_name"]
      },
      { id: "build_partner", label: "Build Partner", type: "select", options: ["Innovis", "Tesla", "Netis", "Eureka", "Etel", "Mobiserve"], allowOther: true, otherLabel: "Enter build partner name" },
      { id: "grid_partner", label: "Grid Partner", type: "text" },
      { id: "qe_name", label: "QE Name", type: "text" },
      { id: "qe_mobile", label: "QE Mobile Number", type: "tel", mobilePrefix: "+256", mobileDigits: 9 },
      { id: "de_name", label: "Regional DE Name", type: "text" },
      { id: "de_mobile", label: "DE Mobile Number", type: "tel", mobilePrefix: "+256", mobileDigits: 9 }
    ],
    sections: [
      {
        id: "grid-boq-items",
        title: "Grid BOQ Line Items",
        description: "",
        items: gridBoqItems
      }
    ],
    photoRequirements: [
      { id: "boq-site-grid-design", title: "Upload Site Grid Design", requirement: "", limit: 1 },
      { id: "boq-sign-build-partner", title: "Sign of Build Partner", requirement: "", limit: 1, boqSignature: true }
    ]
  };


  const baseBoqSiteFields = [
    { id: "indus_id", label: "Indus ID", type: "text", required: true },
    { id: "filling_date", label: "Date of Filling", type: "date", required: true },
    { id: "country", label: "Country", type: "select", options: ["Uganda", "Zambia", "Nigeria"], required: true },
    {
      id: "site_name",
      label: "Site Name",
      type: "text",
      autoFillFromPrevious: ["site_name", "work_location", "site_id_name"]
    },
    { id: "build_partner", label: "Build Partner", type: "select", options: ["Innovis", "Tesla", "Netis", "Eureka", "Etel", "Mobiserve"], allowOther: true, otherLabel: "Enter build partner name" },
    { id: "qe_name", label: "QE Name", type: "text" },
    { id: "qe_mobile", label: "QE Mobile Number", type: "tel", mobilePrefix: "+256", mobileDigits: 9 },
    { id: "de_name", label: "Regional DE Name", type: "text" },
    { id: "de_mobile", label: "DE Mobile Number", type: "tel", mobilePrefix: "+256", mobileDigits: 9 }
  ];

  const baseBoqPhotoRequirements = [
    { id: "boq-site-design", title: "Upload Site Design / Supporting Document", requirement: "", limit: 1, boqDesign: true },
    { id: "boq-sign-build-partner", title: "Sign of Build Partner", requirement: "", limit: 1, boqSignature: true }
  ];

  const foundationBoqItems = [
    {
      id: "22",
      item: "Excavation of All Type of soil by Manual Methods,(As per Indus Standards and Guidelines)",
      boqItemCode: "B4-100000-C-00-ZZ-ZZ-006",
      boqUnit: "CUM",
      boqUom: "CUM",
      boqUnitPrice: 15000,
      boqStage: "Foundation",
      boqValidateBy: "QE",
      boqIncludeInLabour: false
    },
    {
      id: "23",
      item: "Supply, bend and install (Grade 500) high tensile steel reinforcement for the tower foundation and stub columns as indicated in the design drawing (Including fixing of CIP/Foundation Bolt)",
      boqItemCode: "B4-100000-C-00-ZZ-ZZ-009",
      boqUnit: "KG",
      boqUom: "KG",
      boqUnitPrice: 7500,
      boqStage: "Foundation",
      boqValidateBy: "QE",
      boqIncludeInLabour: false
    },
    {
      id: "24",
      item: "Supply and cast lean concrete C10 for blinding",
      boqItemCode: "B4-100000-C-00-ZZ-ZZ-010",
      boqUnit: "CUM",
      boqUom: "CUM",
      boqUnitPrice: 450000,
      boqStage: "Foundation",
      boqValidateBy: "QE",
      boqIncludeInLabour: false
    },
    {
      id: "25",
      item: "Supply and cast well vibrated Grade C25 concrete for concrete in foundation pads/raft and stub columns",
      boqItemCode: "B4-100000-C-00-ZZ-ZZ-011",
      boqUnit: "CUM",
      boqUom: "CUM",
      boqUnitPrice: 1100000,
      boqStage: "Foundation",
      boqValidateBy: "QE",
      boqIncludeInLabour: false
    },
    {
      id: "26",
      item: "Formwork for concrete works: to include installation of block board /Striuctly marine board/steel formwork.",
      boqItemCode: "B4-100000-C-00-ZZ-ZZ-012",
      boqUnit: "SQM",
      boqUom: "SQM",
      boqUnitPrice: 20000,
      boqStage: "Foundation",
      boqValidateBy: "QE",
      boqIncludeInLabour: false
    },
    {
      id: "27",
      item: "Backfill the cured foundation base and stub column with murram, compacted in 150mm thick layers to 95.5% MDD",
      boqItemCode: "B4-100000-C-00-ZZ-ZZ-013",
      boqUnit: "CUM",
      boqUom: "CUM",
      boqUnitPrice: 11341,
      boqStage: "Foundation",
      boqValidateBy: "DE",
      boqIncludeInLabour: false
    },
    {
      id: "28",
      item: "Excavation in Hard Rock by Mechanized Method",
      boqItemCode: "B4-100000-C-00-ZZ-ZZ-007",
      boqUnit: "CUM",
      boqUom: "CUM",
      boqUnitPrice: 100000,
      boqStage: "Foundation",
      boqValidateBy: "DE",
      boqIncludeInLabour: false
    }
  ];

  const rfaiFatBoqItems = [
    { id: "1", item: "25mm.sq 4 core Armoured Cable to connect to grid(Alminumium)", boqItemCode: "A2-213A70-C-01-ZZ-ZZ-000", boqUnit: "Meter", boqUom: "Meter", boqUnitPrice: 24000, boqFixQty: "20", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "3", item: "70mm DCArmoured Cable (Aluminium) to connect to rectifier to DCDB", boqItemCode: "A2-217680-C-01-ZZ-ZZ-000", boqUnit: "Meter", boqUom: "Meter", boqUnitPrice: 33000, boqFixQty: "25", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "4", item: "1C 35Sqmm multistrand copper armoured cable in Red & Black, cable complied to IEC 60228 for conductor properties, IEC 60502 for power cables. (Supplied By WH)", boqItemCode: "A2-215730-C-01-ZZ-ZZ-000", boqUnit: "Meter", boqUom: "Meter", boqUnitPrice: 40700, boqFixQty: "40", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqBpSuppliedRule: true, boqIncludeInLabour: false },
    { id: "7", item: "0.5 MM Dia,10 Pair,Annealed Tinned Copper single strand armoured(FRLS)", boqItemCode: "A2-201340-C-01-ZZ-ZZ-000", boqUnit: "Meter", boqUom: "Meter", boqUnitPrice: 4000, boqFixQty: "25", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "8", item: "1C 16 Sq.mm multistrand copper flexible HRFR cable Y/G, complied to IEC 60228 for conductor properties, IEC 60502 for power cables.(Supplied By WH)", boqItemCode: "A2-212430-C-01-ZZ-ZZ-000", boqUnit: "Meter", boqUom: "Meter", boqUnitPrice: 13050, boqFixQty: "15", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqBpSuppliedRule: true, boqIncludeInLabour: false },
    { id: "10", item: "Cable Tray - 304mm Wide - 3m Long Inc Supports, fasteners, covers and bends (bend-in and bend-out) support arms", boqItemCode: "A3-523110-C-00-ZZ-ZZ-000", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 170000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "11", item: "Day/Night Sensor for DC (1 No. (Solar preferred )", boqItemCode: "A2-511100-C-01-ZZ-ZZ-000", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 63050, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqBpSuppliedRule: true, boqIncludeInLabour: false },
    { id: "12", item: "Lock - Fence", boqItemCode: "A2-920000-C-01-1-ZZ-000", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 500000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqBpSuppliedRule: true, boqIncludeInLabour: false },
    { id: "13", item: "Lock - Generator", boqItemCode: "A2-900000-C-00-ZZ-ZZ-001", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 320000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqBpSuppliedRule: true, boqIncludeInLabour: false },
    { id: "15", item: "Sign 1 (RF radiation - yellow)", boqItemCode: "B7-600000-C-00-ZZ-ZZ-001", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 20000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "16", item: "sign 2 (RF radiation - white+blue)", boqItemCode: "B7-600000-C-00-ZZ-ZZ-001", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 20000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "17", item: "sign 3 (RF guideline)", boqItemCode: "B7-600000-C-00-ZZ-ZZ-001", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 20000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "18", item: "sign 4 (Mains voltage)", boqItemCode: "B7-600000-C-00-ZZ-ZZ-001", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 20000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "19", item: "sign 5 (General warning)", boqItemCode: "B7-600000-C-00-ZZ-ZZ-001", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 20000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "21", item: "DC DB with priority & non-priority bus bars & stand, IP55 (Can be installed on Zeta Pole (Part of Tower +Access BOQ)", boqItemCode: "A1-111001-0-00-00-ZZ-000", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 750000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqBpSuppliedRule: true, boqIncludeInLabour: false },
    {
      id: "29-30",
      item: "Tower Erection with all Accessories and Verticality",
      boqFixQty: "1",
      boqStage: "RFAI/FAT",
      boqValidateBy: "QE",
      boqIncludeInLabour: false,
      boqOptionsNote: "Either B3-101A20-0-C0-ZZ-ZZ-002 or B3-101B20-0-C0-ZZ-ZZ-002",
      boqOptions: [
        {
          code: "B3-101A20-0-C0-ZZ-ZZ-002",
          description: "Tower Erection with all Accessories and Verticality for 40m Tower (Including all accessories (antenna supports, platform, ladder, aviation light, Flood Light, earthing bars, Lightening Arrester,Torque testing etc. ) according to design +verticality+report)",
          unit: "Each",
          uom: "Each",
          unitPrice: 4250000
        },
        {
          code: "B3-101B20-0-C0-ZZ-ZZ-002",
          description: "Tower Erection with all Accessories and Verticality for 50m Tower Including all accessories (antenna supports, platform, ladder, aviation light, Flood Light, earthing bars, Lightening Arrester,Torque testing etc. ) according to design +verticality+report)",
          unit: "Each",
          uom: "Each",
          unitPrice: 5250000
        }
      ]
    },
    {
      id: "31-32",
      item: "Painting of Tower",
      boqFixQty: "1",
      boqStage: "RFAI/FAT",
      boqValidateBy: "QE",
      boqIncludeInLabour: false,
      boqOptionsNote: "Either BC-A00000-C-00-ZZ-ZZ-076 or BC-A00000-C-00-ZZ-ZZ-077",
      boqOptions: [
        {
          code: "BC-A00000-C-00-ZZ-ZZ-076",
          description: "Painting of 40m Tower",
          unit: "Each",
          uom: "Each",
          unitPrice: 650000
        },
        {
          code: "BC-A00000-C-00-ZZ-ZZ-077",
          description: "Painting of 50m Tower",
          unit: "Each",
          uom: "Each",
          unitPrice: 650000
        }
      ]
    },
    { id: "33", item: "Install new feeder cable tray set with cover and fittings accessories from tower to outdoor unit 304mm x 3m with cantilever arms", boqItemCode: "B9-300000-C-00-ZZ-ZZ-023", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 45000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "34", item: "Install new riser cable tray elbow with cover and fitting accessories 304mm x 3m", boqItemCode: "A3-533300-C-00-ZZ-ZZ-000", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 25000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "35", item: "Generator fuel tank bund wall including plate (9.6m run x 1.0m high x 0.15m thick reinforced concrete. )", boqItemCode: "B4-300000-C-00-ZZ-ZZ-005", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 4398516, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "36", item: "Construction of Genset Slab (1.6x3.5x0.3m thick reinforced concrete on 400mm hardcore)As per Airtel Specification", boqItemCode: "B4-100000-C-00-ZZ-ZZ-014", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 2500000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "37", item: "Construction of BBS Slab ( 1.5x3.5x0.3m thick reinforced concrete on 400mm hardcore) As per Airtel Specification", boqItemCode: "B4-100000-C-00-ZZ-ZZ-015", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 1500000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "38", item: "Supply and installation of genset protection straps", boqItemCode: "B7-700000-C-00-ZZ-ZZ-006", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 1996596, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "39", item: "Supply and installation of mechanical glands - 16mm with shroud", boqItemCode: "B9-300000-C-00-ZZ-ZZ-078", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 40007, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "40", item: "Supply and installation of PVC Gland at DCDB - 20mm", boqItemCode: "B9-300000-C-00-ZZ-ZZ-079", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 3000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "41", item: "Installation, commissioning of generator with AccessoriesIncluding Cable laying, Termination with Lugs, Saddles, Cable ties, Insulation tape, Glands & other installation accessories as per Indus Standard Guidelines", boqItemCode: "B9-300000-C-00-ZZ-ZZ-025", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 900000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "42", item: "Power plant (rectifier and battery) installation & commissioning with Accessories Including Cable laying, Termination with Lugs, Saddles, Cable ties, Insulation tape, Glands & other installation accessories as per Indus Standard Guidelines", boqItemCode: "B9-300000-C-00-ZZ-ZZ-042", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 750000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "43", item: "Additional battery cabinet installation & commissioning with Accessories", boqItemCode: "B3-410100-C-00-ZZ-ZZ-001", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 150000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "44", item: "Installation of DCDB with Accessories (To be installed on Zeta Pole Including Cable laying, Termination with Lugs, Saddles, Cable ties, Insulation tape, Glands & other installation accessories as per Indus Standard Guidelines)", boqItemCode: "B9-300000-C-00-ZZ-ZZ-081", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 100000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "45", item: "Supply & installation of Umeme box with Accessories", boqItemCode: "B3-420000-C-00-ZZ-ZZ-002", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 100000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "46", item: "Install: GI Pole- Zeta OD - 76mm, 3.6mm Thk, Length -2.0 M With Hilti HIT-V & HY200R or Equivalent Mortar based Chemical Anchor bolt 5.8 grade, M10X113", boqItemCode: "B4-100000-C-00-ZZ-ZZ-024", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 100000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "47", item: "INSTALL: Cabinet OD IP65 for MCCB & SPD, With Class B (Type 1/2), for 3 Phase Sites, 4 Pole, 3 phase to Neutral, N to E, (Phoenix Part No 2906389, SPD Description FLT-BK 350/3+1-FM), MCCB125A/4P 25KA (IS 13947(Part 2):1993/ IEC-60947-2), Version 1.", boqItemCode: "B3-420000-C-00-ZZ-ZZ-002", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 50000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "48", item: "Supply & installation of sista foam for all ducting works", boqItemCode: "BC-300000-C-00-ZZ-ZZ-063", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 20000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "49", item: "installation of alarm cables", boqItemCode: "B9-600000-C-00-ZZ-ZZ-314", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 1000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "50", item: "Supply & Installation of electrical twin cables (1.5mm) for powering service socket including accessories including ducts", boqItemCode: "A2-205830-C-01-ZZ-ZZ-000", boqUnit: "Meter", boqUom: "Meter", boqUnitPrice: 3000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "51", item: "Supply and installation of Polygalv - 0.5 Litres Supply", boqItemCode: "B9-300000-C-00-ZZ-ZZ-263", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 119445, boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "52", item: "Complete site earthing system with earthing Pit to achieve <=5 ohms as per Indus guideline (Including Supply of Charcol and Salt) Earthing Material to be supplied by Indus", boqItemCode: "B2-400000-C-00-ZZ-ZZ-017", boqUnit: "Per Site", boqUom: "Per Site", boqUnitPrice: 3600000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "53", item: "Allow Extra for improvement of site earthing for rocky sites", boqItemCode: "", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 1300000, boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "54", item: "Supply & installation of Geotextile to be laid underneath the chip stones", boqItemCode: "B4-100000-C-00-ZZ-ZZ-069", boqUnit: "SQM", boqUom: "SQM", boqUnitPrice: 2500, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "55", item: "Supply of crushed stone surface covering over remainder of site. (100mm of stones:16mm to 32mm machine crushed", boqItemCode: "B4-100000-C-00-ZZ-ZZ-070", boqUnit: "CUM", boqUom: "CUM", boqUnitPrice: 115000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "56", item: "Supply and laying of selected murram including backfilling & compaction in layers not exceeding 200mm to achieve 90% MOD AASHTO.", boqItemCode: "B4-100000-C-00-ZZ-ZZ-083", boqUnit: "CUM", boqUom: "CUM", boqUnitPrice: 16973, boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "57", item: "Construction of reinforced concrete man hole: size 600mm x 600mm x 600mm", boqItemCode: "B4-100000-C-00-ZZ-ZZ-021", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 560000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "58", item: "Supply and installation of PVC pipe 110mm", boqItemCode: "B2-C30000-C-00-ZZ-ZZ-003", boqUnit: "Meter", boqUom: "Meter", boqUnitPrice: 17000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "59", item: "Supply and installation of 4\" PVC sweep bends", boqItemCode: "B2-C30000-C-00-ZZ-ZZ-004", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 12000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "60", item: "Construction of Boundary Wall( Concrete Block) with Barbed wire fencing for zero mm filling (with complete Civil work on per meter basis),(As per Indus Standards and Guidelines)", boqItemCode: "B4-100000-C-00-ZZ-ZZ-016", boqUnit: "MTR(RM)", boqUom: "MTR(RM)", boqUnitPrice: 380000, boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "61", item: "Supply, Installation & Fixing Gate including Civil works, (As per Indus Standards and Guidelines)", boqItemCode: "B4-900000-C-00-ZZ-ZZ-017", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 2655728, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "QE", boqIncludeInLabour: false },
    { id: "62", item: "As-Built Documentation as per Indus Standard Specification (Self Certification of Complete Site Including Tower, Civil & Electrical work with Photos and duly Signed Document of Qualified Engineer as per Uganda Authority Requirement)", boqItemCode: "B8-100000-C-00-ZZ-ZZ-049", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 500000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "63", item: "Site management fees", boqItemCode: "B8-100000-C-00-ZZ-ZZ-018", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 3000000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "64", item: "Site Drawings", boqItemCode: "B8-100000-C-00-ZZ-ZZ-065", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 300000, boqFixQty: "1", boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "65", item: "Initial fill on Diesel tank (Indus advised fuel price as at BOQ approved date)", boqItemCode: "B1-310000-C-00-ZZ-ZZ-004", boqUnit: "Ltrs", boqUom: "Ltrs", boqUnitPrice: 6400, boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "66", item: "Transportation of all site equipment & civil materials including Towers, DGs, Cabinets", boqItemCode: "B8-400000-C-00-ZZ-ZZ-019", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 8550000, boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "68", item: "Access Road (clean only, bush clearing,no major works)", boqItemCode: "B4-800000-C-00-ZZ-ZZ-066", boqUnit: "Per 100 Mtr", boqUom: "Per 100 Mtr", boqUnitPrice: 400000, boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false },
    { id: "69", item: "Vehicle Access Ramp 3000x2000x250mm thick enhanced with BRC A142 mesh fabric", boqItemCode: "B4-300000-C-00-ZZ-ZZ-067", boqUnit: "Each", boqUom: "Each", boqUnitPrice: 896967, boqStage: "RFAI/FAT", boqValidateBy: "DE", boqIncludeInLabour: false }
  ];

  // Expand Foundation + RFAI/FAT items individually for "Existing Items addition"
  const existingAdditionalCatalog = [
    ...foundationBoqItems.map((item) => ({
      key: "existing-fdn-" + item.id,
      category: "existing",
      sourceGroup: "Foundation",
      refId: item.id,
      code: item.boqItemCode || "",
      description: item.item,
      uom: item.boqUom || item.boqUnit || "Each",
      unitPrice: Number(item.boqUnitPrice) || 0,
      hasPrice: true,
      validateBy: item.boqValidateBy || "QE"
    })),
    ...rfaiFatBoqItems.flatMap((item) => {
      if (Array.isArray(item.boqOptions) && item.boqOptions.length) {
        return item.boqOptions.map((opt, idx) => ({
          key: "existing-rfai-" + item.id + "-" + idx,
          category: "existing",
          sourceGroup: "RFAI/FAT",
          refId: item.id,
          code: opt.code || "",
          description: opt.description,
          uom: opt.uom || opt.unit || "Each",
          unitPrice: Number(opt.unitPrice) || 0,
          hasPrice: true,
          validateBy: item.boqValidateBy || "QE"
        }));
      }
      return [{
        key: "existing-rfai-" + item.id,
        category: "existing",
        sourceGroup: "RFAI/FAT",
        refId: item.id,
        code: item.boqItemCode || "",
        description: item.item,
        uom: item.boqUom || item.boqUnit || "Each",
        unitPrice: Number(item.boqUnitPrice) || 0,
        hasPrice: true,
        validateBy: item.boqValidateBy || "QE"
      }];
    })
  ];

  const newAdditionalCatalog = [
    { key: "new-1", category: "new", code: "A2-212A30-C-01-ZZ-ZZ-000", description: "4C, 16 Sq.mm copper multistrand armoured flexible cable complied to IEC 60228 for conductor properties, IEC 60502 for power cable) 20 M MCB to ATS(4C, 16 Sq.mm copper multistrand armoured flexible cable from GRID MCCB to ATS, cable complied to IEC 60228 for conductor properties, IEC 60502 for power cable)", uom: "Meter", unitPrice: 55000, hasPrice: true, validateBy: "DE" },
    { key: "new-2", category: "new", code: "A2-218730-C-01-ZZ-ZZ-000", description: "1C 95 Sq.mm multistrand copper flexible HRFR grade cable in Red & Black, complied to IEC 60228 for conductor properties, IEC 60502 for power cables", uom: "Meter", unitPrice: 95000, hasPrice: true, validateBy: "DE" },
    { key: "new-3", category: "new", code: "A2-216730-C-01-ZZ-ZZ-000", description: "1C 50 Sq.mm multistrand copper flexible HRFR grade cable in Red & Black, complied to IEC 60228 for conductor properties, IEC 60502 for power cables", uom: "Meter", unitPrice: 45000, hasPrice: true, validateBy: "DE" },
    { key: "new-4", category: "new", code: "A2-217K30-C-01-ZZ-ZZ-000", description: "1C 70 sqmm Green/Yellow insulated copper cable", uom: "Meter", unitPrice: 63525, hasPrice: true, validateBy: "DE" },
    { key: "new-5", category: "new", code: "A7-231000-C-01-ZZ-ZZ-001", description: "Fire Extinguisher", uom: "Each", unitPrice: 250000, hasPrice: true, validateBy: "DE" },
    { key: "new-6", category: "new", code: "A3-421220-0-01-ZZ-ZZ-000", description: "Surge arrestor 3 phase for meter boxes Class 1", uom: "Each", unitPrice: 162000, hasPrice: true, validateBy: "DE" },
    { key: "new-7", category: "new", code: "B8-100000-C-00-ZZ-ZZ-064", description: "Tower Certification", uom: "Each", unitPrice: 225000, hasPrice: true, validateBy: "DE" }
  ];

  const nonCodeAdditionalCatalog = [
    { key: "noncode-1", category: "non-code", code: "", description: "Tower foundation stabilization using dewatering, excavation shoring, approved hardcore backfilling, compaction, disposal of unsuitable material", uom: "Each", unitPrice: 0, hasPrice: false, validateBy: "DE" },
    { key: "noncode-2", category: "non-code", code: "", description: "Construct stone pitched retention wall over length <1.2 in height with section dimensions as indicated on the drawing", uom: "Meter", unitPrice: 0, hasPrice: false, validateBy: "DE" },
    { key: "noncode-3", category: "non-code", code: "", description: "Manual labour to carry all site materials (applicable to difficult terrain, difficult access and/or sites located more than 500m from the site location) - subject to prior approval by PM/SDS/SDM", uom: "Each", unitPrice: 0, hasPrice: false, validateBy: "DE" },
    { key: "noncode-4", category: "non-code", code: "", description: "RC Retaining Wall (height > 1.2m)", uom: "Meter", unitPrice: 0, hasPrice: false, validateBy: "DE" },
    { key: "noncode-5", category: "non-code", code: "", description: "Access Road Creation along with side drainages & culverts well compacted", uom: "Each", unitPrice: 0, hasPrice: false, validateBy: "DE" },
    { key: "noncode-6", category: "non-code", code: "", description: "Tree cutting, stump removal, site clearance, and disposal of vegetation debris", uom: "Each", unitPrice: 0, hasPrice: false, validateBy: "DE" },
    { key: "noncode-7", category: "non-code", code: "", description: "Allow Extra for improvement of site earthing for rocky sites", uom: "Each", unitPrice: 0, hasPrice: false, validateBy: "DE" }
  ];

  window.BOQ_ADDITIONAL_CATALOG = {
    existing: existingAdditionalCatalog,
    new: newAdditionalCatalog,
    "non-code": nonCodeAdditionalCatalog
  };

  const foundationBoqTemplate = {
    id: "tpl-foundation-boq",
    name: "Foundation BOQ",
    schemaVersion: 1,
    boqMode: true,
    boqHasAutoLabour: false,
    revision: "Embedded",
    source: "Foundation, RFAI & FAT BOQ.xlsx - Foundation",
    siteFieldsMode: "exact",
    photoLimit: 1,
    siteFieldsHeading: "Basic Details",
    siteFields: baseBoqSiteFields.map((field) => ({ ...field })),
    sections: [
      {
        id: "foundation-boq-items",
        title: "Foundation BOQ Line Items",
        description: "",
        items: foundationBoqItems
      }
    ],
    photoRequirements: baseBoqPhotoRequirements.map((req) => ({ ...req }))
  };

  const rfaiBoqTemplate = {
    id: "tpl-rfai-boq",
    name: "RFAI BOQ",
    schemaVersion: 1,
    boqMode: true,
    boqHasAutoLabour: false,
    revision: "Embedded",
    source: "Foundation, RFAI & FAT BOQ.xlsx - RFAI + FAT",
    siteFieldsMode: "exact",
    photoLimit: 1,
    siteFieldsHeading: "Basic Details",
    siteFields: baseBoqSiteFields.map((field) => ({ ...field })),
    sections: [
      {
        id: "rfai-boq-items",
        title: "RFAI BOQ Line Items",
        description: "",
        items: rfaiFatBoqItems.map((item) => JSON.parse(JSON.stringify(item)))
      }
    ],
    photoRequirements: baseBoqPhotoRequirements.map((req) => ({ ...req }))
  };

  const fatBoqTemplate = {
    id: "tpl-fat-boq",
    name: "FAT BOQ",
    schemaVersion: 1,
    boqMode: true,
    boqFatMode: true,
    boqHasAutoLabour: false,
    revision: "Embedded",
    source: "Foundation, RFAI & FAT BOQ.xlsx - RFAI + FAT",
    siteFieldsMode: "exact",
    photoLimit: 1,
    siteFieldsHeading: "Basic Details",
    siteFields: baseBoqSiteFields.map((field) => ({ ...field })),
    sections: [
      {
        id: "fat-boq-items",
        title: "FAT BOQ Line Items",
        description: "",
        items: rfaiFatBoqItems.map((item) => JSON.parse(JSON.stringify(item)))
      }
    ],
    photoRequirements: baseBoqPhotoRequirements.map((req) => ({ ...req }))
  };

  window.CHECKSHEET_TEMPLATES = [...existing, gridBoqTemplate, foundationBoqTemplate, rfaiBoqTemplate, fatBoqTemplate];
})();
