'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { LoginHeartVideo } from '@/components/login-heart-video'
import { firebaseConfigured, getFirebaseAuth } from '@/lib/firebase'
import { signInWithGoogle } from '@/lib/google-auth'

function firebaseMessage(error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? String(error.code)
    : ''
  const messages: Record<string, string> = {
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Firebase rejected the API key. Use the Web API key from Firebase project settings.',
    'auth/invalid-api-key': 'Firebase rejected the API key. Use the Web API key from Firebase project settings.',
    'auth/email-already-in-use': 'An account already uses this email.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase.',
    'auth/popup-blocked': 'Allow pop-ups and try Google sign-in again.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/too-many-requests': 'Too many attempts. Wait briefly and try again.',
    'auth/unauthorized-domain': 'This domain is not authorized for Firebase Authentication. Add it in Firebase Console under Authentication settings.',
    'auth/user-not-found': 'No account exists for this email.',
    'auth/weak-password': 'Use at least 6 characters for your password.',
  }
  return messages[code] ?? 'We could not complete that request. Please try again.'
}

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  useEffect(() => {
    const auth = getFirebaseAuth()
    if (!auth) return
    const unsubscribe = onAuthStateChanged(auth, user => {
      if (user) router.replace(user.phoneNumber ? '/home-page' : '/verify-phone')
    })
    return unsubscribe
  }, [router])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)

    const normalizedEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setMessage({ type: 'error', text: 'Enter a valid email address.' })
      return
    }
    const normalizedName = displayName.trim()
    if (mode === 'signup' && normalizedName.length < 2) {
      setMessage({ type: 'error', text: 'Enter a username with at least 2 characters.' })
      return
    }
    if (password.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters.' })
      return
    }

    const auth = getFirebaseAuth()
    if (!auth) {
      setMessage({ type: 'error', text: 'Firebase is not configured yet. Add your environment variables.' })
      return
    }

    setPending(true)
    try {
      if (mode === 'signup') {
        const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password)
        await updateProfile(credential.user, { displayName: normalizedName })
        router.replace('/verify-phone')
      } else {
        const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password)
        router.replace(credential.user.phoneNumber ? '/home-page' : '/verify-phone')
      }
    } catch (error) {
      setMessage({ type: 'error', text: firebaseMessage(error) })
    } finally {
      setPending(false)
    }
  }

  async function googleSignIn() {
    const auth = getFirebaseAuth()
    if (!auth) {
      setMessage({ type: 'error', text: 'Firebase is not configured yet. Add your environment variables.' })
      return
    }
    setPending(true)
    setMessage(null)
    try {
      const user = await signInWithGoogle(auth)
      router.replace(user.phoneNumber ? '/home-page' : '/verify-phone')
    } catch (error) {
      setMessage({ type: 'error', text: firebaseMessage(error) })
    } finally {
      setPending(false)
    }
  }

  async function resetPassword() {
    const normalizedEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setMessage({ type: 'error', text: 'Enter your email first, then request a reset.' })
      return
    }
    const auth = getFirebaseAuth()
    if (!auth) {
      setMessage({ type: 'error', text: 'Firebase is not configured yet. Add your environment variables.' })
      return
    }
    setPending(true)
    setMessage(null)
    try {
      await sendPasswordResetEmail(auth, normalizedEmail)
      setMessage({ type: 'success', text: 'Password reset instructions were sent to your email.' })
    } catch (error) {
      setMessage({ type: 'error', text: firebaseMessage(error) })
    } finally {
      setPending(false)
    }
  }

  return <main className="login-page">
    <section className="login-stage" aria-label="Anatomica 3D heart model">
      <div className="login-stage-brand">
        <span className="login-brand-mark">A</span>
        <span>anatomica<span>.</span></span>
      </div>
      <div className="login-model-wrap">
        <div className="login-orbit orbit-one" />
        <div className="login-orbit orbit-two" />
        <LoginHeartVideo />
      </div>
      <div className="login-stage-copy">
        <span className="login-kicker"><span /> ANATOMY, MADE VIVID</span>
        <h1>Explore the body.<br /><em>Understand its story.</em></h1>
        <p>Move beyond memorization with an interactive atlas built for curiosity, study, and discovery.</p>
      </div>
    </section>

    <section className="login-panel" aria-labelledby="login-heading">
      <div className="login-panel-inner">
        <div className="login-mobile-brand">
          <span className="login-brand-mark">A</span>
          <span>anatomica<span>.</span></span>
        </div>
        <div className="login-heading">
          <span className="login-security-icon"><ShieldCheck size={18} /></span>
          <p>LEARNER WORKSPACE</p>
          <h2 id="login-heading">{mode === 'login' ? 'Welcome back.' : 'Create your workspace.'}</h2>
          <div className="login-mode-switch" role="tablist" aria-label="Account mode">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setMessage(null) }}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setMessage(null) }}>Create account</button>
          </div>
        </div>

        {!firebaseConfigured && <div className="login-config-warning" role="status">
          Firebase is not configured. Add the variables from <code>.env.example</code> and restart the app.
        </div>}

        <form className="login-form" onSubmit={submit} noValidate>
          {mode === 'signup' && <>
            <label htmlFor="login-name">Username</label>
            <div className="login-input">
              <input id="login-name" name="name" type="text" autoComplete="nickname" value={displayName} onChange={event => setDisplayName(event.target.value)} placeholder="How should we address you?" disabled={pending} />
            </div>
          </>}
          <label htmlFor="login-email">Email address</label>
          <div className="login-input">
            <Mail size={17} />
            <input id="login-email" name="email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" disabled={pending} />
          </div>

          <div className="login-password-heading">
            <label htmlFor="login-password">Password</label>
            {mode === 'login' && <button type="button" onClick={resetPassword} disabled={pending}>Forgot password?</button>}
          </div>
          <div className="login-input">
            <LockKeyhole size={17} />
            <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'} disabled={pending} />
            <button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>

          {message && <div className={`login-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</div>}

          <button className="login-submit" type="submit" disabled={pending}>
            {pending ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            {!pending && <ArrowRight size={17} />}
          </button>
        </form>

        <div className="login-divider"><span>or continue with</span></div>
        <button className="google-login" type="button" onClick={googleSignIn} disabled={pending}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.35 12.23c0-.71-.06-1.23-.2-1.77H12v3.55h5.38a4.6 4.6 0 0 1-2 2.99l-.02.11 2.9 2.24.2.02c1.84-1.7 2.89-4.2 2.89-7.14z"/><path fill="#34A853" d="M12 21.7c2.65 0 4.87-.87 6.49-2.36l-3.08-2.37c-.82.56-1.93.95-3.41.95-2.61 0-4.82-1.7-5.61-4.05l-.12.01-3.02 2.33-.04.11A9.92 9.92 0 0 0 12 21.7z"/><path fill="#FBBC05" d="M6.39 13.87A5.9 5.9 0 0 1 6.07 12c0-.65.11-1.28.31-1.87l-.01-.13-3.05-2.37-.1.05A9.5 9.5 0 0 0 2 12c0 1.53.36 2.98 1.22 4.32l3.17-2.45z"/><path fill="#EA4335" d="M12 5.87c1.84 0 3.09.79 3.8 1.46l2.78-2.7A9.25 9.25 0 0 0 12 2.3a9.92 9.92 0 0 0-8.78 5.33l3.16 2.5C7.18 7.7 9.39 5.87 12 5.87z"/></svg>
          Continue with Google
        </button>

        <p className="login-footer">Protected by Firebase Authentication · <a href="/">Privacy</a><br />Anatomical heart derived from BodyParts3D and Z-Anatomy · CC BY-SA 4.0</p>
      </div>
    </section>
  </main>
}
