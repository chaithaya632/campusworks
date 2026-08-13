'use client'

import { AnimatePresence, motion } from 'framer-motion'
import {
  BadgeCheck,
  Check,
  Clock,
  ExternalLink,
  Globe,
  ListChecks,
  Lock,
  Sparkles,
  Stamp,
  X,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/lib/auth'
import type { Project } from '@/lib/projects'
import { ReadinessGauge } from '@/components/readiness-gauge'

export function PassportModal({
  project,
  onClose,
  onEndorse,
}: {
  project: Project | null
  onClose: () => void
  onEndorse: (id: string) => void
}) {
  const { isFaculty, isStudent } = useAuth()
  const [tab, setTab] = useState<'evidence' | 'summary'>('evidence')

  return (
    <AnimatePresence onExitComplete={() => setTab('evidence')}>
      {project && (
        <motion.div
          className="fixed inset-0 z-50 flex items-stretch justify-center p-0 sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="relative z-10 flex w-full max-w-6xl flex-col overflow-hidden rounded-none border-border bg-card shadow-2xl sm:max-h-[88vh] sm:rounded-2xl sm:border lg:flex-row"
          >
            {/* LEFT: evidence */}
            <div className="flex min-w-0 flex-1 flex-col border-b border-border lg:border-b-0 lg:border-r">
              <div className="flex items-start justify-between gap-4 border-b border-border p-5">
                <div className="min-w-0">
                  {project.verified ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified Passport
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">
                      <Clock className="h-3.5 w-3.5" />
                      Pending Verification
                    </span>
                  )}
                  <h2 className="mt-3 text-pretty text-lg font-semibold leading-snug text-card-foreground">
                    {project.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {project.student} · <span className="font-mono text-xs">{project.roll}</span>
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">{project.email}</p>
                </div>
                <ReadinessGauge score={project.score} size={84} />
              </div>

              {/* tabs */}
              <div className="flex gap-1 border-b border-border px-3">
                <TabButton active={tab === 'evidence'} onClick={() => setTab('evidence')}>
                  <ListChecks className="h-4 w-4" /> Evidence
                </TabButton>
                <TabButton active={tab === 'summary'} onClick={() => setTab('summary')}>
                  <Sparkles className="h-4 w-4" /> Explain This Project
                </TabButton>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {tab === 'evidence' ? (
                  <ul className="space-y-2.5">
                    {project.checks.map((c, i) => (
                      <li
                        key={c.label}
                        className="flex gap-3 rounded-lg border border-border bg-secondary/40 p-3"
                      >
                        <span className="mt-0.5 shrink-0">
                          {c.status === 'pass' ? (
                            <Check className="h-4 w-4 text-primary" />
                          ) : c.status === 'fail' ? (
                            <XCircle className="h-4 w-4 text-destructive" />
                          ) : (
                            <Clock className="h-4 w-4 text-warning" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-card-foreground">
                            {i + 1}. {c.label}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            {c.detail}
                          </p>

                          {/* Faculty Endorsement is the only human-controlled check */}
                          {i === 5 && c.status !== 'pass' && isFaculty && (
                            <button
                              onClick={() => onEndorse(project.id)}
                              className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-primary/50 bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-[0_0_18px_-6px_var(--color-primary)] transition-all hover:bg-primary/90"
                            >
                              <Stamp className="h-3.5 w-3.5" />
                              Endorse &amp; Seal
                            </button>
                          )}
                          {i === 5 && c.status !== 'pass' && isStudent && (
                            <p className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/50 px-2 py-1 text-[11px] font-medium text-muted-foreground">
                              <Lock className="h-3 w-3" />
                              Locked — only faculty can approve this step
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-primary">
                        <Sparkles className="h-3.5 w-3.5" /> Gemini AI Summary
                      </p>
                      <p className="text-sm leading-relaxed text-foreground/90">
                        {project.summary}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* timeline */}
                <div className="mt-6">
                  <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Authenticity Timeline
                  </p>
                  <ol className="relative ml-1 border-l border-border pl-5">
                    {project.timeline.map((t) => (
                      <li key={t.label} className="relative pb-4 last:pb-0">
                        <span
                          className={`absolute -left-[26px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                            t.done
                              ? 'border-primary bg-primary shadow-[0_0_10px_-1px_var(--color-primary)]'
                              : 'border-warning bg-card'
                          }`}
                        />
                        <p className="text-sm text-card-foreground">{t.label}</p>
                        <p className="font-mono text-xs text-muted-foreground">{t.date}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>

            {/* RIGHT: live preview */}
            <div className="flex w-full flex-col lg:w-[46%]">
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                  <Globe className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate font-mono">{project.demo}</span>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative min-h-[280px] flex-1 bg-background">
                <iframe
                  src={project.demo}
                  title={`${project.title} live preview`}
                  className="h-full w-full"
                  sandbox="allow-scripts allow-same-origin"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
                  <p className="rounded-lg bg-card/80 px-3 py-2 text-xs text-muted-foreground backdrop-blur-sm">
                    Live deployment preview
                  </p>
                </div>
              </div>
              <div className="border-t border-border p-4">
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_-6px_var(--color-primary)] transition-all hover:bg-primary/90"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open Live Site
                </a>
              </div>
            </div>

            {/* desktop close */}
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-20 hidden rounded-md bg-card/70 p-1.5 text-muted-foreground backdrop-blur transition-colors hover:bg-secondary hover:text-foreground lg:block"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`relative inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors ${
        active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {children}
      {active && (
        <motion.span
          layoutId="passport-tab"
          className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary"
        />
      )}
    </button>
  )
}
