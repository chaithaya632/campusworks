'use client'

import {
  GraduationCap,
  LayoutGrid,
  ListChecks,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  UserCog,
} from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { FILTERS } from '@/lib/projects'

export type ViewMode = 'showcase' | 'review'

export function SiteHeader({
  query,
  onQuery,
  filter,
  onFilter,
  onSubmit,
  onOpenAuth,
  view,
  onView,
}: {
  query: string
  onQuery: (v: string) => void
  filter: string
  onFilter: (v: string) => void
  onSubmit: () => void
  onOpenAuth: () => void
  view: ViewMode
  onView: (v: ViewMode) => void
}) {
  const { identity, isStudent, isFaculty, logout } = useAuth()
  const canSubmit = isStudent

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <div className="flex items-center gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-primary/10 text-primary shadow-[0_0_20px_-4px_var(--color-primary)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0 leading-tight">
              <h1
                className="truncate text-base font-semibold text-foreground sm:text-lg"
                style={{ textShadow: '0 0 24px color-mix(in oklch, var(--color-primary) 45%, transparent)' }}
              >
                Campus Verified
              </h1>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                Technical Talent Infrastructure
              </p>
            </div>
          </div>

          <div className="relative ml-auto hidden max-w-sm flex-1 lg:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Search title, student, roll no, or tech…"
              aria-label="Search projects"
              className="w-full rounded-lg border border-input bg-secondary/60 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {/* Auth bar */}
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            {identity.role === 'guest' ? (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary/60 px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <UserCog className="h-4 w-4" />
                <span className="hidden sm:inline">Sign In / Role</span>
              </button>
            ) : (
              <ProfilePill
                role={identity.role}
                name={identity.name}
                onSwitch={onOpenAuth}
                onLogout={logout}
              />
            )}

            {/* Submit (students only) */}
            {canSubmit ? (
              <button
                onClick={onSubmit}
                className="hidden items-center gap-2 rounded-lg border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-medium text-primary shadow-[0_0_24px_-6px_var(--color-primary)] transition-all hover:bg-primary/20 hover:shadow-[0_0_28px_-4px_var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-primary/40 sm:inline-flex"
              >
                <Plus className="h-4 w-4" />
                Submit Project
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                title="Sign in as a verified @college.edu student to submit"
                className="hidden cursor-not-allowed items-center gap-2 rounded-lg border border-border bg-secondary/40 px-4 py-2 text-sm font-medium text-muted-foreground sm:inline-flex"
              >
                <Lock className="h-4 w-4" />
                Submit Project
              </button>
            )}
          </div>
        </div>

        {/* mobile search */}
        <div className="relative mt-3 lg:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search projects…"
            aria-label="Search projects"
            className="w-full rounded-lg border border-input bg-secondary/60 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {/* Faculty view toggle */}
          {isFaculty && (
            <div className="mr-1 flex items-center gap-1 rounded-full border border-border bg-secondary/50 p-1">
              <ViewToggle active={view === 'showcase'} onClick={() => onView('showcase')} icon={<LayoutGrid className="h-3.5 w-3.5" />}>
                Public Showcase
              </ViewToggle>
              <ViewToggle active={view === 'review'} onClick={() => onView('review')} icon={<ListChecks className="h-3.5 w-3.5" />}>
                Review Queue
              </ViewToggle>
            </div>
          )}

          {FILTERS.map((f) => {
            const active = filter === f
            return (
              <button
                key={f}
                onClick={() => onFilter(f)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary/50 bg-primary text-primary-foreground'
                    : 'border-border bg-secondary/50 text-muted-foreground hover:border-primary/30 hover:text-foreground'
                }`}
              >
                {f}
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}

function ProfilePill({
  role,
  name,
  onSwitch,
  onLogout,
}: {
  role: 'student' | 'faculty'
  name: string
  onSwitch: () => void
  onLogout: () => void
}) {
  const Icon = role === 'student' ? GraduationCap : UserCog
  const label = role === 'student' ? 'Student' : 'Faculty'
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 py-1 pl-2.5 pr-1.5 text-sm">
      <Icon className="h-4 w-4 shrink-0 text-primary" />
      <span className="hidden text-foreground sm:inline">
        <span className="text-muted-foreground">Logged as: </span>
        <span className="font-medium">{label} ({name})</span>
      </span>
      <span className="font-medium text-foreground sm:hidden">{name}</span>
      <button
        onClick={onSwitch}
        aria-label="Switch role"
        className="ml-1 rounded-md px-1.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        Switch
      </button>
      <button
        onClick={onLogout}
        aria-label="Log out"
        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

function ViewToggle({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? 'bg-primary text-primary-foreground shadow-[0_0_16px_-6px_var(--color-primary)]'
          : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {icon}
      {children}
    </button>
  )
}
