'use client'

import { FormEvent, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import {
  Activity,
  ArrowRight,
  Brain,
  HeartPulse,
  LogOut,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react'
import { organs, questions, systems } from '@/lib/anatomy-data'
import { getFirebaseAuth } from '@/lib/firebase'

const ADMIN_EMAIL = 'admin@anatomica.app'

export default function AdminPage() {
  const auth = getFirebaseAuth()
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!auth) {
      setChecking(false)
      return
    }
    return onAuthStateChanged(auth, currentUser => {
      setUser(currentUser?.email?.toLowerCase() === ADMIN_EMAIL ? currentUser : null)
      setChecking(false)
    })
  }, [auth])

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!auth) {
      setError('Firebase Authentication is not configured.')
      return
    }

    setPending(true)
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
      if (credential.user.email?.toLowerCase() !== ADMIN_EMAIL) {
        await signOut(auth)
        setError('This account does not have administrator access.')
        return
      }
      setUser(credential.user)
    } catch (loginError) {
      const code = typeof loginError === 'object' && loginError !== null && 'code' in loginError
        ? String(loginError.code)
        : ''
      setError(code === 'auth/invalid-credential'
        ? 'The email or password is incorrect.'
        : 'The administrator account could not be unlocked.')
    } finally {
      setPending(false)
    }
  }

  async function logout() {
    if (auth) await signOut(auth)
    setUser(null)
  }

  if (checking) {
    return <main className="admin-loading"><ShieldCheck size={24} /><span>Checking administrator access…</span></main>
  }

  if (!user) {
    return (
      <main className="admin-login-page">
        <section className="admin-login-card" aria-labelledby="admin-login-heading">
          <div className="admin-login-mark"><ShieldCheck size={23} /></div>
          <p className="admin-eyebrow">ANATOMICA CONTROL</p>
          <h1 id="admin-login-heading">Administrator access</h1>
          <p className="admin-login-copy">Enter the protected credentials to manage the workspace.</p>
          <form className="admin-login-form" onSubmit={unlock}>
            <label htmlFor="admin-email">Email address</label>
            <div className="admin-field">
              <Mail size={16} />
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={event => setEmail(event.target.value)}
                disabled={pending}
              />
            </div>
            <label htmlFor="admin-password">Password</label>
            <div className="admin-field">
              <LockKeyhole size={16} />
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                disabled={pending}
              />
            </div>
            {error && <div className="admin-login-error" role="alert">{error}</div>}
            <button type="submit" className="admin-unlock" disabled={pending}>
              {pending ? 'Verifying…' : 'Unlock admin panel'}
              {!pending && <ArrowRight size={16} />}
            </button>
          </form>
        </section>
      </main>
    )
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark">A</span>
          <div><strong>anatomica.</strong><small>ADMIN CONSOLE</small></div>
        </div>
        <nav className="admin-nav" aria-label="Administrator navigation">
          <a className="active" href="/admin"><Activity size={16} />Overview</a>
          <a href="/home-page"><HeartPulse size={16} />Anatomy explorer</a>
          <a href="/home-page"><Brain size={16} />Quiz workspace</a>
          <a href="/login"><Users size={16} />Authentication</a>
        </nav>
        <button type="button" className="admin-logout" onClick={logout}>
          <LogOut size={15} />Sign out
        </button>
      </aside>

      <section className="admin-content">
        <header className="admin-header">
          <div>
            <p>ADMINISTRATOR OVERVIEW</p>
            <h1>Workspace control</h1>
          </div>
          <div className="admin-status"><span />Protected session</div>
        </header>

        <div className="admin-stat-grid">
          <article><div className="admin-stat-icon red"><HeartPulse size={20} /></div><p>Organs</p><strong>{organs.length}</strong><small>3D study structures</small></article>
          <article><div className="admin-stat-icon plum"><Stethoscope size={20} /></div><p>Body systems</p><strong>{systems.length - 1}</strong><small>Organized systems</small></article>
          <article><div className="admin-stat-icon rose"><Brain size={20} /></div><p>Quiz questions</p><strong>{questions.length}</strong><small>Practice assessments</small></article>
          <article><div className="admin-stat-icon dark"><ShieldCheck size={20} /></div><p>Access mode</p><strong>Private</strong><small>Admin allowlist</small></article>
        </div>

        <div className="admin-panels">
          <section className="admin-card admin-organs">
            <div className="admin-card-heading"><div><p>CONTENT</p><h2>Organs and structures</h2></div><a href="/home-page">Open explorer <ArrowRight size={13} /></a></div>
            <div className="admin-organ-list">
              {organs.map(organ => (
                <article key={organ.id}>
                  <span className="admin-organ-dot" style={{ background: organ.color }} />
                  <div><strong>{organ.name}</strong><small>{organ.latin}</small></div>
                  <span>{organ.structures.length} structures</span>
                  <a href="/home-page" aria-label={`Open ${organ.name}`}><ArrowRight size={14} /></a>
                </article>
              ))}
            </div>
          </section>

          <section className="admin-card admin-system-list">
            <div className="admin-card-heading"><div><p>CATALOG</p><h2>System coverage</h2></div></div>
            {systems.slice(1).map(system => {
              const count = organs.filter(organ => organ.system === system.id).length
              return (
                <article key={system.id}>
                  <div><strong>{system.name}</strong><small>{system.description}</small></div>
                  <span>{count} {count === 1 ? 'organ' : 'organs'}</span>
                </article>
              )
            })}
          </section>
        </div>
      </section>
    </main>
  )
}
