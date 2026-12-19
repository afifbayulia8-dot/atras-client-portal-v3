import type { DB, FileRef } from "./types";

/**
 * Second demo client: Badan Riset Inovatif Nasional (BRIN).
 * Mock data only — names of people are role placeholders, amounts are illustrative.
 */
const pdf = (name: string, size = 4_400): FileRef => ({ name, size, type: "application/pdf", url: `/samples/${name}` });

const C = "cl_brin";
const DC = "prj_brin_dc";
const WIFI = "prj_brin_wifi";
const SOC = "prj_brin_soc";

type Part = Omit<DB, "version">;

export const brinSeed = (): Part => ({
  users: [
    {
      id: "usr_brin",
      name: "BRIN Pusdatin",
      email: "client@brin.demo",
      password: "Brin@2026",
      role: "client",
      clientId: C,
      title: "Pusat Data & Informasi — Badan Riset Inovatif Nasional",
    },
  ],
  clients: [
    {
      id: C,
      name: "Badan Riset Inovatif Nasional (BRIN)",
      shortName: "BRIN",
      industry: "Government Research Agency",
      address: "Gedung B.J. Habibie, Jl. M.H. Thamrin No. 8, Jakarta Pusat",
      website: "",
      phone: "",
      email: "",
      pics: [
        { id: "pic_b1", name: "PIC Pusdatin (BRIN)", role: "Primary PIC — Data & IT Infrastructure", email: "client@brin.demo", phone: "" },
        { id: "pic_b2", name: "Pengelola Kawasan KST Soekarno", role: "Site access & permits — Cibinong", email: "", phone: "" },
        { id: "pic_b3", name: "Pejabat Pembuat Komitmen (PPK)", role: "Procurement & BAST sign-off", email: "", phone: "" },
        { id: "pic_b4", name: "Admin ATI", role: "ATI Project Manager", email: "admin@atras.demo", phone: "" },
      ],
      siteNotes: [
        {
          id: "sn_b1",
          text: "KST Soekarno Cibinong: all vendor staff need an access badge from Pengelola Kawasan; data center works only Mon–Fri 08:00–17:00 WIB unless a maintenance window is approved.",
          createdAt: "2026-09-16T02:30:00.000Z",
        },
        {
          id: "sn_b2",
          text: "Gedung B.J. Habibie: freight elevator booking via building management, max. 1 hour per slot; ceiling works on floors 3–8 after 18:00 WIB.",
          createdAt: "2026-11-03T07:10:00.000Z",
        },
      ],
      createdAt: "2026-08-25T03:00:00.000Z",
    },
  ],
  projects: [
    {
      id: DC,
      clientId: C,
      name: "Data Center Tier III Upgrade — KST Soekarno",
      location: "Kawasan Sains dan Teknologi (KST) Soekarno, Cibinong, Bogor",
      poRefs: ["Q-0157-R2", "Q-0161"],
      status: "In Progress",
      startDate: "2026-09-14",
      endDate: "2027-03-31",
      summary:
        "Upgrade of the research data center towards Tier III readiness: compute & storage refresh, 100G spine/leaf fabric, redundant UPS, cold-aisle containment and structured fiber, delivered with factory acceptance testing and BAST.",
      createdAt: "2026-09-14T02:00:00.000Z",
      updatedAt: "2026-12-19T03:40:00.000Z",
    },
    {
      id: WIFI,
      clientId: C,
      name: "Campus Wi-Fi & Lab Network — Gedung B.J. Habibie",
      location: "Gedung B.J. Habibie Lt. 3–8, Jakarta Pusat",
      poRefs: ["Q-0149"],
      status: "In Progress",
      startDate: "2026-10-26",
      endDate: "2027-01-22",
      summary: "Wi-Fi 6E coverage for research floors 3–8, new access switching for laboratories and predictive/validation heatmaps.",
      createdAt: "2026-10-26T02:00:00.000Z",
      updatedAt: "2026-12-18T08:15:00.000Z",
    },
    {
      id: SOC,
      clientId: C,
      name: "SOC Monitoring Pilot (Wazuh)",
      location: "Pusdatin BRIN — Jakarta Pusat",
      poRefs: ["Q-0131"],
      status: "Completed",
      startDate: "2026-08-31",
      endDate: "2026-10-30",
      summary: "Pilot of centralized security monitoring (Wazuh SIEM) for 120 endpoints and core servers, with dashboards and handover training.",
      createdAt: "2026-08-31T02:00:00.000Z",
      updatedAt: "2026-10-30T09:00:00.000Z",
    },
  ],
  phases: [
    { id: "ph_b1", projectId: DC, order: 1, title: "Site Survey & Assessment", status: "Completed", startDate: "2026-09-14", endDate: "2026-09-30", summary: "Power, cooling, floor loading and fiber path survey of the existing data hall." },
    { id: "ph_b2", projectId: DC, order: 2, title: "Design & BOQ Approval", status: "Completed", startDate: "2026-10-01", endDate: "2026-10-23", summary: "Detailed design, single-line diagram and BOQ revision R2 approved by PPK." },
    { id: "ph_b3", projectId: DC, order: 3, title: "Procurement & Factory Acceptance", status: "In Progress", startDate: "2026-10-26", endDate: "2027-01-15", summary: "Indent of Tier 1 equipment and factory acceptance testing (FAT) of UPS and storage." },
    { id: "ph_b4", projectId: DC, order: 4, title: "Installation & Integration", status: "Not Started", startDate: "2027-01-18", endDate: "2027-03-05", summary: "Rack & stack, containment, fabric integration and data migration windows." },
    { id: "ph_b5", projectId: DC, order: 5, title: "Commissioning & BAST", status: "Not Started", startDate: "2027-03-08", endDate: "2027-03-31", summary: "Integrated system test, documentation and BAST." },
    { id: "ph_b6", projectId: WIFI, order: 1, title: "Predictive Survey", status: "Completed", startDate: "2026-10-26", endDate: "2026-11-06", summary: "Predictive heatmap and AP placement for floors 3–8." },
    { id: "ph_b7", projectId: WIFI, order: 2, title: "Cabling & Mounting", status: "Completed", startDate: "2026-11-09", endDate: "2026-12-04", summary: "Cat6A drops and AP brackets, after-hours ceiling works." },
    { id: "ph_b8", projectId: WIFI, order: 3, title: "AP & Switch Deployment", status: "In Progress", startDate: "2026-12-07", endDate: "2027-01-08", summary: "AP adoption, access switch cut-over per floor." },
    { id: "ph_b9", projectId: WIFI, order: 4, title: "Validation Survey & Handover", status: "Not Started", startDate: "2027-01-11", endDate: "2027-01-22", summary: "Post-install validation heatmap and handover." },
    { id: "ph_b10", projectId: SOC, order: 1, title: "Deployment", status: "Completed", startDate: "2026-08-31", endDate: "2026-09-25", summary: "Wazuh manager, indexer and agents rollout." },
    { id: "ph_b11", projectId: SOC, order: 2, title: "Tuning & Dashboards", status: "Completed", startDate: "2026-09-28", endDate: "2026-10-16", summary: "Rule tuning and executive dashboards." },
    { id: "ph_b12", projectId: SOC, order: 3, title: "Training & Handover", status: "Completed", startDate: "2026-10-19", endDate: "2026-10-30", summary: "Operator training and BAST." },
  ],
  indentItems: [
    { id: "ii_b1", projectId: DC, name: "Compute Server 2U", brand: "Dell", model: "PowerEdge R760", sku: "PER760-2xG6430", poRef: "Q-0157-R2", qty: 4, tier: "Tier 1", status: "Delivered", eta: "2026-12-10", notes: "Received at ATI warehouse Paseban; iDRAC & BIOS baseline applied.", updatedAt: "2026-12-10T08:30:00.000Z" },
    { id: "ii_b2", projectId: DC, name: "All-Flash Storage", brand: "NetApp", model: "AFF A250", sku: "AFF-A250-48T", poRef: "Q-0157-R2", qty: 1, tier: "Tier 1", status: "In Transit", eta: "2026-12-29", notes: "Shipped from Singapore hub; customs clearance in progress.", updatedAt: "2026-12-17T04:00:00.000Z" },
    { id: "ii_b3", projectId: DC, name: "Leaf Switch 48×25G", brand: "Cisco", model: "Nexus 93180YC-FX3", sku: "N9K-C93180YC-FX3", poRef: "Q-0157-R2", qty: 2, tier: "Tier 1", status: "Staging", eta: "2026-12-12", notes: "NX-OS upgrade and vPC config on staging bench.", updatedAt: "2026-12-18T09:10:00.000Z" },
    { id: "ii_b4", projectId: DC, name: "Modular UPS 90 kVA", brand: "Vertiv", model: "Liebert APM 90", sku: "APM-090K-N+1", poRef: "Q-0161", qty: 2, tier: "Tier 1", status: "Indented", eta: "2027-01-20", notes: "Factory acceptance test scheduled 12 Jan 2027.", updatedAt: "2026-12-02T03:20:00.000Z" },
    { id: "ii_b5", projectId: DC, name: "Server Rack 42U", brand: "APC", model: "NetShelter SX 42U", sku: "AR3300", poRef: "Q-0157-R2", qty: 6, tier: "Tier 2", status: "Delivered", eta: "2026-12-05", notes: "Stored in data hall staging area.", updatedAt: "2026-12-05T06:45:00.000Z" },
    { id: "ii_b6", projectId: DC, name: "OM4 MPO Trunk 30m", brand: "Corning", model: "EDGE MTP OM4", sku: "J5BR-24-30M", poRef: "Q-0157-R2", qty: 24, tier: "Tier 2", status: "Installed", eta: "2026-11-27", notes: "Installed in overhead tray, tested with OLTS.", updatedAt: "2026-12-04T10:00:00.000Z" },
    { id: "ii_b7", projectId: WIFI, name: "Wi-Fi 6E Access Point", brand: "Aruba", model: "AP-635", sku: "R7J28A", poRef: "Q-0149", qty: 40, tier: "Tier 2", status: "Installed", eta: "2026-12-01", notes: "Floors 3–6 adopted; 7–8 pending switch cut-over.", updatedAt: "2026-12-16T09:00:00.000Z" },
    { id: "ii_b8", projectId: WIFI, name: "Access Switch 48p PoE", brand: "Aruba", model: "CX 6300M 48G", sku: "JL659A", poRef: "Q-0149", qty: 4, tier: "Tier 1", status: "In Transit", eta: "2026-12-24", notes: "For floors 7–8 lab rooms.", updatedAt: "2026-12-15T05:30:00.000Z" },
    { id: "ii_b9", projectId: WIFI, name: "Cat6A U/UTP Cable 305m", brand: "Panduit", model: "TX6A 10Gig", sku: "PUP6AM04BU-UG", poRef: "Q-0149", qty: 20, tier: "Tier 2", status: "Installed", eta: "2026-11-10", notes: "", updatedAt: "2026-12-04T11:30:00.000Z" },
  ],
  permits: [
    { id: "pm_b1", projectId: DC, title: "Izin Kerja Kawasan KST Soekarno", type: "Work Permit", refNo: "KST/IK/2026/0773", validFrom: "2026-09-14", validUntil: "2027-03-31", status: "Approved", file: pdf("brin-permit-kst-0773.pdf"), notes: "Covers data hall and loading area, weekdays 08:00–17:00 WIB.", updatedAt: "2026-09-15T03:00:00.000Z" },
    { id: "pm_b2", projectId: DC, title: "Electrical Isolation / Hot Work Permit", type: "Other", refNo: "KST/HW/2026/0118", validFrom: "2027-01-18", validUntil: "2027-02-14", status: "Submitted", notes: "For UPS tie-in and busbar works.", updatedAt: "2026-12-18T07:30:00.000Z" },
    { id: "pm_b3", projectId: DC, title: "Data Center Vendor Access Badge", type: "Personnel Clearance", refNo: "KST/DC/2026/0451", validFrom: "2026-11-01", validUntil: "2027-03-31", status: "Approved", notes: "8 ATI engineers registered.", updatedAt: "2026-11-01T02:00:00.000Z" },
    { id: "pm_b4", projectId: DC, title: "JSA & PPE Compliance", type: "JSA / Safety", refNo: "ATI/JSA/2026/038", validFrom: "2026-11-01", validUntil: "2027-03-31", status: "Approved", file: pdf("brin-jsa-038.pdf"), notes: "Rack lifting, electrical isolation, fiber handling.", updatedAt: "2026-11-01T02:10:00.000Z" },
    { id: "pm_b5", projectId: WIFI, title: "Izin Kerja Gedung B.J. Habibie Lt. 3–8", type: "Work Permit", refNo: "GBJH/IK/2026/0219", validFrom: "2026-11-09", validUntil: "2027-01-22", status: "Approved", file: pdf("brin-permit-gbjh-0219.pdf"), notes: "After-hours works 18:00–23:00 WIB.", updatedAt: "2026-11-08T08:00:00.000Z" },
    { id: "pm_b6", projectId: WIFI, title: "Ceiling Access Permit — Floors 3–5", type: "Ceiling Access", refNo: "GBJH/CA/2026/0087", validFrom: "2026-11-09", validUntil: "2026-12-04", status: "Expired", notes: "Cabling phase finished; renewal not required.", updatedAt: "2026-12-05T01:00:00.000Z" },
  ],
  photos: [
    { id: "ph_ba", projectId: DC, title: "Data hall before upgrade", description: "Existing data hall with open aisles and mixed rack heights — no containment, hot spots near row C.", category: "Before", src: "/photos/brin-dc-before.svg", takenAt: "2026-09-16T03:00:00.000Z", uploadedAt: "2026-09-16T09:30:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_bb", projectId: DC, title: "OM4 trunk installation", description: "MPO trunks pulled through overhead tray between MDA and row A–C, labelled per TIA-606.", category: "Rack / Cabling", src: "/photos/brin-fiber.svg", takenAt: "2026-12-03T06:00:00.000Z", uploadedAt: "2026-12-04T10:05:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_bc", projectId: DC, title: "Servers received at warehouse", description: "4× PowerEdge R760 unboxed at Paseban warehouse for baseline configuration.", category: "Progress", src: "/photos/brin-servers.svg", takenAt: "2026-12-10T04:00:00.000Z", uploadedAt: "2026-12-10T08:35:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_bd", projectId: WIFI, title: "AP mounted — Lab 5.12", description: "AP-635 ceiling-mounted in lab 5.12; cable drop dressed and labelled.", category: "Progress", src: "/photos/brin-ap.svg", takenAt: "2026-12-15T12:00:00.000Z", uploadedAt: "2026-12-16T09:05:00.000Z", uploaderName: "Admin ATI" },
    { id: "ph_be", projectId: SOC, title: "SOC dashboard live", description: "Executive dashboard after handover showing agents, alerts trend and top rules.", category: "Finished", src: "/photos/brin-soc.svg", takenAt: "2026-10-29T07:00:00.000Z", uploadedAt: "2026-10-30T08:50:00.000Z", uploaderName: "Admin ATI" },
  ],
  documents: [
    { id: "dc_b1", projectId: DC, title: "Data Center Site Survey Report", category: "Assessments", version: "v1", notes: "Power, cooling and floor loading assessment.", file: pdf("brin-dc-site-survey-v1.pdf"), uploadedAt: "2026-10-01T08:00:00.000Z", uploaderName: "Admin ATI" },
    { id: "dc_b2", projectId: DC, title: "Detailed Design & BOQ", category: "Drawings", version: "R2", notes: "Approved by PPK on 23 Oct 2026.", file: pdf("brin-dc-design-boq-r2.pdf"), uploadedAt: "2026-10-23T09:30:00.000Z", uploaderName: "Admin ATI" },
    { id: "dc_b3", projectId: DC, title: "Fiber OLTS Test Report", category: "Certifications", version: "v1", notes: "All 24 trunks PASS.", file: pdf("brin-olts-test-v1.pdf"), uploadedAt: "2026-12-04T10:20:00.000Z", uploaderName: "Admin ATI" },
    { id: "dc_b4", projectId: WIFI, title: "Predictive Wi-Fi Heatmap", category: "Assessments", version: "v1", notes: "Floors 3–8, −67 dBm design target.", file: pdf("brin-wifi-heatmap-v1.pdf"), uploadedAt: "2026-11-06T07:45:00.000Z", uploaderName: "Admin ATI" },
    { id: "dc_b5", projectId: SOC, title: "BAST — SOC Monitoring Pilot", category: "Handover", version: "v1", notes: "Signed by PPK.", file: pdf("brin-soc-bast.pdf"), uploadedAt: "2026-10-30T08:55:00.000Z", uploaderName: "Admin ATI" },
  ],
  commercials: [
    { id: "cm_b1", projectId: DC, kind: "quotation", number: "Q-0157-R2", scope: "Data center compute, storage, fabric & cabling (revision 2)", issueDate: "2026-10-20", validity: "Approved", paymentTerm: "N/A", amount: 4_250_000_000, file: pdf("brin-Q-0157-R2.pdf"), updatedAt: "2026-10-23T03:00:00.000Z" },
    { id: "cm_b2", projectId: DC, kind: "quotation", number: "Q-0161", scope: "Modular UPS 2×90 kVA N+1 & containment", issueDate: "2026-11-12", validity: "Approved", paymentTerm: "N/A", amount: 685_000_000, file: pdf("brin-Q-0161.pdf"), updatedAt: "2026-11-19T03:00:00.000Z" },
    { id: "cm_b3", projectId: DC, kind: "po", number: "SPK/BRIN/2026/0412", scope: "PO against Q-0157-R2", issueDate: "2026-10-27", validity: "Active", paymentTerm: "50% DP Paid", amount: 4_250_000_000, sourceQuoteId: "cm_b1", file: pdf("brin-SPK-0412.pdf"), updatedAt: "2026-10-27T03:00:00.000Z" },
    { id: "cm_b4", projectId: DC, kind: "po", number: "SPK/BRIN/2026/0468", scope: "PO against Q-0161", issueDate: "2026-11-20", validity: "Active", paymentTerm: "Unpaid", amount: 685_000_000, sourceQuoteId: "cm_b2", updatedAt: "2026-11-20T03:00:00.000Z" },
    { id: "cm_b5", projectId: DC, kind: "invoice", number: "INV/ATI/2026/1215", scope: "Down payment 50% — data center upgrade", issueDate: "2026-11-02", validity: "Active", paymentTerm: "50% DP Paid", amount: 2_125_000_000, file: pdf("brin-INV-1215.pdf"), updatedAt: "2026-11-24T03:00:00.000Z" },
    { id: "cm_b6", projectId: DC, kind: "invoice", number: "INV/ATI/2026/1258", scope: "Down payment 30% — UPS & containment", issueDate: "2026-12-01", validity: "Active", paymentTerm: "Unpaid", amount: 205_500_000, updatedAt: "2026-12-01T03:00:00.000Z" },
    { id: "cm_b7", projectId: WIFI, kind: "quotation", number: "Q-0149", scope: "Wi-Fi 6E & lab access switching floors 3–8", issueDate: "2026-10-12", validity: "Approved", paymentTerm: "N/A", amount: 1_180_000_000, file: pdf("brin-Q-0149.pdf"), updatedAt: "2026-10-20T03:00:00.000Z" },
    { id: "cm_b8", projectId: WIFI, kind: "po", number: "SPK/BRIN/2026/0377", scope: "PO against Q-0149", issueDate: "2026-10-22", validity: "Active", paymentTerm: "50% DP Paid", amount: 1_180_000_000, sourceQuoteId: "cm_b7", updatedAt: "2026-10-22T03:00:00.000Z" },
    { id: "cm_b9", projectId: WIFI, kind: "invoice", number: "INV/ATI/2026/1188", scope: "Down payment 50% — Wi-Fi & lab network", issueDate: "2026-10-26", validity: "Closed", paymentTerm: "50% DP Paid", amount: 590_000_000, file: pdf("brin-INV-1188.pdf"), updatedAt: "2026-11-09T03:00:00.000Z" },
    { id: "cm_b10", projectId: WIFI, kind: "invoice", number: "INV/ATI/2026/1241", scope: "Progress 30% — cabling & mounting complete", issueDate: "2026-12-05", validity: "Active", paymentTerm: "Overdue", amount: 354_000_000, updatedAt: "2026-12-19T02:00:00.000Z" },
    { id: "cm_b11", projectId: SOC, kind: "quotation", number: "Q-0131", scope: "SOC monitoring pilot (Wazuh) — 120 endpoints", issueDate: "2026-08-20", validity: "Closed", paymentTerm: "N/A", amount: 275_000_000, updatedAt: "2026-08-28T03:00:00.000Z" },
    { id: "cm_b12", projectId: SOC, kind: "po", number: "SPK/BRIN/2026/0301", scope: "PO against Q-0131", issueDate: "2026-08-28", validity: "Closed", paymentTerm: "100% Paid", amount: 275_000_000, updatedAt: "2026-08-28T03:00:00.000Z" },
    { id: "cm_b13", projectId: SOC, kind: "invoice", number: "INV/ATI/2026/1121", scope: "Full payment — SOC pilot after BAST", issueDate: "2026-11-02", validity: "Closed", paymentTerm: "100% Paid", amount: 275_000_000, file: pdf("brin-INV-1121.pdf"), updatedAt: "2026-11-16T03:00:00.000Z" },
  ],
  rfqs: [
    {
      id: "rfq_b1",
      number: "RFQ-2026-018",
      clientId: C,
      projectId: null,
      title: "GPU servers for AI research lab",
      urgency: "Standard",
      targetDate: "2027-02-15",
      items: [
        { id: "ri_b1", category: "Server / Storage", brand: "Dell", model: "PowerEdge XE9680 (8× H100)", qty: 2, notes: "Liquid-cooling ready if possible" },
        { id: "ri_b2", category: "Network / Switching", brand: "NVIDIA", model: "Spectrum SN4600C", qty: 2, notes: "100G uplinks to DC fabric" },
      ],
      attachments: [],
      notes: "Budget plan for FY2027; please include power & cooling impact on the KST data hall.",
      status: "Submitted",
      adminNote: "",
      createdBy: "BRIN Pusdatin",
      createdAt: "2026-12-18T09:40:00.000Z",
      updatedAt: "2026-12-18T09:40:00.000Z",
    },
  ],
  comments: [
    { id: "cmt_b1", entityType: "project", entityId: DC, clientId: C, projectId: DC, authorName: "BRIN Pusdatin", authorRole: "client", text: "Can the data migration window avoid the end-of-quarter reporting week (23–31 Mar)?", createdAt: "2026-12-17T03:15:00.000Z" },
    { id: "cmt_b2", entityType: "project", entityId: DC, clientId: C, projectId: DC, authorName: "Admin ATI", authorRole: "super_admin", text: "Noted — migration windows are planned 23 Feb – 6 Mar 2027, commissioning finishes before 20 Mar.", createdAt: "2026-12-17T05:40:00.000Z" },
    { id: "cmt_b3", entityType: "indent", entityId: "ii_b2", clientId: C, projectId: DC, authorName: "BRIN Pusdatin", authorRole: "client", text: "Please share the customs clearance document once released.", createdAt: "2026-12-18T02:20:00.000Z" },
    { id: "cmt_b4", entityType: "commercial", entityId: "cm_b10", clientId: C, projectId: WIFI, authorName: "BRIN Pusdatin", authorRole: "client", text: "Payment is in the PPK approval queue, expected next week.", createdAt: "2026-12-19T02:30:00.000Z" },
  ],
  activity: [
    { id: "ac_b1", clientId: C, projectId: DC, entityType: "indent", entityId: "ii_b3", category: "Indent", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Indent status updated", description: "Cisco Nexus 93180YC-FX3 → Staging", timestamp: "2026-12-18T09:10:00.000Z", targetUrl: `/projects/${DC}?tab=indent-items&highlight=ii_b3` },
    { id: "ac_b2", clientId: C, projectId: null, entityType: "rfq", entityId: "rfq_b1", category: "RFQs", actorName: "BRIN Pusdatin", actorRole: "client", actionLabel: "Quotation requested", description: 'RFQ-2026-018 "GPU servers for AI research lab" submitted (Standard, 2 items)', timestamp: "2026-12-18T09:40:00.000Z", targetUrl: "/request-quotation?highlight=rfq_b1" },
    { id: "ac_b3", clientId: C, projectId: DC, entityType: "permit", entityId: "pm_b2", category: "Permits", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Permit submitted", description: "Electrical Isolation / Hot Work Permit (KST/HW/2026/0118) status changed to Submitted", timestamp: "2026-12-18T07:30:00.000Z", targetUrl: `/projects/${DC}?tab=permits&highlight=pm_b2` },
    { id: "ac_b4", clientId: C, projectId: WIFI, entityType: "commercial", entityId: "cm_b10", category: "Commercials", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Payment status updated", description: "INV/ATI/2026/1241 → Overdue", timestamp: "2026-12-19T02:00:00.000Z", targetUrl: `/projects/${WIFI}?tab=commercials&highlight=cm_b10` },
    { id: "ac_b5", clientId: C, projectId: WIFI, entityType: "comment", entityId: "cm_b10", category: "Comments", actorName: "BRIN Pusdatin", actorRole: "client", actionLabel: "Comment posted", description: 'On INV/ATI/2026/1241: "Payment is in the PPK approval queue, expected next week."', timestamp: "2026-12-19T02:30:00.000Z", targetUrl: `/projects/${WIFI}?tab=commercials&highlight=cm_b10` },
    { id: "ac_b6", clientId: C, projectId: DC, entityType: "comment", entityId: "ii_b2", category: "Comments", actorName: "BRIN Pusdatin", actorRole: "client", actionLabel: "Comment posted", description: 'On NetApp AFF A250: "Please share the customs clearance document once released."', timestamp: "2026-12-18T02:20:00.000Z", targetUrl: `/projects/${DC}?tab=indent-items&highlight=ii_b2` },
    { id: "ac_b7", clientId: C, projectId: WIFI, entityType: "photo", entityId: "ph_bd", category: "Photos", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Photos uploaded", description: "Uploaded 1 documentation photo(s) — AP mounted — Lab 5.12", timestamp: "2026-12-16T09:05:00.000Z", targetUrl: `/projects/${WIFI}?tab=photos&highlight=ph_bd` },
    { id: "ac_b8", clientId: C, projectId: DC, entityType: "indent", entityId: "ii_b1", category: "Indent", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Indent received", description: "Dell PowerEdge R760 → Delivered", timestamp: "2026-12-10T08:30:00.000Z", targetUrl: `/projects/${DC}?tab=indent-items&highlight=ii_b1` },
    { id: "ac_b9", clientId: C, projectId: DC, entityType: "document", entityId: "dc_b3", category: "Documents", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Document uploaded", description: "Fiber OLTS Test Report v1 uploaded (Certifications)", timestamp: "2026-12-04T10:20:00.000Z", targetUrl: `/projects/${DC}?tab=documents&highlight=dc_b3` },
    { id: "ac_b10", clientId: C, projectId: DC, entityType: "commercial", entityId: "cm_b6", category: "Commercials", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Invoice issued", description: "INV/ATI/2026/1258 — Rp 205.500.000 · Unpaid", timestamp: "2026-12-01T03:00:00.000Z", targetUrl: `/projects/${DC}?tab=commercials&highlight=cm_b6` },
    { id: "ac_b11", clientId: C, projectId: SOC, entityType: "document", entityId: "dc_b5", category: "Documents", actorName: "Admin ATI", actorRole: "super_admin", actionLabel: "Document uploaded", description: "BAST — SOC Monitoring Pilot v1 uploaded (Handover)", timestamp: "2026-10-30T08:55:00.000Z", targetUrl: `/projects/${SOC}?tab=documents&highlight=dc_b5` },
  ],
});
