import type { Metadata } from 'next'
import Hero from '@/components/Hero'
import Services from '@/components/Services'
import ProcessTimeline from '@/components/ProcessTimeline'
import AgencyShowcase from '@/components/AgencyShowcase'
import ValueSection from '@/components/ValueSection'
import LeadForm from '@/components/LeadForm'

const SITE_URL = 'https://www.fullstackbrand.co'

export const metadata: Metadata = {
  title: 'FullstackBrand | Creative Brand & AI Automation Agency',
  description:
    'FullstackBrand is a creative brand and AI automation agency delivering visual identity systems, high-performance web & SaaS engineering, digital marketing, and custom AI integration.',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'FullstackBrand | Creative Brand Experience & AI Agency',
    description:
      'We craft bold visual identities, automated AI workflows, high-performance web platforms, and growth-driven marketing strategies.',
    url: SITE_URL,
    siteName: 'FullstackBrand',
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'FullstackBrand — Creative Brand & AI Automation Agency',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FullstackBrand | Creative Brand Experience & AI Agency',
    description:
      'Bold branding. Intelligent automation. High-performance web. Growth marketing. FullstackBrand is your full branding ecosystem partner.',
    images: ['/og-image.png'],
    site: '@fullstackbrand',
    creator: '@fullstackbrand',
  },
  icons: {
    icon: '/logos/Logomark.png?v=2',
    shortcut: '/logos/Logomark.png?v=2',
    apple: '/logos/Logomark.png?v=2',
  },
}

export default function HomePage() {
  return (
    <div
      className="relative pb-12 bg-canvas-light dark:bg-canvas-dark text-slate-900 dark:text-white min-h-screen"
      data-theme-route="agency"
    >
      <Hero />
      <Services />
      <ProcessTimeline />
      <AgencyShowcase />
      <ValueSection />
      <LeadForm />
    </div>
  )
}
