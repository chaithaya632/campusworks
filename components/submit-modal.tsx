'use client'

import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { BadgeCheck, Check, Info, Loader2, Radar, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth'
import { EVIDENCE_STEPS, FILTERS } from '@/lib/projects'
import { verifyAndSubmitProject } from '@/app/actions/verify'

type Phase = 'form' | 'scanning' | 'done'

const TECH_OPTIONS = FILTERS.filter((f) => f !== 'All')

const GITHUB_URL = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/i

function isValidHttpUrl(value: string) {
  try {
    const u = new URL(value.trim())
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.includes('.')
  } catch {
    return false
  }
}

export function SubmitModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess?: (project: any) => void }) {
  const { identity, isStudent, studentSubmitted, markSubmitted } = useAuth()
  const [phase, setPhase] = useState<Phase>('form')
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    title: '',
    email: '',
    github: '',
    demo: '',
  })
  const [tech, setTech] = useState<string[]>([])
  const [verificationError, setVerificationError] = useState<string | null>(null)

  // Prefill the authenticated student's institutional email
  useEffect(() => {
    if (open && isStudent && identity.email) {
      setForm((f) => (f.email ? f : { ...f, email: identity.email }))
    }
  }, [open, isStudent, identity.email])

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setPhase('form')
        setStep(0)
        setForm({ title: '', email: '', github: '', demo: '' })
        setTech([])
        setVerificationError(null)
      }, 250)
      return () => clearTimeout(t)
    }
  }, [open])

  useEffect(() => {
    if (phase !== 'scanning') return
    let isCancelled = false

    const runVerification = async () => {
      try {
        const result = await verifyAndSubmitProject({
          title: form.title,
          studentEmail: form.email,
          repoUrl: form.github,
          liveUrl: form.demo,
          techStack: tech
        })
        if (!isCancelled) {
          if (result.success) {
            setStep(EVIDENCE_STEPS.length)
            setPhase('done')
            if (onSuccess) onSuccess(result.data.project)
          } else {
            setVerificationError(result.error || 'Verification failed')
            setPhase('form')
            setStep(0)
          }
        }
      } catch (err) {
        if (!isCancelled) {
          setVerificationError('An unexpected error occurred')
          setPhase('form')
          setStep(0)
        }
      }
    }

    runVerification()

    const t = setInterval(() => {
      setStep((s) => (s < EVIDENCE_STEPS.length - 1 ? s + 1 : s))
    }, 850)
    return () => {
      isCancelled = true
      clearInterval(t)
    }
  }, [phase, form, tech])

  useEffect(() => {
    if (phase !== 'done') return
    markSubmitted()
    const duration = 900
    const end = Date.now() + duration
    const colors = ['#4ade80', '#22c55e', '#a7f3d0', '#ffffff']
    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 60,
        origin: { x: 0 },
        colors,
      })
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 60,
        origin: { x: 1 },
        colors,
      })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  }, [phase])

  function toggleTech(t: string) {
    setTech((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))
  }

  const emailValid = /@college\.edu$/.test(form.email.trim())
  const githubValid = GITHUB_URL.test(form.github.trim())
  const demoValid = isValidHttpUrl(form.demo)
  const canSubmit =
    !studentSubmitted &&
    Boolean(form.title.trim()) &&
    emailValid &&
    githubValid &&
    demoValid &&
    tech.length > 0

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            layout
            initial={{ scale: 0.94, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2 text-sm font-medium text-card-foreground">
                <Radar className="h-4 w-4 text-primary" />
                {phase === 'form' && 'Submit Project for Verification'}
                {phase === 'scanning' && 'Running Evidence Scan'}
                {phase === 'done' && 'Verification Complete'}
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-5">
              <AnimatePresence mode="wait">
                {phase === 'form' && (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                        <Info className="h-3.5 w-3.5" />
                        Limit: 1 Active Passport Submission Per Student
                      </span>
                    </div>

                    {studentSubmitted && (
                      <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs leading-relaxed text-warning">
                        You already have an active passport submission. Withdraw it before
                        submitting another project.
                      </div>
                    )}

                    {verificationError && (
                      <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs leading-relaxed text-destructive">
                        {verificationError}
                      </div>
                    )}

                    <Field label="Project Title">
                      <input
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder="e.g. SentinelMesh Intrusion Detector"
                        className="input"
                      />
                    </Field>
                    <Field
                      label="Student Email"
                      hint={
                        form.email && !emailValid ? 'Must end with @college.edu' : undefined
                      }
                    >
                      <input
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@college.edu"
                        className="input"
                      />
                    </Field>
                    <Field
                      label="GitHub Repository URL"
                      hint={
                        form.github && !githubValid
                          ? 'Must be https://github.com/user/repo'
                          : undefined
                      }
                    >
                      <input
                        value={form.github}
                        onChange={(e) => setForm({ ...form, github: e.target.value })}
                        placeholder="https://github.com/user/repo"
                        className="input"
                      />
                    </Field>
                    <Field
                      label="Live Deployment URL"
                      hint={
                        form.demo && !demoValid ? 'Enter a valid https:// URL' : undefined
                      }
                    >
                      <input
                        value={form.demo}
                        onChange={(e) => setForm({ ...form, demo: e.target.value })}
                        placeholder="https://project.vercel.app"
                        className="input"
                      />
                    </Field>
                    <Field label="Tech Stack">
                      <div className="flex flex-wrap gap-2">
                        {TECH_OPTIONS.map((t) => {
                          const active = tech.includes(t)
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => toggleTech(t)}
                              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                                active
                                  ? 'border-primary/50 bg-primary text-primary-foreground'
                                  : 'border-border bg-secondary/50 text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {t}
                            </button>
                          )
                        })}
                      </div>
                    </Field>

                    <button
                      disabled={!canSubmit}
                      onClick={() => {
                        setStep(0)
                        setPhase('scanning')
                      }}
                      className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_-6px_var(--color-primary)] transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Radar className="h-4 w-4" />
                      Run Verification Scan
                    </button>
                  </motion.div>
                )}

                {phase === 'scanning' && (
                  <motion.div
                    key="scan"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center"
                  >
                    <RadarVisual />
                    <ul className="mt-6 w-full space-y-2">
                      {EVIDENCE_STEPS.map((label, i) => {
                        const state =
                          i < step ? 'done' : i === step ? 'active' : 'idle'
                        return (
                          <li
                            key={label}
                            className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                              state === 'done'
                                ? 'border-primary/30 bg-primary/10 text-foreground'
                                : state === 'active'
                                  ? 'border-warning/40 bg-warning/10 text-foreground'
                                  : 'border-border bg-secondary/40 text-muted-foreground'
                            }`}
                          >
                            <span className="flex h-5 w-5 items-center justify-center">
                              {state === 'done' ? (
                                <Check className="h-4 w-4 text-primary" />
                              ) : state === 'active' ? (
                                <Loader2 className="h-4 w-4 animate-spin text-warning" />
                              ) : (
                                <span className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                              )}
                            </span>
                            <span className="flex-1">
                              {i + 1}. {label}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </motion.div>
                )}

                {phase === 'done' && (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    className="flex flex-col items-center py-6 text-center"
                  >
                    <motion.div
                      initial={{ rotate: -12, scale: 0.6 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                      className="relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary/50 bg-primary/10 text-primary shadow-[0_0_40px_-6px_var(--color-primary)]"
                    >
                      <span className="absolute inset-0 animate-ping rounded-full border-2 border-primary/30" />
                      <BadgeCheck className="h-12 w-12" />
                    </motion.div>
                    <h3 className="mt-5 text-lg font-semibold text-card-foreground">
                      Verification Passport Generated
                    </h3>
                    <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                      All six evidence checks passed. {form.title || 'Your project'} is now a
                      trusted, verifiable technical artifact.
                    </p>
                    <button
                      onClick={onClose}
                      className="mt-6 rounded-lg border border-primary/50 bg-primary/10 px-5 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
                    >
                      View in Directory
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <style jsx>{`
            .input {
              width: 100%;
              border-radius: 0.5rem;
              border: 1px solid var(--color-input);
              background: color-mix(in oklch, var(--color-secondary) 60%, transparent);
              padding: 0.55rem 0.75rem;
              font-size: 0.875rem;
              color: var(--color-foreground);
            }
            .input::placeholder {
              color: var(--color-muted-foreground);
            }
            .input:focus {
              outline: none;
              border-color: color-mix(in oklch, var(--color-primary) 50%, transparent);
              box-shadow: 0 0 0 2px color-mix(in oklch, var(--color-primary) 30%, transparent);
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
        {label}
        {hint && <span className="text-destructive">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function RadarVisual() {
  return (
    <div className="relative mt-2 flex h-40 w-40 items-center justify-center">
      <span className="absolute h-40 w-40 rounded-full border border-primary/20" />
      <span className="absolute h-28 w-28 rounded-full border border-primary/20" />
      <span className="absolute h-16 w-16 rounded-full border border-primary/20" />
      <span
        className="absolute h-40 w-40 rounded-full"
        style={{ animation: 'radar-ping 2s ease-out infinite', border: '1px solid var(--color-primary)' }}
      />
      <div
        className="animate-radar-sweep absolute h-40 w-40 rounded-full"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, color-mix(in oklch, var(--color-primary) 40%, transparent) 40deg, transparent 60deg)',
          maskImage: 'radial-gradient(circle, black 0%, black 100%)',
        }}
      />
      <Radar className="relative h-8 w-8 text-primary" />
    </div>
  )
}
