'use client'

import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { Plus, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AuthModal } from '@/components/auth-modal'
import { PassportModal } from '@/components/passport-modal'
import { ProjectCard } from '@/components/project-card'
import { SiteHeader, type ViewMode } from '@/components/site-header'
import { SubmitModal } from '@/components/submit-modal'
import { useAuth } from '@/lib/auth'
import { PROJECTS, type Project } from '@/lib/projects'

export default function Page() {
  const { isStudent, isFaculty } = useAuth()
  const [projects, setProjects] = useState<Project[]>(PROJECTS)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [view, setView] = useState<ViewMode>('showcase')
  const [submitOpen, setSubmitOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [active, setActive] = useState<Project | null>(null)

  const effectiveView: ViewMode = isFaculty ? view : 'showcase'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((p) => {
      const matchesView = effectiveView === 'review' ? !p.verified : true
      const matchesFilter = filter === 'All' || p.tags.includes(filter)
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.student.toLowerCase().includes(q) ||
        p.roll.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      return matchesView && matchesFilter && matchesQuery
    })
  }, [projects, query, filter, effectiveView])

  const verifiedCount = projects.filter((p) => p.verified).length
  const pendingCount = projects.length - verifiedCount

  function handleEndorse(id: string) {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p
        const checks = p.checks.map((c, i) =>
          i === 5
            ? {
                ...c,
                status: 'pass' as const,
                detail: 'Faculty endorsement sealed via one-click admin review.',
              }
            : c,
        )
        const timeline = p.timeline.map((t) =>
          t.label === 'Verified Passport'
            ? { ...t, done: true, date: 'Just now' }
            : t,
        )
        return {
          ...p,
          verified: true,
          score: Math.max(p.score, 90),
          checks,
          timeline,
        }
      }),
    )
    setActive((cur) => (cur && cur.id === id ? { ...cur, verified: true } : cur))
  }

  return (
    <div className="min-h-dvh">
      <SiteHeader
        query={query}
        onQuery={setQuery}
        filter={filter}
        onFilter={setFilter}
        onSubmit={() => setSubmitOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        view={effectiveView}
        onView={setView}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <section className="mb-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-balance text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
                {effectiveView === 'review'
                  ? 'Faculty review queue — projects awaiting endorsement'
                  : 'Evidence-based verification for student technical projects'}
              </h2>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                {effectiveView === 'review'
                  ? 'Review each candidate’s automated evidence and seal a Verification Passport with one click. Endorsement is the only check faculty control.'
                  : 'Every passport is earned through six automated checks — institutional email, GitHub ownership, a live HTTP 200 ping, a tech-stack file audit, an AI README rating, and faculty endorsement.'}
              </p>
            </div>
            <div className="flex gap-6">
              <Stat value={`${projects.length}`} label="Projects" />
              {effectiveView === 'review' ? (
                <Stat value={`${pendingCount}`} label="Pending" accent />
              ) : (
                <Stat value={`${verifiedCount}`} label="Verified" accent />
              )}
            </div>
          </div>
        </section>

        <LayoutGroup>
          <motion.div
            layout
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onOpen={() => setActive(p)}
                  onEndorse={handleEndorse}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
            <ShieldCheck className="h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              {effectiveView === 'review'
                ? 'No projects are awaiting endorsement. The queue is clear.'
                : 'No projects match your search or filter.'}
            </p>
          </div>
        )}
      </main>

      {/* Mobile FAB — students only */}
      {isStudent && (
        <button
          onClick={() => setSubmitOpen(true)}
          aria-label="Submit project"
          className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-primary/50 bg-primary text-primary-foreground shadow-[0_0_28px_-4px_var(--color-primary)] transition-transform active:scale-95 sm:hidden"
        >
          <Plus className="h-6 w-6" />
        </button>
      )}

      <SubmitModal 
        open={submitOpen} 
        onClose={() => setSubmitOpen(false)} 
        onSuccess={(data) => {
          setProjects(prev => [{
            id: data.id || Date.now().toString(),
            title: data.title,
            student: data.student_email.split('@')[0],
            roll: 'NEW',
            email: data.student_email,
            score: data.readiness_score,
            verified: false,
            tags: data.tech_stack || [],
            github: data.repo_url,
            demo: data.live_url,
            summary: data.ai_summary,
            checks: [
              { label: 'Automated Verification', detail: 'Checks passed', status: 'pass' },
              { label: 'Faculty Endorsement', detail: 'Pending review', status: 'pending' }
            ],
            timeline: []
          }, ...prev])
        }}
      />
      <PassportModal project={active} onClose={() => setActive(null)} onEndorse={handleEndorse} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  )
}

function Stat({
  value,
  label,
  accent,
}: {
  value: string
  label: string
  accent?: boolean
}) {
  return (
    <div className="text-right">
      <div
        className={`font-mono text-2xl font-semibold tabular-nums ${
          accent ? 'text-primary' : 'text-foreground'
        }`}
        style={accent ? { textShadow: '0 0 20px color-mix(in oklch, var(--color-primary) 45%, transparent)' } : undefined}
      >
        {value}
      </div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  )
}
