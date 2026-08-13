'use client'

import { motion } from 'framer-motion'
import { BadgeCheck, Clock, ExternalLink, GitBranch, Stamp } from 'lucide-react'
import { useRef, useState } from 'react'
import { useAuth } from '@/lib/auth'
import type { Project } from '@/lib/projects'
import { ReadinessGauge } from '@/components/readiness-gauge'

export function ProjectCard({
  project,
  onOpen,
  onEndorse,
}: {
  project: Project
  onOpen: () => void
  onEndorse: (id: string) => void
}) {
  const { isFaculty } = useAuth()
  const ref = useRef<HTMLButtonElement>(null)
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false })

  function handleMove(e: React.MouseEvent) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    })
  }

  return (
    <motion.button
      ref={ref}
      layout
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      onClick={onOpen}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:border-primary/40"
    >
      {/* mouse spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: spot.active
            ? `radial-gradient(340px circle at ${spot.x}% ${spot.y}%, color-mix(in oklch, var(--color-primary) 16%, transparent), transparent 70%)`
            : undefined,
        }}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          {project.verified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              Verified Passport
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">
              <Clock className="h-3 w-3" />
              Pending Endorsement
            </span>
          )}
        </div>
        <ReadinessGauge score={project.score} />
      </div>

      <h3 className="relative mt-4 text-pretty text-base font-semibold leading-snug text-card-foreground">
        {project.title}
      </h3>

      <div className="relative mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
        <span className="text-foreground/90">{project.student}</span>
        <span aria-hidden>•</span>
        <span className="font-mono text-xs">{project.roll}</span>
      </div>

      <div className="relative mt-4 flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="relative mt-5 flex items-center gap-3 border-t border-border pt-4 text-sm">
        <span
          role="link"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation()
            window.open(project.github, '_blank', 'noopener')
          }}
          className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <GitBranch className="h-4 w-4" />
          Repository
        </span>
        <span
          role="link"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation()
            window.open(project.demo, '_blank', 'noopener')
          }}
          className="inline-flex items-center gap-1.5 text-primary transition-colors hover:text-primary/80"
        >
          <ExternalLink className="h-4 w-4" />
          Live Demo
        </span>
        {isFaculty && !project.verified ? (
          <span
            role="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation()
              onEndorse(project.id)
            }}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-primary/50 bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-[0_0_18px_-6px_var(--color-primary)] transition-all hover:bg-primary/90"
          >
            <Stamp className="h-3.5 w-3.5" />
            Endorse & Seal
          </span>
        ) : (
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
            <BadgeCheck className="h-3.5 w-3.5" />
            Passport
          </span>
        )}
      </div>
    </motion.button>
  )
}
