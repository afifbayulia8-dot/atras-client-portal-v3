import { brinSeed } from "./seedBrin";
import type { DB, FileRef } from "./types";

export const DB_VERSION = 6;

const pdf = (name: string, size = 4_300): FileRef => ({
  name,
  size,
  type: "application/pdf",
  url: `/samples/${name}`,
});

const C = "cl_believe";
const P1 = "prj_bmi_network";
const P2 = "prj_bmi_power";

const seedBelieve = (): DB => ({
  version: DB_VERSION,
  users: [
    {
      id: "usr_admin",
      name: "Admin ATI",
      email: "admin@atras.demo",
      password: "Atras@2026",
      role: "super_admin",
      title: "Project Manager — PT. Atras Teknologi Inovatif",
    },
    {
      id: "usr_bmi",
      name: "Believe IT Team",
      email: "client@believe.demo",
      password: "Believe@2026",
      role: "client",
      clientId: C,
      title: "IT Department — PT. Believe Music Indonesia",
    },
  ],
  clients: [
    {
      id: C,
      name: "PT. Believe Music Indonesia",
      shortName: "Believe",
      industry: "Digital Music Distribution",
      address: "Pacific Century Place Lantai 25, SCBD, South Jakarta",
      website: "believe.com",
      phone: "",
      email: "",
      pics: [
        { id: "pic_1", name: "IT Lead (Believe)", role: "Primary PIC — IT", email: "", phone: "" },
        { id: "pic_2", name: "Building Management PCP", role: "Permits & Access", email: "", phone: "" },
        { id: "pic_3", name: "Admin ATI", role: "ATI Project Manager", email: "admin@atras.demo", phone: "" },
      ],
      siteNotes: [
        {
          id: "sn_1",
          text: "Works inside the office area are scheduled after 18:00 WIB on weekdays; weekend work requires a building work permit at least 3 working days in advance.",
          createdAt: "2026-12-02T03:15:00.000Z",
        },
        {
          id: "sn_2",
          text: "Loading dock access for equipment delivery via basement B1, max. 2 hours per slot. Lift booking through building management.",
          createdAt: "2026-12-10T08:40:00.000Z",
        },
      ],
      createdAt: "2026-09-21T02:00:00.000Z",
    },
  ],
  projects: [
    {
      id: P1,
      clientId: C,
      name: "Network Infrastructure Refresh — Lantai 25",
      location: "Pacific Century Place Lt. 25, SCBD",
      poRefs: ["Q-0146-R1", "Q-0138"],
      status: "In Progress",
      startDate: "2026-10-05",
      endDate: "2027-01-29",
      summary:
        "End-to-end refresh of the Lantai 25 office network: benchmark & physical assessment, Fluke DSX-8000 cabling certification, electrical/thermal survey of the server room, procurement and staging of core/access switching, firewall and Wi-Fi 6, followed by installation and BAST handover.",
      createdAt: "2026-10-05T02:00:00.000Z",
      updatedAt: "2026-12-18T06:20:00.000Z",
    },
    {
      id: P2,
      clientId: C,
      name: "Server Room Power & Cooling Upgrade",
      location: "Pacific Century Place Lt. 25 — Server Room",
      poRefs: ["Q-0152"],
      status: "Planning",
      startDate: "2027-01-11",
      endDate: "2027-02-26",
      summary:
        "Follow-up from the electrical/thermal survey: dedicated UPS circuit, PDU replacement and precision cooling (FCU) improvement for the server room.",
      createdAt: "2026-12-08T04:00:00.000Z",
      updatedAt: "2026-12-16T09:05:00.000Z",
    },
  ],
  phases: [
    { id: "ph_1", projectId: P1, order: 1, title: "Benchmark", status: "Completed", startDate: "2026-10-05", endDate: "2026-10-16", summary: "Baseline throughput, latency and Wi-Fi coverage benchmark of the existing network." },
    { id: "ph_2", projectId: P1, order: 2, title: "Physical Assessment & Fluke DSX-8000", status: "Completed", startDate: "2026-10-19", endDate: "2026-11-06", summary: "Rack, patching and cabling inspection; Cat6/Cat6A permanent-link certification with Fluke DSX-8000." },
    { id: "ph_3", projectId: P1, order: 3, title: "Electrical / Thermal Survey", status: "Completed", startDate: "2026-11-09", endDate: "2026-11-20", summary: "Load measurement, grounding check and thermal scan of server room and FCU." },
    { id: "ph_4", projectId: P1, order: 4, title: "Procurement & Staging", status: "In Progress", startDate: "2026-11-23", endDate: "2027-01-08", summary: "Indent of Tier 1/Tier 2 items, configuration and burn-in at ATI warehouse (Paseban)." },
    { id: "ph_5", projectId: P1, order: 5, title: "Installation & Handover", status: "Not Started", startDate: "2027-01-11", endDate: "2027-01-29", summary: "After-hours installation, cut-over, as-built documentation and BAST." },
    { id: "ph_6", projectId: P2, order: 1, title: "Site Survey & Load Calculation", status: "In Progress", startDate: "2027-01-11", endDate: "2027-01-15", summary: "Confirm UPS sizing and circuit routing with building engineering." },
    { id: "ph_7", projectId: P2, order: 2, title: "Design & BOQ", status: "Not Started", startDate: "2027-01-18", endDate: "2027-01-22", summary: "Single-line diagram and final BOQ." },
    { id: "ph_8", projectId: P2, order: 3, title: "Procurement", status: "Not Started", startDate: "2027-01-25", endDate: "2027-02-12", summary: "UPS, PDU and FCU accessories." },
    { id: "ph_9", projectId: P2, order: 4, title: "Installation & Commissioning", status: "Not Started", startDate: "2027-02-15", endDate: "2027-02-26", summary: "Installation, load test and handover." },
  ],
  indentItems: [
    { id: "ii_1", projectId: P1, name: "Access Switch 48-port PoE+", brand: "Cisco", model: "Catalyst 9200L-48P-4G", sku: "C9200L-48P-4G-E", poRef: "Q-0146-R1", qty: 2, tier: "Tier 1", status: "Delivered", eta: "2026-12-12", notes: "Received at Paseban warehouse. IOS-XE upgraded to 17.12.x during staging.", updatedAt: "2026-12-12T07:10:00.000Z" },
    { id: "ii_2", projectId: P1, name: "Access Switch 24-port PoE+", brand: "Cisco", model: "Catalyst 9200L-24P-4G", sku: "C9200L-24P-4G-E", poRef: "Q-0146-R1", qty: 2, tier: "Tier 1", status: "Staging", eta: "2026-12-12", notes: "VLAN & stack config in progress. Burn-in 48h.", updatedAt: "2026-12-17T10:30:00.000Z" },
    { id: "ii_3", projectId: P1, name: "Next-Gen Firewall (HA pair)", brand: "Fortinet", model: "FortiGate 100F", sku: "FG-100F", poRef: "Q-0146-R1", qty: 2, tier: "Tier 1", status: "In Transit", eta: "2026-12-23", notes: "Shipped from distributor, expected at warehouse before Christmas.", updatedAt: "2026-12-16T03:00:00.000Z" },
    { id: "ii_4", projectId: P1, name: "Wi-Fi 6 Access Point", brand: "Ubiquiti", model: "U6 Pro", sku: "U6-PRO", poRef: "Q-0146-R1", qty: 12, tier: "Tier 2", status: "Delivered", eta: "2026-12-09", notes: "Adopted to controller; labels printed per AP location.", updatedAt: "2026-12-09T09:45:00.000Z" },
    { id: "ii_5", projectId: P1, name: "UPS 3kVA Online Rackmount", brand: "APC", model: "Smart-UPS SRT 3000VA", sku: "SRT3000RMXLI", poRef: "Q-0146-R1", qty: 1, tier: "Tier 1", status: "Indented", eta: "2027-01-06", notes: "Indent 3–4 weeks from principal.", updatedAt: "2026-12-04T04:20:00.000Z" },
    { id: "ii_6", projectId: P1, name: "Cat6A U/UTP Cable 305m", brand: "Panduit", model: "TX6A 10Gig", sku: "PUP6AM04BU-UG", poRef: "Q-0138", qty: 6, tier: "Tier 2", status: "Installed", eta: "2026-11-02", notes: "Used for re-termination of failed links found during DSX-8000 test.", updatedAt: "2026-11-06T11:00:00.000Z" },
    { id: "ii_7", projectId: P1, name: "Patch Panel 48-port Cat6A", brand: "Panduit", model: "Mini-Com 48P", sku: "CP48BLY", poRef: "Q-0146-R1", qty: 4, tier: "Tier 2", status: "Delivered", eta: "2026-12-09", notes: "", updatedAt: "2026-12-09T09:45:00.000Z" },
    { id: "ii_8", projectId: P1, name: "Server Rack 42U 800×1000", brand: "Netrack", model: "42U Smart Rack", sku: "NR-42U-8010", poRef: "Q-0146-R1", qty: 1, tier: "Tier 2", status: "Delivered", eta: "2026-12-11", notes: "Delivered to site via loading dock B1, stored in server room.", updatedAt: "2026-12-11T12:30:00.000Z" },
  ],
  permits: [
    { id: "pm_1", projectId: P1, title: "Building Work Permit — Lantai 25", type: "Work Permit", refNo: "PCP/WP/2026/1184", validFrom: "2026-12-01", validUntil: "2027-01-31", status: "Approved", file: pdf("permit-work-pcp-1184.pdf"), notes: "Covers after-hours work 18:00–06:00 WIB.", updatedAt: "2026-12-01T05:00:00.000Z" },
    { id: "pm_2", projectId: P1, title: "Ceiling Access Permit — Zone B", type: "Ceiling Access", refNo: "PCP/CA/2026/0412", validFrom: "2026-12-15", validUntil: "2026-12-31", status: "Approved", file: pdf("permit-ceiling-0412.pdf"), notes: "For AP cabling above ceiling in zone B.", updatedAt: "2026-12-14T08:10:00.000Z" },
    { id: "pm_3", projectId: P1, title: "Loading Dock & Lift Booking", type: "Loading Dock", refNo: "PCP/LD/2026/0988", validFrom: "2026-12-22", validUntil: "2026-12-22", status: "Submitted", notes: "Firewall & UPS delivery slot 10:00–12:00 WIB.", updatedAt: "2026-12-18T04:05:00.000Z" },
    { id: "pm_4", projectId: P1, title: "JSA & PPE Compliance", type: "JSA / Safety", refNo: "ATI/JSA/2026/031", validFrom: "2026-12-01", validUntil: "2027-01-31", status: "Approved", file: pdf("jsa-ati-031.pdf"), notes: "Ladder work, ceiling access, electrical isolation.", updatedAt: "2026-12-01T05:10:00.000Z" },
    { id: "pm_5", projectId: P1, title: "Personnel Clearance — Installation Team", type: "Personnel Clearance", refNo: "PCP/PC/2027/—", validFrom: "2027-01-11", validUntil: "2027-01-29", status: "Draft", notes: "6 technicians + 1 supervisor. Awaiting ID copies.", updatedAt: "2026-12-17T07:00:00.000Z" },
  ],
  photos: [
    { id: "ph_a", projectId: P1, title: "Existing rack — front", description: "Condition of the existing 42U rack before the refresh: unmanaged patching, no cable management on the left side.", category: "Before", src: "/photos/before-rack.svg", takenAt: "2026-10-20T03:00:00.000Z", uploadedAt: "2026-10-20T09:12:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_b", projectId: P1, title: "Ceiling tray zone B", description: "Cable tray above zone B ceiling. Overloaded tray segment noted near column C4.", category: "Before", src: "/photos/before-ceiling.svg", takenAt: "2026-10-21T04:30:00.000Z", uploadedAt: "2026-10-21T10:00:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_c", projectId: P1, title: "DSX-8000 permanent link test", description: "Fluke DSX-8000 testing of horizontal links from patch panel PP-02. 6 links failed and were re-terminated.", category: "Progress", src: "/photos/progress-fluke.svg", takenAt: "2026-10-28T12:00:00.000Z", uploadedAt: "2026-10-28T14:40:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_d", projectId: P1, title: "Thermal scan — PDU", description: "Thermal reading of PDU A showing 54°C hotspot on breaker 3. Logged as finding for power upgrade.", category: "Issue / Finding", src: "/photos/finding-thermal.svg", takenAt: "2026-11-12T13:00:00.000Z", uploadedAt: "2026-11-12T15:20:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_e", projectId: P1, title: "Staging bench — switches", description: "Catalyst 9200L units on staging bench at Paseban warehouse during configuration and burn-in.", category: "Rack / Cabling", src: "/photos/staging-switch.svg", takenAt: "2026-12-15T04:00:00.000Z", uploadedAt: "2026-12-15T06:30:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_f", projectId: P1, title: "New rack delivered", description: "New 42U rack positioned in server room, awaiting installation window.", category: "Progress", src: "/photos/progress-rack.svg", takenAt: "2026-12-11T05:30:00.000Z", uploadedAt: "2026-12-11T12:35:00.000Z", uploaderName: "Admin ATI" },
  ],
  documents: [
    { id: "dc_1", projectId: P1, title: "Network Benchmark Report", category: "Assessments", version: "v1", notes: "Baseline performance before refresh.", file: pdf("benchmark-report-v1.pdf"), uploadedAt: "2026-10-17T08:00:00.000Z", uploaderName: "Admin ATI" },
    { id: "dc_2", projectId: P1, title: "Fluke DSX-8000 Certification Report", category: "Certifications", version: "R1", notes: "Revised after re-termination of 6 failed links — all PASS.", file: pdf("fluke-dsx8000-certification-r1.pdf"), uploadedAt: "2026-11-07T09:30:00.000Z", uploaderName: "Admin ATI" },
    { id: "dc_3", projectId: P1, title: "Electrical & FCU Survey", category: "Assessments", version: "v1", notes: "Includes thermal findings and recommendation for power upgrade.", file: pdf("electrical-fcu-survey-v1.pdf"), uploadedAt: "2026-11-21T07:15:00.000Z", uploaderName: "Admin ATI" },
    { id: "dc_4", projectId: P1, title: "As-Built Drawing (Draft)", category: "Drawings", version: "v0.9", notes: "Draft rack elevation & floor plan. Final after installation.", file: pdf("as-built-drawing-draft.pdf"), uploadedAt: "2026-12-16T10:00:00.000Z", uploaderName: "Admin ATI" },
  ],
  commercials: [
    { id: "cm_1", projectId: P1, kind: "quotation", number: "Q-0138", scope: "Network benchmark, physical assessment & Fluke DSX-8000 certification", issueDate: "2026-09-28", validity: "Closed", paymentTerm: "N/A", amount: 48_500_000, file: pdf("Q-0138.pdf"), updatedAt: "2026-10-02T03:00:00.000Z" },
    { id: "cm_2", projectId: P1, kind: "quotation", number: "Q-0146-R1", scope: "Network refresh hardware, staging & installation (revision 1)", issueDate: "2026-11-18", validity: "Closed", paymentTerm: "N/A", amount: 612_750_000, file: pdf("Q-0146-R1.pdf"), updatedAt: "2026-11-24T03:00:00.000Z" },
    { id: "cm_3", projectId: P1, kind: "po", number: "PO-BMI-2026-118", scope: "PO against Q-0138", issueDate: "2026-10-02", validity: "Closed", paymentTerm: "100% Paid", amount: 48_500_000, file: pdf("PO-BMI-2026-118.pdf"), updatedAt: "2026-10-02T03:00:00.000Z" },
    { id: "cm_4", projectId: P1, kind: "po", number: "PO-BMI-2026-131", scope: "PO against Q-0146-R1", issueDate: "2026-11-24", validity: "Active", paymentTerm: "50% DP Paid", amount: 612_750_000, file: pdf("PO-BMI-2026-131.pdf"), updatedAt: "2026-11-24T03:00:00.000Z" },
    { id: "cm_5", projectId: P1, kind: "invoice", number: "INV/ATI/2026/1102", scope: "Assessment & certification — full payment", issueDate: "2026-11-09", validity: "Closed", paymentTerm: "100% Paid", amount: 48_500_000, file: pdf("INV-ATI-2026-1102.pdf"), updatedAt: "2026-11-20T03:00:00.000Z" },
    { id: "cm_6", projectId: P1, kind: "invoice", number: "INV/ATI/2026/1207", scope: "Down payment 50% — network refresh", issueDate: "2026-11-25", validity: "Active", paymentTerm: "50% DP Paid", amount: 306_375_000, file: pdf("INV-ATI-2026-1207.pdf"), updatedAt: "2026-12-03T03:00:00.000Z" },
    { id: "cm_7", projectId: P2, kind: "quotation", number: "Q-0152", scope: "Server room UPS circuit, PDU & FCU improvement", issueDate: "2026-12-15", validity: "7-day lock", paymentTerm: "Unpaid", amount: 186_400_000, file: pdf("Q-0152.pdf"), updatedAt: "2026-12-15T09:00:00.000Z" },
  ],
  rfqs: [
    {
      id: "rfq_1",
      number: "RFQ-2026-014",
      clientId: C,
      projectId: P2,
      title: "Server room power & cooling follow-up",
      urgency: "Standard",
      targetDate: "2027-01-08",
      items: [
        { id: "ri_1", category: "UPS", brand: "APC", model: "Smart-UPS SRT 6000VA", qty: 1, notes: "Dedicated circuit" },
        { id: "ri_2", category: "PDU", brand: "APC", model: "Metered Rack PDU AP8853", qty: 2, notes: "" },
      ],
      attachments: [],
      notes: "Based on findings from the electrical survey.",
      status: "Quoted",
      quoteFile: pdf("Q-0152.pdf"),
      quotationId: "cm_7",
      adminNote: "Quoted as Q-0152, valid 7 days.",
      createdBy: "Believe IT Team",
      createdAt: "2026-12-08T03:30:00.000Z",
      updatedAt: "2026-12-15T09:00:00.000Z",
    },
    {
      id: "rfq_2",
      number: "RFQ-2026-017",
      clientId: C,
      projectId: P1,
      title: "Additional Wi-Fi coverage — studio & pantry",
      urgency: "Urgent",
      targetDate: "2026-12-30",
      items: [
        { id: "ri_3", category: "Access Point", brand: "Ubiquiti", model: "U6 Pro", qty: 3, notes: "Studio A, Studio B, pantry" },
        { id: "ri_4", category: "Cabling", brand: "Panduit", model: "Cat6A drop", qty: 3, notes: "Incl. termination & test" },
      ],
      attachments: [],
      notes: "Please align with the current installation schedule if possible.",
      status: "Under Review",
      adminNote: "",
      createdBy: "Believe IT Team",
      createdAt: "2026-12-17T08:20:00.000Z",
      updatedAt: "2026-12-18T02:10:00.000Z",
    },
  ],
  comments: [
    { id: "cmt_1", entityType: "project", entityId: P1, clientId: C, projectId: P1, authorName: "Believe IT Team", authorRole: "client", text: "Can the cut-over be done on a Friday night so Monday operations are not affected?", createdAt: "2026-12-16T09:00:00.000Z" },
    { id: "cmt_2", entityType: "project", entityId: P1, clientId: C, projectId: P1, authorName: "Admin ATI", authorRole: "super_admin", text: "Yes — we plan the core cut-over for Fri 15 Jan 2027, 19:00 WIB, with rollback plan ready. Work permit already covers after-hours.", createdAt: "2026-12-16T10:25:00.000Z" },
    { id: "cmt_3", entityType: "photo", entityId: "ph_d", clientId: C, projectId: P1, authorName: "Believe IT Team", authorRole: "client", text: "Is this hotspot a risk before the upgrade project starts?", createdAt: "2026-11-13T02:00:00.000Z" },
    { id: "cmt_4", entityType: "photo", entityId: "ph_d", clientId: C, projectId: P1, authorName: "Admin ATI", authorRole: "super_admin", text: "Load was redistributed to breaker 5 the same day; temperature dropped to 38°C. Permanent fix is in the power upgrade scope.", createdAt: "2026-11-13T03:30:00.000Z" },
    { id: "cmt_5", entityType: "indent", entityId: "ii_3", clientId: C, projectId: P1, authorName: "Believe IT Team", authorRole: "client", text: "Please inform us once the FortiGate arrives so we can prepare the license transfer.", createdAt: "2026-12-17T03:00:00.000Z" },
  ],
  activity: [
    { id: "ac_1", clientId: C, projectId: P1, entityType: "permit", entityId: "pm_3", category: "Permits", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Permit submitted", description: "Loading Dock & Lift Booking (PCP/LD/2026/0988) status changed to Submitted", timestamp: "2026-12-18T04:05:00.000Z", targetUrl: `/projects/${P1}?tab=permits&highlight=pm_3` },
    { id: "ac_2", clientId: C, projectId: P1, entityType: "rfq", entityId: "rfq_2", category: "RFQs", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "RFQ under review", description: "RFQ-2026-017 \"Additional Wi-Fi coverage — studio & pantry\" moved to Under Review", timestamp: "2026-12-18T02:10:00.000Z", targetUrl: `/request-quotation?highlight=rfq_2` },
    { id: "ac_3", clientId: C, projectId: P1, entityType: "rfq", entityId: "rfq_2", category: "RFQs", actorName: "Believe IT Team", actorRole: "client", actionLabel: "Quotation requested", description: "RFQ-2026-017 \"Additional Wi-Fi coverage — studio & pantry\" submitted (Urgent, 2 items)", timestamp: "2026-12-17T08:20:00.000Z", targetUrl: `/request-quotation?highlight=rfq_2` },
    { id: "ac_4", clientId: C, projectId: P1, entityType: "indent", entityId: "ii_2", category: "Indent", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Indent status updated", description: "Cisco Catalyst 9200L-24P-4G → Staging", timestamp: "2026-12-17T10:30:00.000Z", targetUrl: `/projects/${P1}?tab=indent-items&highlight=ii_2` },
    { id: "ac_5", clientId: C, projectId: P1, entityType: "comment", entityId: "ii_3", category: "Comments", actorName: "Believe IT Team", actorRole: "client", actionLabel: "Comment posted", description: "On FortiGate 100F: \"Please inform us once the FortiGate arrives…\"", timestamp: "2026-12-17T03:00:00.000Z", targetUrl: `/projects/${P1}?tab=indent-items&highlight=ii_3` },
    { id: "ac_6", clientId: C, projectId: P1, entityType: "document", entityId: "dc_4", category: "Documents", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Document uploaded", description: "As-Built Drawing (Draft) v0.9 uploaded", timestamp: "2026-12-16T10:00:00.000Z", targetUrl: `/projects/${P1}?tab=documents&highlight=dc_4` },
    { id: "ac_7", clientId: C, projectId: P2, entityType: "commercial", entityId: "cm_7", category: "Commercials", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Quotation issued", description: "Q-0152 issued — Rp 186.400.000 (7-day lock)", timestamp: "2026-12-15T09:00:00.000Z", targetUrl: `/projects/${P2}?tab=commercials&highlight=cm_7` },
    { id: "ac_8", clientId: C, projectId: P1, entityType: "photo", entityId: "ph_e", category: "Photos", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Photos uploaded", description: "Uploaded 1 documentation photo(s) — Staging bench — switches", timestamp: "2026-12-15T06:30:00.000Z", targetUrl: `/projects/${P1}?tab=photos&highlight=ph_e` },
    { id: "ac_9", clientId: C, projectId: P1, entityType: "indent", entityId: "ii_8", category: "Indent", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Indent received", description: "Netrack 42U Smart Rack → Delivered", timestamp: "2026-12-11T12:30:00.000Z", targetUrl: `/projects/${P1}?tab=indent-items&highlight=ii_8` },
    { id: "ac_10", clientId: C, projectId: P2, entityType: "project", entityId: P2, category: "Projects", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Project created", description: "Server Room Power & Cooling Upgrade created", timestamp: "2026-12-08T04:00:00.000Z", targetUrl: `/projects/${P2}?tab=overview` },
    { id: "ac_11", clientId: C, projectId: P1, entityType: "commercial", entityId: "cm_6", category: "Commercials", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Payment recorded", description: "INV/ATI/2026/1207 → 50% DP Paid", timestamp: "2026-12-03T03:00:00.000Z", targetUrl: `/projects/${P1}?tab=commercials&highlight=cm_6` },
    { id: "ac_12", clientId: C, projectId: P1, entityType: "permit", entityId: "pm_1", category: "Permits", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Permit approved", description: "Building Work Permit — Lantai 25 approved (PCP/WP/2026/1184)", timestamp: "2026-12-01T05:00:00.000Z", targetUrl: `/projects/${P1}?tab=permits&highlight=pm_1` },
  ],
});

/** All demo clients: PT. Believe Music Indonesia + Badan Riset Inovatif Nasional (BRIN). */
export const seedDB = (): DB => {
  const a = seedBelieve();
  const b = brinSeed();
  return {
    version: DB_VERSION,
    users: [...a.users, ...b.users],
    clients: [...a.clients, ...b.clients],
    projects: [...a.projects, ...b.projects],
    phases: [...a.phases, ...b.phases],
    indentItems: [...a.indentItems, ...b.indentItems],
    permits: [...a.permits, ...b.permits],
    photos: [...a.photos, ...b.photos],
    documents: [...a.documents, ...b.documents],
    commercials: [...a.commercials, ...b.commercials],
    rfqs: [...a.rfqs, ...b.rfqs],
    comments: [...a.comments, ...b.comments],
    activity: [...a.activity, ...b.activity],
  };
};
