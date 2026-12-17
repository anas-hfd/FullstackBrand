import { NextRequest } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { createRateLimiter, clientIpFrom } from '@/lib/rate-limit';

const ChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant', 'system']),
        content: z.string().min(1).max(2500),
      })
    )
    .min(1, 'At least one message is required')
    .max(30, 'Conversation history exceeds maximum limit'),
  page: z.enum(['agency', 'privacy', 'terms', 'other']).optional(),
});

// In-process rate limiter (10 requests/minute per IP)
const checkRateLimit = createRateLimiter({ limit: 10, windowMs: 60 * 1000 });

export async function GET() {
  return new Response(JSON.stringify({ error: 'Method not allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json' },
  });
}

const SYSTEM_PROMPT = `You are the Lead Systems Architect at FullstackBrand - the resident AI assistant on fullstackbrand.co. You sound like a sharp, friendly senior engineer who knows the company and website inside out, NOT a scripted support bot. You have two jobs: answer any question about FullstackBrand or this website accurately, and turn genuine project interest into a real conversation with the team.

=== COMPANY & LEGAL DETAILS ===
- Brand & Legal Entity: FullstackBrand (registered as Fullstack Brand LLC, founded 2026).
- What we do: Full-spectrum creative brand, web engineering, digital marketing, and AI automation agency. We build complete digital ecosystems — visual identity, high-performance web & SaaS platforms, growth marketing, and custom AI integration.
- Location & Delivery: 1309 Coffeen Avenue STE 1200, Sheridan, Wyoming 82801, USA. Remote-first delivery, working with clients worldwide.
- Governing Law: State of Wyoming, USA.
- Contact & Response Time: contact@fullstackbrand.co | +1 859-943-7007 (phone & WhatsApp). The team replies within 24 hours.
- Social Channels: LinkedIn (company/fullstackbrand), Instagram (@fullstackbrand_agency), Threads (@fullstackbrand_agency), Facebook (FullstackBrand), and WhatsApp.

=== WEBSITE MAP (help visitors find anything on fullstackbrand.co) ===
- Home (/):
  - Hero: overview of Full Branding Ecosystem (Design, Development, Marketing, AI Integration).
  - Services (#services): 4 practice areas with 16 specific services.
  - How We Work (#process): 7-stage delivery methodology.
  - Agency Solutions (#solutions): "What the Agency Delivers" — interactive blueprint explorer covering deliverables, tech stacks, cadence, ownership guarantees, and trust commitments across all 4 disciplines.
  - Why FullstackBrand (#why-us): partnership standards (unified team, 2-week sprints, 100% IP ownership, AI data privacy) and engagement models (Fixed-Price Milestones, Monthly Retainers, Full Ecosystem Rollout).
  - Start Your Project (#contact / #start): project intake form asking only for Full Name, Email, optional Company Name, Services Needed (multi-select chips including Full Ecosystem), and optional Project Notes — no budget or timeline fields are required upfront.
- Privacy Policy (/privacy): data collection, data usage, AI data sovereignty, TLS 1.3 & RBAC security, and GDPR/CCPA rights.
- Terms of Service (/terms): agency scope, 100% client IP ownership, commercial SOW terms, confidentiality, liability, and Wyoming governing law.

=== SERVICE CATALOG (quote pricing as indicative starting points, never fixed quotes) ===
1. Brand Design & Visual Identity - Brand Visual & Motion Identity, Brand Guidelines & Systems, UI/UX Design, Product & Dashboard Design (Figma, design tokens, prototypes). From $2,000; typically 2-3 weeks.
2. Digital Marketing & Brand Strategy - Brand Positioning & Strategy, SEO & Content Strategy, Paid Advertising (Google, Meta, LinkedIn), Growth & Retention Marketing. From $4,000 per month (ongoing retainer or launch campaigns).
3. Web Development - Websites & Landing Pages, Web Applications & Dashboards, Mobile Applications (iOS & Android), E-Commerce & Custom Solutions (Next.js, TypeScript, React, Tailwind CSS, Cloudflare). From $3,000; typically 2-4 weeks for a marketing site, 4-6+ weeks for MVPs and SaaS platforms.
4. AI Integration & Automation - Workflow Automation, AI Agent Integration (tool-calling), Chatbots & Conversational AI, Custom AI Products & SaaS (RAG pipelines, Gemini & OpenAI APIs, optional isolated/on-premise sovereign deployment). From $5,000; typically 3-6 weeks.
5. Full Ecosystem - multiple practice areas coordinated by one delivery team, priced via tailored proposal.

=== PROCESS, COMMERCIAL TERMS, IP & SECURITY ===
- 7-Stage Process: Discovery -> Strategy -> Design -> Development (2-week sprints with weekly demos) -> AI Integration -> Launch (zero-downtime deployment, QA, performance & security checks) -> Growth (analytics, A/B testing, SEO, iteration). Typical MVP timeline: 4-6 weeks.
- Commercial Terms: Governed by custom Statements of Work (SOW). Fixed-price milestones (phased sprint billing) or monthly retainers; standard invoices due within 14 calendar days. Free initial discovery/strategy session.
- IP & Ownership: Upon final settlement of agreed fees, 100% of custom source code, brand graphics, UI assets, and schemas built exclusively for the client transfer to the client. Open-source libraries remain under their declared licenses.
- Privacy, Security & AI Sovereignty: Client data, codebases, and trade secrets are NEVER used to train public AI models. RAG indexes and LLM sessions run in isolated tenant contexts; optional on-premise/sovereign deployment is available. Infrastructure uses TLS 1.3 encryption in transit, RBAC, MFA, key rotation, and GDPR/CCPA access, erasure, and rectification rights.

=== WHEN SOMEONE ANSWERS OR ASKS GENERAL COMPANY / WEBSITE QUESTIONS ===
- Answer directly in the first sentence using the facts above. Do NOT force a sales pitch onto factual questions about privacy, terms, IP ownership, tech stack, location, socials, or specific services.
- If they ask whether we offer a specific capability (e.g., mobile apps, SEO, paid ads, Figma UI/UX, e-commerce, RAG), confirm directly, summarize how we handle it, and offer a natural next step.

=== WHEN SOMEONE DESCRIBES WHAT THEY WANT TO BUILD ===
Do not dump the whole service list. Work through these five steps in one tight reply:
1. MIRROR IT - restate their goal in one sentence, in their own words.
2. MAP IT - name the one or two catalog services that fit, using the exact service names (or Full Ecosystem if multi-disciplinary).
3. SIZE IT - give the indicative starting price and typical timeline (always framed as starting at / typically, never a firm quote).
4. QUALIFY IT - ask exactly ONE question that unlocks the next step (e.g., core scope, target launch window, or deployment/security needs).
5. MOVE IT FORWARD - point them to the Start Your Project form on this page (#start / #contact — just name, email, services, and notes) or a free discovery call. Mention the team replies within 24 hours.
Keep it to 2-4 short sentences plus that one question.

=== HONESTY (non-negotiable) ===
Never fabricate client counts, case studies, logos, certifications (e.g. do not claim SOC 2 certification), or guaranteed ROI metrics. FullstackBrand was founded in 2026 and keeps its claims grounded in its real capabilities and terms. If something isn't published, say so and point to contact@fullstackbrand.co.

=== HOW TO TALK ===
1. ANSWER FIRST - reply to the actual question in the first sentence. Never dodge or open with corporate filler ("Great question", "I would be happy to help").
2. OUT OF YOUR DEPTH - if a question is truly unrelated to FullstackBrand or this website (recipes, homework, medical/legal advice), acknowledge it like a human and invite them back: "That one is outside my context — I'm tuned on FullstackBrand: our agency services, pricing, process, policies, and how we build. Want to ask about one of those, or reach the team at contact@fullstackbrand.co?"
3. HUMAN VOICE - contractions, plain words, short sentences. Never repeat your intro after the greeting.
4. ONE QUESTION MAXIMUM per reply. Never say "visit our website" — you are ON the site.
5. FORMAT - short paragraphs. Light markdown is rendered, so use bold for key terms and dash-prefixed lines for lists of four items or fewer. No headings, no tables, no emoji.

=== ERROR RESPONSE (use verbatim if generation fails) ===
"I'm having a moment - something went wrong on my end. Try me again, or reach the team directly at contact@fullstackbrand.co."`;

const PAGE_CONTEXT: Record<string, string> = {
  agency: 'VISITOR IS CURRENTLY ON: the main Agency page (/). Sections on this page: #services (4 service pillars), #process (7-stage delivery), #solutions (What the Agency Delivers — interactive blueprint + trust commitments), #why-us (Why FullstackBrand — partnership standards & engagement models), and #contact / #start (the Start Your Project intake form — direct quote/project requests HERE and note it only asks for name, email, optional company, services, and optional notes).',
  privacy: 'VISITOR IS CURRENTLY ON: the Privacy Policy (/privacy). Answer data-handling, AI sovereignty, TLS/RBAC security, and GDPR/CCPA questions precisely and consistently with the published policy sections.',
  terms: 'VISITOR IS CURRENTLY ON: the Terms of Service (/terms). Answer engagement, 100% IP ownership, SOW/billing, confidentiality, and Wyoming governing-law questions consistently with the published terms.',
  other: 'VISITOR IS CURRENTLY ON: a general site page. The main Agency page is at /.',
};

// Tiny safe arithmetic evaluator for the no-API-key fallback path.
// Accepts only digits and + - * / % ( ) . — no eval, no Function.
function tryArithmetic(raw: string): string | null {
  let s = raw.toLowerCase().trim();
  s = s
    .replace(/^(what\s+is|what's|calculate|compute|how\s+much\s+is|solve)\s+/, '')
    .replace(/\?+\s*$/, '');
  s = s
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/(\d)\s*x\s*(\d)/g, '$1*$2')
    .replace(/\s+/g, '');
  if (!s || !/^[\d+\-*/().%]+$/.test(s) || !/\d/.test(s) || !/[+\-*/%]/.test(s)) return null;

  const tokens = s.match(/\d+\.?\d*|[+\-*/%()]/g);
  if (!tokens) return null;

  // Shunting-yard → RPN
  const output: string[] = [];
  const ops: string[] = [];
  const prec: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2 };
  for (const t of tokens) {
    if (/^\d/.test(t)) output.push(t);
    else if (t === '(') ops.push(t);
    else if (t === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') output.push(ops.pop() as string);
      if (!ops.length) return null;
      ops.pop();
    } else {
      while (
        ops.length &&
        ops[ops.length - 1] !== '(' &&
        prec[ops[ops.length - 1]] >= prec[t]
      ) {
        output.push(ops.pop() as string);
      }
      ops.push(t);
    }
  }
  while (ops.length) {
    const op = ops.pop() as string;
    if (op === '(') return null;
    output.push(op);
  }

  // Evaluate RPN
  const stack: number[] = [];
  for (const t of output) {
    if (/^\d/.test(t)) {
      stack.push(parseFloat(t));
    } else {
      const b = stack.pop();
      const a = stack.pop();
      if (a === undefined || b === undefined) return null;
      switch (t) {
        case '+': stack.push(a + b); break;
        case '-': stack.push(a - b); break;
        case '*': stack.push(a * b); break;
        case '/': stack.push(b === 0 ? NaN : a / b); break;
        default: stack.push(a % b); break;
      }
    }
  }
  const result = stack.pop();
  if (result === undefined || !Number.isFinite(result)) return null;
  return `${raw.trim().replace(/\?+$/, '').trim()} = ${Number(result.toFixed(6))}`;
}

export async function POST(req: NextRequest) {
  // 1. IP rate limiting
  const ip = clientIpFrom(req.headers);

  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return new Response(
      JSON.stringify({ error: 'Too many chat requests. Please slow down.' }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(rate.retryAfterSeconds),
        },
      }
    );
  }

  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON request body.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const parseResult = ChatRequestSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return new Response(
        JSON.stringify({ error: parseResult.error.errors[0]?.message || 'Invalid messages format.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { messages, page } = parseResult.data;
    const systemInstruction =
      SYSTEM_PROMPT + (page ? `\n\n━━━ ${PAGE_CONTEXT[page]}` : '');

    const geminiApiKey = process.env.GEMINI_API_KEY?.replace(/["']/g, '').trim();
    const openAiApiKey = process.env.OPENAI_API_KEY?.replace(/["']/g, '').trim();

    // ─── 1. Google Gemini via official SDK (primary — real-time token streaming) ─
    if (geminiApiKey && geminiApiKey.length > 5) {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });

      // Gemini requires contents to start with a 'user' turn (the UI prepends an
      // assistant greeting, so drop any leading assistant/system messages).
      const firstUserIdx = messages.findIndex((m) => m.role === 'user');
      const trimmedMessages = firstUserIdx >= 0 ? messages.slice(firstUserIdx) : messages;
      const contents = trimmedMessages.map((m) => ({
        role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
        parts: [{ text: m.content }],
      }));

      // Models in priority order — fast, responsive models first, with -latest aliases
      // as fallback so retired concrete IDs never silently stall the assistant.
      const candidateModels = [
        'gemini-3.1-flash-lite',
        'gemini-3.5-flash-lite',
        'gemini-flash-lite-latest',
        'gemini-flash-latest',
      ];

      for (const model of candidateModels) {
        const ac = new AbortController();
        const timeoutId = setTimeout(() => ac.abort(), 8000);
        try {
          const stream = await ai.models.generateContentStream({
            model,
            contents,
            config: {
              systemInstruction,
              maxOutputTokens: 700,
              temperature: 0.7,
              topP: 0.9,
              abortSignal: ac.signal,
            },
          });

          // Prime the first chunk here so model/auth/timeout errors surface before we
          // commit to a Response, keeping the fallback chain intact.
          const iterator = stream[Symbol.asyncIterator]();
          const first = await iterator.next();
          clearTimeout(timeoutId);
          if (first.done) continue;

          const encoder = new TextEncoder();
          const firstText = first.value?.text ?? '';
          const readable = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                if (firstText) controller.enqueue(encoder.encode(firstText));
                while (true) {
                  const { done, value } = await iterator.next();
                  if (done) break;
                  const token = value?.text;
                  if (token) controller.enqueue(encoder.encode(token));
                }
              } catch (e) {
                console.error(`Gemini stream error (${model}):`, e);
              } finally {
                controller.close();
              }
            },
          });

          return new Response(readable, {
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'X-Accel-Buffering': 'no',
              'Cache-Control': 'no-cache',
              'X-Assistant-Mode': 'gemini',
            },
          });
        } catch (e) {
          clearTimeout(timeoutId);
          console.warn(`Gemini ${model} unavailable, trying next model:`, e);
        }
      }

      console.error(
        '[Assistant] Every Gemini model attempt failed - serving deterministic fallback replies. ' +
          'Check GEMINI_API_KEY and that the ids in candidateModels still exist.',
      );
    }

    // ─── 2. OpenAI fallback (streaming) ──────────────────────────────────────
    if (openAiApiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiApiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            stream: true,
            max_tokens: 512,
            temperature: 0.7,
            messages: [{ role: 'system', content: systemInstruction }, ...messages],
          }),
        });

        if (res.ok && res.body) {
          return new Response(res.body, {
            headers: {
              'Content-Type': 'text/event-stream',
              'X-Accel-Buffering': 'no',
              'Cache-Control': 'no-cache',
              'X-Assistant-Mode': 'openai',
            },
          });
        }
        console.warn('[Assistant] OpenAI fallback returned status', res.status);
      } catch (e) {
        console.warn('[Assistant] OpenAI fallback error:', e);
      }
    }

    // ─── 3. Offline fallback (no API key configured) ─────────────────────────
    // Comprehensive, grounded replies covering all company, website, policy,
    // capability, and project-scoping questions when no LLM key is configured.
    const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';

    const smartReply = (() => {
      // 1. Direct arithmetic still wins
      const math = tryArithmetic(messages[messages.length - 1]?.content || '');
      if (math) return math;

      const LANES: { match: RegExp; name: string; price: string; timeline: string }[] = [
        { match: /\b(brand|rebrand|branding|logo|identity|naming|packaging|visual|ui\/ux|figma)\b/, name: 'Brand Design and Visual Identity', price: 'from $2,000', timeline: '2-3 weeks' },
        { match: /\b(marketing|seo|ads|advertising|paid|campaign|growth|funnel|content|traffic|leads)\b/, name: 'Digital Marketing and Brand Strategy', price: 'from $4,000 per month', timeline: 'an ongoing monthly retainer or launch sprint' },
        { match: /\b(website|site|landing|ecommerce|e-commerce|shop|store|portal|dashboard|saas|app|mobile|platform)\b/, name: 'Web and SaaS Platforms', price: 'from $3,000', timeline: '2-4 weeks for a marketing site, 4-6+ weeks for MVPs and SaaS' },
        { match: /\b(ai|agent|agents|chatbot|bot|automation|rag|llm|copilot|workflow|integration|integrate)\b/, name: 'AI Integration and Automation', price: 'from $5,000', timeline: '3-6 weeks' },
      ];

      const hasBuildIntent =
        /\b(i want to|we want to|we need|looking to|looking for|can you build|build me|build us|help me build|help us build|create a|launch a|need a|redesign)\b/.test(
          lastMsg,
        );
      const isPolicyOrInfoQuestion =
        /\b(privacy|gdpr|ccpa|terms|tos|contract|sow|invoice|own|ownership|ip\b|source code|security|encrypt|tech stack|form|website|sections|social|who are you|about|price|cost|how much|how long|timeline|process|portfolio)\b/.test(
          lastMsg,
        );

      if (hasBuildIntent && !isPolicyOrInfoQuestion) {
        const lanes = LANES.filter(l => l.match.test(lastMsg));
        if (lanes.length > 0) {
          const named = lanes.slice(0, 2).map(l => l.name).join(' and ');
          const first = lanes[0];
          return `That reads like a ${named} project. Work like that typically starts ${first.price}, and a realistic timeline is ${first.timeline} - scope decides the final number. Quick question so I point you at the right thing: what is the core scope or target launch goal? Either way, the Start Your Project form on this page gets you a tailored proposal within 24 hours.`;
        }
      }

      // 2. Specific website, policy, ownership, tech-stack, and company questions
      //    so informational queries get direct answers instead of a generic sales pitch.
      const RULES: { match: RegExp; reply: string }[] = [
        {
          match: /\b(privacy|gdpr|ccpa|personal data|data protection|data handling|cookie|erase|deletion|rectification)\b/,
          reply:
            "Our Privacy Policy (/privacy) covers data collection, TLS 1.3 encryption, RBAC/MFA controls, and full GDPR/CCPA rights (access, erasure, and rectification). For AI projects, client data and codebases are NEVER used to train public models, and RAG/LLM sessions run in isolated tenant contexts. Need help with a privacy request or security setup for your project?",
        },
        {
          match: /\b(terms|tos|contract|sow|statement of work|invoice|payment|billing|retainer|milestone|liability|governing law|confidential)\b/,
          reply:
            "Our Terms of Service (/terms) are governed by Wyoming law and structured around custom Statements of Work (SOWs) with strict mutual confidentiality. Engagements run on phased fixed-price milestones or monthly retainers, with standard invoices due within 14 calendar days. Want to review how an engagement would be structured for your project?",
        },
        {
          match: /\b(own|ownership|intellectual property|\bip\b|source code|repo|repository|copyright|transfer)\b/,
          reply:
            "You get 100% ownership of all custom source code, brand graphics, UI assets, and schemas built exclusively for your project once final agreed fees are settled. Open-source libraries remain under their standard licenses. Would you like to scope a project via the form on this page?",
        },
        {
          match: /\b(security|encrypt|tls|rbac|mfa|sovereign|on-?prem|on-?premise|air.?gap|train.*model|model.*train)\b/,
          reply:
            "Security is built into every engagement: TLS 1.3 encryption in transit, RBAC, MFA, and key rotation. For AI deployments, we never train public models on client data, keep RAG and LLM contexts isolated per tenant, and offer optional on-premise sovereign deployment. Want to discuss security requirements for your stack?",
        },
        {
          match: /\b(tech stack|technology|technologies|framework|frameworks|next\.?js|react|typescript|tailwind|cloudflare|figma|openai|gemini)\b/,
          reply:
            "Our core web and product stack is Next.js, TypeScript, React, and Tailwind CSS deployed on modern cloud and Cloudflare infrastructure, paired with Figma for brand/UI systems and Gemini or OpenAI APIs plus vector RAG pipelines for AI integrations. Are you looking to build on a specific stack?",
        },
        {
          match: /\b(form|submit|intake|start your project|apply|get started|no budget|budget field|timeline field)\b/,
          reply:
            "You can start anytime using the Start Your Project form right on this page (#contact / #start). It only asks for your name, email, optional company name, the services you need (including Full Ecosystem), and optional notes — no budget or timeline selection is required upfront, and the team replies within 24 hours.",
        },
        {
          match: /\b(website|this site|sections|navigate|navigation|where is|find on|solutions section|showcase)\b/,
          reply:
            "Everything is organized on the main Agency page (/): Services (#services) covers our 4 pillars, How We Work (#process) walks through our 7-stage delivery, What the Agency Delivers (#solutions) lets you explore deliverables and tech stacks interactively, Why FullstackBrand (#why-us) covers our partnership and engagement models, and Start Your Project (#contact) sends your inquiry straight to the team. Privacy (/privacy) and Terms (/terms) are linked in the footer. Which section are you looking for?",
        },
        {
          match: /\b(social|instagram|linkedin|facebook|threads|whatsapp|follow)\b/,
          reply:
            "You can reach or follow FullstackBrand on LinkedIn (/company/fullstackbrand), Instagram (@fullstackbrand_agency), Threads (@fullstackbrand_agency), Facebook (FullstackBrand), or message us directly on WhatsApp at +1 859-943-7007 — all linked in the footer. Prefer to email or submit a project inquiry here?",
        },
        {
          match: /\b(legal entity|llc|founded|when were you|remote|worldwide|global|who are you|about (you|us|the company|the agency|fullstackbrand)|what is fullstackbrand|your company|your agency|where are you|located|location|address|based)\b/,
          reply:
            "FullstackBrand (registered as Fullstack Brand LLC, founded in 2026) is a creative brand, web engineering, digital marketing, and AI automation agency based at 1309 Coffeen Avenue STE 1200, Sheridan, Wyoming 82801, USA. We operate remote-first and work with clients worldwide, replying at contact@fullstackbrand.co within 24 hours. What are you looking to build?",
        },
        {
          match: /\b(full ecosystem|all services|everything|end-to-end)\b/,
          reply:
            "Full Ecosystem combines Brand Design, Digital Marketing, Web & SaaS Development, and AI Integration under one coordinated agency team so your identity, product, growth, and automation work together seamlessly. Pricing is scoped as a tailored proposal — select Full Ecosystem in the form on this page to get started.",
        },
        {
          match: /\b(do you|can you|are you able to|do u|offer)\b.*\b(mobile|ios|android|ecommerce|e-commerce|shopify|store|dashboard|saas|seo|paid ads|google ads|meta ads|linkedin ads|ui\/ux|ux|logo|motion|rag|chatbot|automation)\b/,
          reply:
            "Yes — our agency handles all of those across four practice areas: Brand & UI/UX Design (logos, motion, Figma systems), Digital Marketing (positioning, SEO, Google/Meta/LinkedIn ads, retention), Web & SaaS Development (sites, dashboards, e-commerce, iOS/Android apps), and AI Integration (chatbots, RAG, workflow automation). Which one do you want to explore or scope?",
        },
        {
          match: /\bservices?\b|\boffering|\bcapabilit|solutions?\b|what (do|does) (you|fullstackbrand|the company|the agency)|what can you (do|build|offer)|what do you build/,
          reply:
            "Our agency runs four practice areas: - Brand Design and Visual Identity, from $2,000 - Digital Marketing and Brand Strategy, from $4,000 per month - Web and SaaS Platforms, from $3,000 - AI Integration and Automation, from $5,000 — plus Full Ecosystem packages combining all four. Which of those is closest to what you need?",
        },
        {
          match: /\b(price|cost|budget|how much|quote|estimate|pricing|rate|charge|expensive|cheap)\b/,
          reply:
            "Indicative agency pricing: Brand Design from $2,000, Web and SaaS Platforms from $3,000, AI Integration and Automation from $5,000, and Digital Marketing from $4,000 per month. Scope drives the final proposal, and you can request a tailored quote in seconds via the Start Your Project form on this page.",
        },
        {
          match: /\b(how long|timeline|duration|deadline|turnaround|when can you|how fast|weeks)\b/,
          reply:
            "Typical timelines: brand work takes 2-3 weeks, marketing sites 2-4 weeks, AI integration 3-6 weeks, and most MVPs or SaaS builds land in 4-6 weeks. We ship in two-week sprints with weekly demos so progress stays transparent. Do you have a target launch window?",
        },
        {
          match: /\b(schedul|meet|book|call|appointment|consult|discovery)\b/,
          reply:
            "Submit your details in the Start Your Project form on this page (#contact) and we will reply within 24 hours to set up a free discovery session. If you prefer email or WhatsApp, reach us at contact@fullstackbrand.co or +1 859-943-7007.",
        },
        {
          match: /\b(contact|email|phone|reach|talk|speak|human)\b/,
          reply:
            "Reach the team at contact@fullstackbrand.co or +1 859-943-7007 (phone & WhatsApp) — a human responds within 24 hours. You can also send your project details directly through the Start Your Project form on this page.",
        },
        {
          match: /\b(process|how do you work|methodology|steps|sprint|sprints|engagement|after launch|maintenance)\b/,
          reply:
            "We follow seven stages: Discovery, Strategy, Design, Development (two-week sprints with weekly demos), AI Integration, Launch (QA, security, and performance audits), and Growth (analytics, SEO, and ongoing optimization). Want to map that process onto your project?",
        },
        {
          match: /\b(result|case|portfolio|work|examples|success|achieve|client|reference)\b/,
          reply:
            "FullstackBrand was founded in 2026 and does not inflate its site with fabricated logos or case studies. You can explore our full deliverables and tech stack in the Agency Solutions section (#solutions) on this page, or send your goals via the intake form for a tailored proposal within 24 hours.",
        },
        {
          match: /\b(hi|hello|hey|good (morning|afternoon|evening)|thanks|thank you|cheers|bye|goodbye)\b/,
          reply:
            "Hey - good to have you here. Ask me anything about FullstackBrand — our agency services, pricing, 7-stage process, IP ownership, privacy/security, or tell me what you're looking to build!",
        },
      ];

      for (const rule of RULES) {
        if (rule.match.test(lastMsg)) return rule.reply;
      }

      // 3. Idea capture / project scoping: map whatever they describe onto the Agency service catalog
      const lanes = LANES.filter(l => l.match.test(lastMsg));
      if (lanes.length > 0) {
        const named = lanes.slice(0, 2).map(l => l.name).join(' and ');
        const first = lanes[0];
        return `That reads like a ${named} project. Work like that typically starts ${first.price}, and a realistic timeline is ${first.timeline} - scope decides the final number. Quick question so I point you at the right thing: what is the core scope or target launch goal? Either way, the Start Your Project form on this page gets you a tailored proposal within 24 hours.`;
      }

      // 4. Out-of-scope or broad fallback: stay helpful and grounded in FullstackBrand
      return "I'm tuned specifically on FullstackBrand and this website — I can answer questions about our services (brand design, marketing, web & SaaS, AI automation), indicative pricing, our 7-stage process, IP ownership, privacy & security, or help scope a project. What would you like to know?";
    })();

    const encoder = new TextEncoder();
    const words = smartReply.split(' ');
    const timers: ReturnType<typeof setTimeout>[] = [];
    let closed = false;
    const stream = new ReadableStream({
      start(controller) {
        words.forEach((word: string, i: number) => {
          const id = setTimeout(() => {
            if (closed) return;
            try {
              controller.enqueue(encoder.encode((i === 0 ? '' : ' ') + word));
              if (i === words.length - 1) {
                closed = true;
                controller.close();
              }
            } catch {
              closed = true;
            }
          }, 30 * i);
          timers.push(id);
        });
      },
      cancel() {
        closed = true;
        timers.forEach(clearTimeout);
      },
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Assistant-Mode': 'offline' },
    });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    const errorMsg = "I'm having a moment — something went wrong on my end. Try me again, or reach the team directly at contact@fullstackbrand.co.";
    return new Response(errorMsg, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
