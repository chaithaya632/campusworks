'use client'

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type Role = 'guest' | 'student' | 'faculty'

export type Identity = {
  role: Role
  name: string
  email: string
  roll?: string
}

const GUEST: Identity = { role: 'guest', name: '', email: '' }

const FACULTY_PASSCODE = 'FACULTY2025'

export const COLLEGE_EMAIL = /^[a-z0-9._%+-]+@college\.edu$/i

function nameFromEmail(email: string) {
  const local = email.split('@')[0] ?? ''
  const first = local.split(/[._-]/)[0] ?? local
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : 'Student'
}

type AuthContextValue = {
  identity: Identity
  isStudent: boolean
  isFaculty: boolean
  studentSubmitted: boolean
  loginStudent: (email: string, roll: string) => { ok: boolean; error?: string }
  loginFaculty: (input: string) => { ok: boolean; error?: string }
  markSubmitted: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<Identity>(GUEST)
  const [studentSubmitted, setStudentSubmitted] = useState(false)

  const value = useMemo<AuthContextValue>(() => {
    return {
      identity,
      isStudent: identity.role === 'student',
      isFaculty: identity.role === 'faculty',
      studentSubmitted,
      loginStudent(email, roll) {
        const e = email.trim()
        const r = roll.trim()
        if (!COLLEGE_EMAIL.test(e)) {
          return { ok: false, error: 'Enter a valid @college.edu email.' }
        }
        if (r.length < 4) {
          return { ok: false, error: 'Enter your roll number.' }
        }
        setIdentity({ role: 'student', name: nameFromEmail(e), email: e, roll: r.toUpperCase() })
        setStudentSubmitted(false)
        return { ok: true }
      },
      loginFaculty(input) {
        const v = input.trim()
        if (v === FACULTY_PASSCODE) {
          setIdentity({ role: 'faculty', name: 'Dr. Aris', email: 'faculty@college.edu' })
          return { ok: true }
        }
        if (COLLEGE_EMAIL.test(v)) {
          const base = nameFromEmail(v)
          setIdentity({ role: 'faculty', name: `Dr. ${base}`, email: v })
          return { ok: true }
        }
        return { ok: false, error: 'Enter a faculty @college.edu email or the admin passcode.' }
      },
      markSubmitted() {
        setStudentSubmitted(true)
      },
      logout() {
        setIdentity(GUEST)
        setStudentSubmitted(false)
      },
    }
  }, [identity, studentSubmitted])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
