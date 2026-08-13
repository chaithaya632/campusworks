export type CheckStatus = 'pass' | 'fail' | 'pending'

export type EvidenceCheck = {
  label: string
  detail: string
  status: CheckStatus
}

export type TimelineEvent = {
  label: string
  date: string
  done: boolean
}

export type Project = {
  id: string
  title: string
  student: string
  roll: string
  email: string
  score: number
  verified: boolean
  tags: string[]
  github: string
  demo: string
  summary: string
  checks: EvidenceCheck[]
  timeline: TimelineEvent[]
}

export const EVIDENCE_STEPS = [
  'Institutional Email Validation',
  'GitHub Repository Ownership',
  'Live Deployment HTTP 200 Ping',
  'Tech Stack File Audit',
  'Gemini AI README Health Rating',
  'Faculty Endorsement Status',
] as const

export const FILTERS = [
  'All',
  'React',
  'Python',
  'Cybersecurity',
  'AI/ML',
  'PostgreSQL',
] as const

function buildChecks(verified: boolean, notes: string[]): EvidenceCheck[] {
  const base: CheckStatus[] = verified
    ? ['pass', 'pass', 'pass', 'pass', 'pass', 'pass']
    : ['pass', 'pass', 'fail', 'pass', 'pass', 'pending']
  return EVIDENCE_STEPS.map((label, i) => ({
    label,
    detail: notes[i],
    status: base[i],
  }))
}

export const PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'SentinelMesh — Zero-Trust Intrusion Detector',
    student: 'Aarav Mehta',
    roll: 'CS21B042',
    email: 'aarav.mehta@college.edu',
    score: 94,
    verified: true,
    tags: ['Python', 'FastAPI', 'Cybersecurity', 'PostgreSQL'],
    github: 'https://github.com/aaravm/sentinelmesh',
    demo: 'https://sentinelmesh.vercel.app',
    summary:
      'A zero-trust network intrusion detection system that fingerprints anomalous traffic using an ensemble of statistical detectors and a lightweight ML classifier. Ships with a real-time dashboard and PostgreSQL-backed alert forensics.',
    checks: buildChecks(true, [
      'Verified aarav.mehta@college.edu via institutional MX record.',
      'Repository owned by @aaravm, 214 commits across 9 months.',
      'Deployment responded 200 OK in 180ms from 3 regions.',
      'requirements.txt confirms FastAPI, scikit-learn, asyncpg.',
      'Gemini rated README 9.1/10 — clear setup, architecture diagram present.',
      'Endorsed by Dr. S. Rao, Dept. of Computer Science.',
    ]),
    timeline: [
      { label: 'Project Started', date: 'Jan 2025', done: true },
      { label: 'First Commit', date: 'Feb 2025', done: true },
      { label: 'Live Deployment', date: 'Aug 2025', done: true },
      { label: 'Verified Passport', date: 'Sep 2025', done: true },
    ],
  },
  {
    id: 'p2',
    title: 'LeafLogic — Crop Disease Vision Model',
    student: 'Priya Nair',
    roll: 'AI22B117',
    email: 'priya.nair@college.edu',
    score: 88,
    verified: true,
    tags: ['AI/ML', 'Python', 'React'],
    github: 'https://github.com/priyanair/leaflogic',
    demo: 'https://leaflogic.vercel.app',
    summary:
      'LeafLogic is a convolutional vision model that diagnoses 38 crop diseases from a single leaf photo, deployed as a React PWA for offline field use by smallholder farmers.',
    checks: buildChecks(true, [
      'Verified priya.nair@college.edu via institutional MX record.',
      'Repository owned by @priyanair, 156 commits.',
      'Deployment responded 200 OK in 240ms.',
      'package.json + requirements.txt audited — TensorFlow, Vite, React.',
      'Gemini rated README 8.6/10 — strong dataset citation.',
      'Endorsed by Prof. K. Menon, School of AI.',
    ]),
    timeline: [
      { label: 'Project Started', date: 'Mar 2025', done: true },
      { label: 'First Commit', date: 'Mar 2025', done: true },
      { label: 'Live Deployment', date: 'Jul 2025', done: true },
      { label: 'Verified Passport', date: 'Aug 2025', done: true },
    ],
  },
  {
    id: 'p3',
    title: 'QuantaDesk — Realtime Support Analytics',
    student: 'Rohan Gupta',
    roll: 'CS21B009',
    email: 'rohan.gupta@college.edu',
    score: 61,
    verified: false,
    tags: ['React', 'PostgreSQL', 'Python'],
    github: 'https://github.com/rohang/quantadesk',
    demo: 'https://quantadesk-demo.vercel.app',
    summary:
      'A realtime helpdesk analytics console streaming ticket sentiment and SLA breaches. Currently pending verification — the live deployment is intermittently unreachable.',
    checks: buildChecks(false, [
      'Verified rohan.gupta@college.edu via institutional MX record.',
      'Repository owned by @rohang, 73 commits.',
      'Deployment returned 503 — server sleeping, retry scheduled.',
      'package.json confirms React, Recharts, Prisma.',
      'Gemini rated README 7.2/10 — missing environment setup.',
      'Awaiting faculty endorsement submission.',
    ]),
    timeline: [
      { label: 'Project Started', date: 'Apr 2025', done: true },
      { label: 'First Commit', date: 'Apr 2025', done: true },
      { label: 'Live Deployment', date: 'Jun 2025', done: true },
      { label: 'Verified Passport', date: 'Pending', done: false },
    ],
  },
  {
    id: 'p4',
    title: 'CipherVault — Passwordless Auth Gateway',
    student: 'Ananya Iyer',
    roll: 'SE20B088',
    email: 'ananya.iyer@college.edu',
    score: 91,
    verified: true,
    tags: ['Cybersecurity', 'React', 'PostgreSQL'],
    github: 'https://github.com/ananyai/ciphervault',
    demo: 'https://ciphervault.vercel.app',
    summary:
      'A WebAuthn-based passwordless authentication gateway with hardware key support, replay-resistant challenges, and an audit-grade session ledger stored in PostgreSQL.',
    checks: buildChecks(true, [
      'Verified ananya.iyer@college.edu via institutional MX record.',
      'Repository owned by @ananyai, 198 commits.',
      'Deployment responded 200 OK in 150ms.',
      'package.json audited — @simplewebauthn, Next.js, Drizzle.',
      'Gemini rated README 9.4/10 — threat model documented.',
      'Endorsed by Dr. V. Kapoor, Security Lab.',
    ]),
    timeline: [
      { label: 'Project Started', date: 'Dec 2024', done: true },
      { label: 'First Commit', date: 'Jan 2025', done: true },
      { label: 'Live Deployment', date: 'Jun 2025', done: true },
      { label: 'Verified Passport', date: 'Jul 2025', done: true },
    ],
  },
  {
    id: 'p5',
    title: 'NimbusNote — Collaborative Markdown Cloud',
    student: 'Kabir Singh',
    roll: 'CS22B201',
    email: 'kabir.singh@college.edu',
    score: 72,
    verified: false,
    tags: ['React', 'AI/ML'],
    github: 'https://github.com/kabirs/nimbusnote',
    demo: 'https://nimbusnote-demo.vercel.app',
    summary:
      'Realtime collaborative markdown editor with an AI summarize-on-save assistant. Pending verification while the tech-stack audit reconciles a missing lockfile.',
    checks: buildChecks(false, [
      'Verified kabir.singh@college.edu via institutional MX record.',
      'Repository owned by @kabirs, 44 commits.',
      'Deployment returned 500 — build error on last push.',
      'package.json present, lockfile missing — audit incomplete.',
      'Gemini rated README 6.8/10 — sparse feature list.',
      'Awaiting faculty endorsement submission.',
    ]),
    timeline: [
      { label: 'Project Started', date: 'May 2025', done: true },
      { label: 'First Commit', date: 'May 2025', done: true },
      { label: 'Live Deployment', date: 'Jul 2025', done: true },
      { label: 'Verified Passport', date: 'Pending', done: false },
    ],
  },
  {
    id: 'p6',
    title: 'GridPulse — Renewable Load Forecaster',
    student: 'Meera Krishnan',
    roll: 'DS21B056',
    email: 'meera.krishnan@college.edu',
    score: 96,
    verified: true,
    tags: ['AI/ML', 'Python', 'FastAPI', 'PostgreSQL'],
    github: 'https://github.com/meerak/gridpulse',
    demo: 'https://gridpulse.vercel.app',
    summary:
      'GridPulse forecasts renewable energy load with a temporal fusion transformer, exposing predictions through a FastAPI service and a React operations dashboard backed by TimescaleDB.',
    checks: buildChecks(true, [
      'Verified meera.krishnan@college.edu via institutional MX record.',
      'Repository owned by @meerak, 287 commits.',
      'Deployment responded 200 OK in 130ms.',
      'requirements.txt audited — PyTorch, FastAPI, TimescaleDB.',
      'Gemini rated README 9.6/10 — reproducible benchmarks.',
      'Endorsed by Dr. A. Bose, Data Science Dept.',
    ]),
    timeline: [
      { label: 'Project Started', date: 'Nov 2024', done: true },
      { label: 'First Commit', date: 'Dec 2024', done: true },
      { label: 'Live Deployment', date: 'May 2025', done: true },
      { label: 'Verified Passport', date: 'Jun 2025', done: true },
    ],
  },
]
