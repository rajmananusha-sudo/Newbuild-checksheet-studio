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
    schemaVersion: 1,
    boqMode: true,
    revision: "Embedded",
    source: "Grid BOQ.xlsx",
    siteFieldsMode: "exact",
    photoLimit: 1,
    siteFieldsHeading: "Basic Details",
    siteFields: [
      { id: "indus_id", label: "Indus ID", type: "text", required: true },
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
      { id: "de_name", label: "Regional DE Name", type: "text" }
    ],
    sections: [
      {
        id: "grid-boq-items",
        title: "Grid BOQ Line Items",
        description: "Select the applicable Item Code for option groups, enter quantities for Grid Partner / QE / DE (Final Approved), and review auto-calculated totals including 18% Installation Labour.",
        items: gridBoqItems
      }
    ],
    photoRequirements: [
      { id: "boq-site-electrification-design", title: "Upload Site Electrification Design", requirement: "Upload the approved Site Electrification Design drawing/document photo.", limit: 1 },
      { id: "boq-sign-build-partner", title: "Update Sign for Build Partner", requirement: "Upload the Build Partner signature confirmation.", limit: 1 },
      { id: "boq-sign-qe", title: "Upload Verification Sign by QE", requirement: "Upload the QE verification signature.", limit: 1 },
      { id: "boq-sign-de", title: "Upload Verification Sign by DE", requirement: "Upload the Regional DE verification signature.", limit: 1 }
    ]
  };

  window.CHECKSHEET_TEMPLATES = [...existing, gridBoqTemplate];
})();
