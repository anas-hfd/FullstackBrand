// FullstackBrand
'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Palette,
  Code2,
  Megaphone,
  Bot,
  CheckCircle2,
  ArrowRight,
  Layers,
  Clock,
  ShieldCheck,
  Globe2,
  Cpu,
} from 'lucide-react'

interface SolutionTrack {
  id: string
  number: string
  title: string
  shortTitle: string
  tagline: string
  description: string
  accent: string
  icon: React.ElementType
  cadence: string
  ownership: string
  deliverables: string[]
  stack: string[]
}

const tracks: SolutionTrack[] = [
  {
    id: 'brand',
    number: '01',
    title: 'Brand & Visual Identity Systems',
    shortTitle: 'Brand & Identity',
    tagline: 'Cohesive aesthetics built for recognition',
    description:
      'From foundational logo marks and motion systems to complete UI/UX design languages — everything your brand needs to look unmistakable and consistent across every channel.',
    accent: '#EC4899',
    icon: Palette,
    cadence: '2–3 weeks typical delivery',
    ownership: '100% source & vector asset ownership',
    deliverables: [
      'Logo suite, motion identity & brand mark system',
      'Typography, color palette & brand voice guidelines',
      'Figma UI/UX wireframes & interactive product prototypes',
      'Reusable component kits & marketing launch collateral',
    ],
    stack: ['Figma', 'Design Tokens', 'Motion Systems', 'UI/UX Prototyping'],
  },
  {
    id: 'web',
    number: '02',
    title: 'Web, SaaS & Product Engineering',
    shortTitle: 'Web & SaaS',
    tagline: 'Fast, scalable, conversion-ready software',
    description:
      'Production-grade marketing sites, multi-tenant SaaS dashboards, e-commerce storefronts, and cross-platform mobile apps engineered for speed, SEO, and maintainability.',
    accent: '#3B82F6',
    icon: Code2,
    cadence: '2–4 wks sites · 4–6+ wks MVPs',
    ownership: 'Full Git repository & code handoff',
    deliverables: [
      'High-speed Next.js marketing sites & landing pages',
      'Custom SaaS platforms, client portals & admin dashboards',
      'Cross-platform iOS & Android mobile applications',
      'E-commerce storefronts & custom API integrations',
    ],
    stack: ['Next.js', 'TypeScript', 'React', 'Tailwind CSS', 'Cloudflare'],
  },
  {
    id: 'growth',
    number: '03',
    title: 'Digital Marketing & Growth Strategy',
    shortTitle: 'Growth & Marketing',
    tagline: 'Positioning and acquisition grounded in data',
    description:
      'Targeted brand positioning, technical SEO, paid media campaigns, and lifecycle retention systems designed to attract qualified demand and compound organic authority.',
    accent: '#F59E0B',
    icon: Megaphone,
    cadence: 'Launch sprints or monthly retainers',
    ownership: 'Full ad account & analytics ownership',
    deliverables: [
      'Market positioning, messaging & narrative framework',
      'Technical SEO audit, content strategy & search optimization',
      'Paid acquisition across Google, Meta & LinkedIn',
      'Conversion funnel optimization & lifecycle retention',
    ],
    stack: ['Technical SEO', 'Google & Meta Ads', 'LinkedIn Ads', 'CRO & Analytics'],
  },
  {
    id: 'ai',
    number: '04',
    title: 'Applied AI & Workflow Automation',
    shortTitle: 'AI & Automation',
    tagline: 'Practical intelligence embedded in operations',
    description:
      'Custom conversational assistants, internal knowledge RAG pipelines, and automated multi-step workflows that connect AI models cleanly to your existing business tools.',
    accent: '#10B981',
    icon: Bot,
    cadence: '3–6 weeks typical integration',
    ownership: 'Zero public training on your data',
    deliverables: [
      'Customer-facing AI assistants for support & lead capture',
      'Private knowledge retrieval (RAG) over company docs',
      'Automated CRM, inbox & back-office tool workflows',
      'Isolated tenant contexts or optional on-premise deployment',
    ],
    stack: ['Gemini & OpenAI APIs', 'RAG Pipelines', 'Tool Calling', 'Webhooks & APIs'],
  },
]

const trustIndicators = [
  { icon: ShieldCheck, label: 'Security-conscious architecture by design' },
  { icon: Globe2, label: 'Remote-first delivery, accepting global clients' },
  { icon: Code2, label: 'Full code ownership transferred on delivery' },
  { icon: Cpu, label: 'Modern AI engineering applied to every engagement' },
]

export default function AgencyShowcase() {
  const [activeId, setActiveId] = useState<string>(tracks[0].id)
  const active = tracks.find(t => t.id === activeId) ?? tracks[0]
  const ActiveIcon = active.icon

  return (
    <section id="solutions" className="max-w-7xl mx-auto px-6 py-24 relative scroll-mt-24">
      <span id="ai-showcase" className="absolute -top-24" />
      <span id="ai" className="absolute -top-24" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-16"
      >
        <span className="text-xs uppercase tracking-[0.2em] text-brand-light dark:text-brand-dark font-semibold mb-3 block">
          Agency Solutions
        </span>
        <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
          What the{' '}
          <span className="text-brand-light dark:text-brand-dark glow-text">Agency Delivers</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
          FullstackBrand is a full-spectrum digital agency — combining brand design, SaaS engineering, growth marketing, and applied AI for client products, platforms, and implementations.
        </p>
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-6">
          Built as One Connected System
        </h3>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Interactive discipline selector */}
        <div className="lg:col-span-5 space-y-3" role="tablist" aria-label="Agency solution tracks">
          {tracks.map((track) => {
            const Icon = track.icon
            const isSelected = track.id === active.id
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`solution-panel-${track.id}`}
                id={`solution-tab-${track.id}`}
                onClick={() => setActiveId(track.id)}
                className={`w-full text-left glass rounded-2xl p-4 sm:p-5 transition-all duration-300 border flex items-start gap-4 ${
                  isSelected
                    ? 'border-brand-light/60 dark:border-brand-dark/60 shadow-lg'
                    : 'border-transparent hover:border-slate-300/60 dark:hover:border-white/15 opacity-80 hover:opacity-100'
                }`}
                style={{
                  boxShadow: isSelected ? `0 12px 32px ${track.accent}1a` : undefined,
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300"
                  style={{
                    background: `${track.accent}18`,
                    transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color: track.accent }} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      {track.shortTitle}
                    </span>
                    <span
                      className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: isSelected ? `${track.accent}20` : 'transparent',
                        color: isSelected ? track.accent : undefined,
                      }}
                    >
                      {track.number}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {track.tagline}
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Right: Active Solution Blueprint Panel */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              id={`solution-panel-${active.id}`}
              role="tabpanel"
              aria-labelledby={`solution-tab-${active.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="glass rounded-3xl p-7 sm:p-9 border border-slate-200/70 dark:border-white/10 shadow-2xl relative overflow-hidden"
            >
              {/* Subtle top accent bar */}
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ background: `linear-gradient(to right, ${active.accent}, transparent)` }}
              />

              {/* Panel Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ background: `${active.accent}18` }}
                  >
                    <ActiveIcon className="w-6 h-6" style={{ color: active.accent }} />
                  </div>
                  <div>
                    <span
                      className="text-[11px] font-mono font-bold uppercase tracking-wider"
                      style={{ color: active.accent }}
                    >
                      Pillar {active.number}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                      {active.title}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-7">
                {active.description}
              </p>

              {/* Key Deliverables */}
              <div className="mb-7">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  <Layers size={13} style={{ color: active.accent }} />
                  <span>What You Receive</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {active.deliverables.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/5"
                    >
                      <CheckCircle2
                        size={15}
                        className="flex-shrink-0 mt-0.5"
                        style={{ color: active.accent }}
                      />
                      <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-snug">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stack & Meta */}
              <div className="flex flex-wrap gap-2 mb-7">
                {active.stack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono px-3 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 border border-black/5 dark:border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Footer strip */}
              <div className="pt-5 border-t border-slate-200/60 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={13} className="text-brand-light dark:text-brand-dark" />
                    {active.cadence}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-brand-light dark:text-brand-dark" />
                    {active.ownership}
                  </span>
                </div>

                <motion.a
                  href="#start"
                  whileHover={{ x: 4 }}
                  whileTap={{ x: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  className="inline-flex items-center gap-2 text-xs font-bold text-brand-light dark:text-brand-dark whitespace-nowrap"
                >
                  Scope this for your brand <ArrowRight size={14} />
                </motion.a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Trust indicators */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mt-10 glass rounded-2xl px-8 py-5 flex flex-wrap gap-5 justify-between items-center"
      >
        {trustIndicators.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-light/10 dark:bg-brand-dark/15 flex items-center justify-center flex-shrink-0">
              <Icon className="w-4 h-4 text-brand-light dark:text-brand-dark" />
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
          </div>
        ))}
      </motion.div>
    </section>
  )
}
