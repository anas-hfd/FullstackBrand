'use client'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Users,
  CalendarClock,
  FileCheck2,
  Lock,
  Milestone,
  Repeat,
  Compass,
} from 'lucide-react'

const partnershipPillars = [
  {
    icon: Users,
    title: 'One Coordinated Team',
    desc: 'Brand designers, full-stack engineers, growth strategists, and AI builders working in one shared sprint — no fragmented freelancers or handoff friction.',
    accent: '#10B981',
  },
  {
    icon: CalendarClock,
    title: 'Two-Week Sprints & Demos',
    desc: 'Structured execution with weekly live demos, clear milestone tracking, and 24-hour team communication so you always see real progress.',
    accent: '#3B82F6',
  },
  {
    icon: FileCheck2,
    title: '100% Ownership & Zero Lock-In',
    desc: 'Every custom repository, Figma design system, brand file, and AI workflow built for you transfers completely to your ownership upon final settlement.',
    accent: '#EC4899',
  },
  {
    icon: Lock,
    title: 'Private Data & AI Sovereignty',
    desc: 'Your proprietary data and codebases are never used to train public models, with isolated tenant contexts and optional on-premise deployment.',
    accent: '#F59E0B',
  },
]

const engagementModels = [
  {
    icon: Milestone,
    tag: 'Scoped Delivery',
    title: 'Fixed-Price Milestones',
    desc: 'Ideal for brand identity launches, websites, MVPs, and defined AI integrations — billed in transparent sprint phases with a clear Statement of Work.',
  },
  {
    icon: Repeat,
    tag: 'Continuous Partnership',
    title: 'Monthly Retainers',
    desc: 'Built for ongoing product engineering, SEO & paid growth campaigns, and continuous AI agent monitoring and maintenance.',
  },
  {
    icon: Compass,
    tag: 'End-to-End',
    title: 'Full Ecosystem Rollout',
    desc: 'Coordinated multi-disciplinary delivery uniting brand identity, web platform, marketing launch, and AI automation under one roadmap.',
  },
]

export default function ValueSection() {
  return (
    <section id="why-us" className="relative py-28 overflow-hidden scroll-mt-24">
      <div className="relative max-w-7xl mx-auto px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-xs uppercase tracking-[0.2em] text-brand-light dark:text-brand-dark font-semibold mb-3 block">
            Why FullstackBrand
          </span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
            Built for{' '}
            <span className="text-brand-light dark:text-brand-dark glow-text">
              Clarity &amp; Ownership
            </span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            How we partner with founders and teams — transparent sprint execution, flexible engagement models, and complete ownership of everything we build.
          </p>
        </motion.div>

        {/* 4 Partnership pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {partnershipPillars.map(({ icon: Icon, title, desc, accent }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="group glass rounded-3xl p-7 hover:scale-[1.03] transition-transform duration-300 relative overflow-hidden"
              style={{
                boxShadow: `0 0 0 1px ${accent}18`,
              }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 rounded-3xl"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${accent}12 0%, transparent 70%)`,
                }}
              />

              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 relative"
                style={{ background: `${accent}18` }}
              >
                <Icon className="w-5 h-5" style={{ color: accent }} />
              </div>

              <div className="text-sm font-bold text-slate-900 dark:text-white mb-2 relative">
                {title}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed relative">
                {desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* 3 Engagement models */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {engagementModels.map(({ icon: Icon, tag, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.08 }}
              className="glass rounded-2xl p-6 border border-slate-200/60 dark:border-white/10"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-brand-light dark:text-brand-dark">
                  {tag}
                </span>
                <Icon size={16} className="text-brand-light dark:text-brand-dark" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                {title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="text-center mt-12"
        >
          <motion.a
            href="#start"
            whileHover={{ x: 6 }}
            whileTap={{ x: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="inline-flex items-center gap-2 bg-brand-light dark:bg-brand-dark text-white px-8 py-4 rounded-full font-bold text-sm shadow-lg shadow-brand-light/20 dark:shadow-brand-dark/20 group"
          >
            Start a Conversation
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </motion.a>
        </motion.div>
      </div>
    </section>
  )
}
