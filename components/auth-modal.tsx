'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { GraduationCap, KeyRound, ShieldCheck, UserCog, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useAuth } from '@/lib/auth'

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { loginStudent, loginFaculty } = useAuth()
  const [mode, setMode] = useState<'student' | 'faculty'>('student')
  const [email, setEmail] = useState('')
  const [roll, setRoll] = useState('')
  const [facultyInput, setFacultyInput] = useState('')
  const [error, setError] = useState<string | undefined>()

  function reset() {
    setEmail('')
    setRoll('')
    setFacultyInput('')
    setError(undefined)
  }

  function handleStudent() {
    const res = loginStudent(email, roll)
    if (!res.ok) return setError(res.error)
    reset()
    onClose()
  }

  function handleFaculty() {
    const res = loginFaculty(facultyInput)
    if (!res.ok) return setError(res.error)
    reset()
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
          <motion.div
            initial={{ scale: 0.94, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2 text-sm font-medium text-card-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Choose Your Access Role
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg border border-border bg-secondary/40 p-1">
                <RoleTab
                  active={mode === 'student'}
                  onClick={() => {
                    setMode('student')
                    setError(undefined)
                  }}
                  icon={<GraduationCap className="h-4 w-4" />}
                  label="Student Mode"
                />
                <RoleTab
                  active={mode === 'faculty'}
                  onClick={() => {
                    setMode('faculty')
                    setError(undefined)
                  }}
                  icon={<UserCog className="h-4 w-4" />}
                  label="Faculty / Admin"
                />
              </div>

              <AnimatePresence mode="wait">
                {mode === 'student' ? (
                  <motion.div
                    key="student"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="space-y-4"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                      <GraduationCap className="h-3.5 w-3.5" />
                      Final-Year B.Tech Student
                    </span>
                    <AuthField label="College Email">
                      <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@college.edu"
                        className="auth-input"
                      />
                    </AuthField>
                    <AuthField label="Roll Number">
                      <input
                        value={roll}
                        onChange={(e) => setRoll(e.target.value)}
                        placeholder="e.g. CS21B042"
                        className="auth-input"
                      />
                    </AuthField>
                    {error && <p className="text-xs text-destructive">{error}</p>}
                    <button
                      onClick={handleStudent}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_-6px_var(--color-primary)] transition-all hover:bg-primary/90"
                    >
                      <GraduationCap className="h-4 w-4" />
                      Enter as Student
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="faculty"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    className="space-y-4"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                      <UserCog className="h-3.5 w-3.5" />
                      Endorsement & Review Privileges
                    </span>
                    <AuthField label="Faculty Email or Admin Passcode">
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          value={facultyInput}
                          onChange={(e) => setFacultyInput(e.target.value)}
                          placeholder="faculty@college.edu"
                          className="auth-input pl-9"
                        />
                      </div>
                    </AuthField>
                    <p className="text-xs text-muted-foreground">
                      Demo passcode: <span className="font-mono text-foreground">FACULTY2025</span>
                    </p>
                    {error && <p className="text-xs text-destructive">{error}</p>}
                    <button
                      onClick={handleFaculty}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_-6px_var(--color-primary)] transition-all hover:bg-primary/90"
                    >
                      <UserCog className="h-4 w-4" />
                      Enter as Faculty
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <style jsx>{`
              .auth-input {
                width: 100%;
                border-radius: 0.5rem;
                border: 1px solid var(--color-input);
                background: color-mix(in oklch, var(--color-secondary) 60%, transparent);
                padding: 0.55rem 0.75rem;
                font-size: 0.875rem;
                color: var(--color-foreground);
              }
              .auth-input::placeholder {
                color: var(--color-muted-foreground);
              }
              .auth-input:focus {
                outline: none;
                border-color: color-mix(in oklch, var(--color-primary) 50%, transparent);
                box-shadow: 0 0 0 2px color-mix(in oklch, var(--color-primary) 30%, transparent);
              }
            `}</style>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function RoleTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: ReactNode
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-colors ${
        active
          ? 'bg-primary text-primary-foreground shadow-[0_0_18px_-6px_var(--color-primary)]'
          : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

function AuthField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}
