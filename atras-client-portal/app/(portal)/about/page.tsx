"use client";

import { motion } from "framer-motion";
import { Building, Cable, Globe, MapPin, Network, Server, ShieldCheck, Warehouse, Zap, Activity } from "lucide-react";
import { BrandLogo } from "@/components/Logo";

const CAPS = [
  { icon: Network, title: "Network Infrastructure", text: "LAN/WAN design, core & access switching, Wi-Fi planning and refresh projects." },
  { icon: Cable, title: "Structured Cabling & Certification", text: "Cat6/Cat6A and fiber installation, Fluke DSX-8000 certification, as-built documentation." },
  { icon: ShieldCheck, title: "Security", text: "Next-generation firewalls, segmentation, access policies and SOC/SIEM integration." },
  { icon: Server, title: "Server & Data Room", text: "Server, storage, rack and data-room build-out including staging and burn-in." },
  { icon: Zap, title: "Power & Cooling", text: "Electrical/thermal surveys, UPS and PDU sizing, FCU improvement for server rooms." },
  { icon: Activity, title: "Monitoring & Managed Services", text: "Centralised monitoring, maintenance and after-sales support." },
];

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <motion.section initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="card relative overflow-hidden p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />
        <BrandLogo className="w-56" />
        <h1 className="mt-6 max-w-2xl text-2xl font-semibold tracking-tight text-slate-900">
          System integrator for reliable, well-documented IT infrastructure.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          PT. Atras Teknologi Inovatif (ATI) was established in 2020 in Jakarta. We plan, procure, stage, install and hand over
          infrastructure projects — from assessment and certification to cut-over and BAST — with every step visible to our
          clients through this portal.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-brand-900 px-3 py-1 font-medium text-white">Est. 2020</span>
          <span className="rounded-full bg-brand-50 px-3 py-1 font-medium text-brand-800">System Integrator</span>
          <span className="rounded-full bg-brand-50 px-3 py-1 font-medium text-brand-800">Jakarta, Indonesia</span>
        </div>
      </motion.section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Core Capabilities</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CAPS.map((c, i) => (
            <motion.div key={c.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card p-4">
              <span className="inline-flex rounded-lg bg-brand-50 p-2 text-brand-800"><c.icon className="h-4 w-4" /></span>
              <h3 className="mt-3 text-sm font-semibold text-slate-800">{c.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{c.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800"><Building className="h-4 w-4 text-brand-700" /> Office</div>
          <p className="mt-2 flex gap-2 text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> Graha Mampang, Duren Tiga, Pancoran, South Jakarta</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800"><Warehouse className="h-4 w-4 text-brand-700" /> Warehouse & Staging</div>
          <p className="mt-2 flex gap-2 text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> Graha Welly Sahat, Paseban, Senen, Central Jakarta</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800"><Globe className="h-4 w-4 text-brand-700" /> Contact</div>
          <a href="https://atras.co.id" target="_blank" rel="noreferrer" className="mt-2 block text-sm font-medium text-brand-700 hover:underline">atras.co.id</a>
          <p className="mt-1 text-xs text-slate-500">For project matters, use the comments in each project or the Request Quote page.</p>
        </div>
      </section>
    </div>
  );
}
