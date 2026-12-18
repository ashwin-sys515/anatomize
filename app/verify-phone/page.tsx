'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ConfirmationResult,
  linkWithPhoneNumber,
  onAuthStateChanged,
  RecaptchaVerifier,
  signOut,
  User,
} from 'firebase/auth'
import type { CountryCode } from 'libphonenumber-js'
import { ArrowRight, LogOut, Phone, ShieldCheck } from 'lucide-react'
import { LoginHeartVideo } from '@/components/login-heart-video'
import { getFirebaseAuth } from '@/lib/firebase'
import { phoneCountries, toInternationalPhoneNumber } from '@/lib/phone-countries'

function getFirebaseErrorCode(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error
    ? String(error.code)
    : ''
}

function phoneAuthMessage(error: unknown) {
  const code = getFirebaseErrorCode(error)
  const messages: Record<string, string> = {
    'auth/billing-not-enabled': 'Phone SMS verification requires billing (Blaze plan) to be enabled in Firebase.',
    'auth/captcha-check-failed': 'The reCAPTCHA check failed. Please try sending the code again.',
    'auth/code-expired': 'That code has expired. Request a new one.',
    'auth/credential-already-in-use': 'That phone number is already linked to another account.',
    'auth/internal-error': 'Phone verification could not start. Check that Phone Sign-In and reCAPTCHA are configured in Firebase.',
    'auth/invalid-app-credential': 'Phone verification is not configured for this domain in Firebase.',
    'auth/invalid-phone-number': 'Enter a valid mobile number for the selected country or region.',
    'auth/invalid-verification-code': 'That code is not correct. Check it and try again.',
    'auth/missing-phone-number': 'Enter your mobile number before requesting a code.',
    'auth/missing-verification-code': 'Enter the 6-digit verification code sent to your phone.',
    'auth/network-request-failed': 'Network error while verifying your phone number. Check your connection and try again.',
    'auth/operation-not-allowed': 'Phone sign-in is not enabled in Firebase Authentication.',
    'auth/phone-number-already-exists': 'That phone number is already linked to another account.',
    'auth/quota-exceeded': 'Firebase has reached its SMS limit. Try again later.',
    'auth/requires-recent-login': 'For security, please sign out and sign in again before verifying your phone number.',
    'auth/too-many-requests': 'Too many attempts. Wait a little while before trying again.',
    'auth/unauthorized-domain': 'This domain is not authorized for Firebase Authentication. Add it in Firebase Console under Authentication settings.',
  }
  if (messages[code]) return messages[code]
  if (code) return `We could not verify that phone number (${code}). Please try again.`
  return 'We could not verify that phone number. Please try again.'
}

export default function VerifyPhonePage() {
  const router = useRouter()
  const verifier = useRef<RecaptchaVerifier | null>(null)
  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [country, setCountry] = useState<CountryCode>('IN')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  useEffect(() => {
    const auth = getFirebaseAuth()
    if (!auth) {
      router.replace('/login')
      return
    }

    return onAuthStateChanged(auth, currentUser => {
      if (!currentUser) {
        router.replace('/login')
        return
      }
      if (currentUser.phoneNumber) {
        router.replace('/home-page')
        return
      }
      setUser(currentUser)
      setReady(true)
    })
  }, [router])

  function clearRecaptcha() {
    const activeVerifier = verifier.current
    verifier.current = null
    if (activeVerifier) {
      try {
        activeVerifier.clear()
      } catch {
        // Ignore if the verifier was already destroyed.
      }
    }
    recaptchaContainerRef.current?.replaceChildren()
  }

  useEffect(() => () => clearRecaptcha(), [])

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    const normalizedPhone = toInternationalPhoneNumber(phoneNumber, country)
    if (!normalizedPhone) {
      setMessage({ type: 'error', text: 'Enter a valid mobile number without the country code. Choose your country or region from the list.' })
      return
    }

    const auth = getFirebaseAuth()
    const activeUser = auth?.currentUser ?? user
    if (!auth || !activeUser) {
      setMessage({ type: 'error', text: 'Your sign-in session expired. Please sign in again.' })
      router.replace('/login')
      return
    }

    const container = recaptchaContainerRef.current
    if (!container) {
      setMessage({ type: 'error', text: 'Verification could not initialize. Reload the page and try again.' })
      return
    }

    setPending(true)
    clearRecaptcha()
    try {
      // Mount each invisible reCAPTCHA in a fresh child node because clear() does not remove invisible widget DOM.
      const widgetHost = document.createElement('div')
      container.appendChild(widgetHost)
      const applicationVerifier = new RecaptchaVerifier(auth, widgetHost, {
        size: 'invisible',
        'expired-callback': () => {
          clearRecaptcha()
        },
        'error-callback': () => {
          clearRecaptcha()
          setPending(false)
          setMessage({ type: 'error', text: 'The reCAPTCHA check failed. Please try sending the code again.' })
        },
      })
      verifier.current = applicationVerifier
      const result = await linkWithPhoneNumber(activeUser, normalizedPhone, applicationVerifier)
      setConfirmation(result)
      setVerificationCode('')
      setMessage({ type: 'success', text: `A verification code was sent to ${normalizedPhone}.` })
    } catch (error) {
      clearRecaptcha()
      if (getFirebaseErrorCode(error) === 'auth/provider-already-linked') {
        await activeUser.reload()
        if (activeUser.phoneNumber) {
          router.replace('/home-page')
          return
        }
      }
      console.error('Phone verification sendCode error:', error)
      setMessage({ type: 'error', text: phoneAuthMessage(error) })
    } finally {
      setPending(false)
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    if (!confirmation || !/^\d{6}$/.test(verificationCode)) {
      setMessage({ type: 'error', text: 'Enter the 6-digit code sent to your phone.' })
      return
    }

    setPending(true)
    try {
      const credential = await confirmation.confirm(verificationCode)
      await credential.user.reload()
      clearRecaptcha()
      router.replace('/home-page')
    } catch (error) {
      console.error('Phone verification confirm error:', error)
      setMessage({ type: 'error', text: phoneAuthMessage(error) })
    } finally {
      setPending(false)
    }
  }

  async function logout() {
    const auth = getFirebaseAuth()
    if (auth) await signOut(auth)
    router.replace('/login')
  }

  if (!ready) return <main className="auth-loading"><span /><p>Preparing phone verification…</p></main>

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
        <span className="login-kicker"><span /> ONE LAST STEP</span>
        <h1>Secure your<br /><em>learner workspace.</em></h1>
        <p>Verify your mobile number to finish setting up your account.</p>
      </div>
    </section>

    <section className="login-panel" aria-labelledby="verify-phone-heading">
      <div className="login-panel-inner">
        <div className="login-mobile-brand">
          <span className="login-brand-mark">A</span>
          <span>anatomica<span>.</span></span>
        </div>
        <div className="login-heading">
          <span className="login-security-icon"><ShieldCheck size={18} /></span>
          <p>ACCOUNT VERIFICATION</p>
          <h2 id="verify-phone-heading">Verify your phone.</h2>
          <p className="phone-verification-description">
            {user?.displayName ? `Hi ${user.displayName}, ` : ''}
            add a mobile number and confirm it with the one-time code we text you.
          </p>
        </div>

        <form className="login-form" onSubmit={confirmation ? verifyCode : sendCode} noValidate>
          {!confirmation ? <>
            <div className="phone-number-fields">
              <div className="phone-country-field">
                <label htmlFor="phone-country">Country or region</label>
                <select
                  id="phone-country"
                  name="country"
                  className="phone-country-select"
                  value={country}
                  onChange={event => {
                    const selectedCountry = phoneCountries.find(item => item.country === event.target.value)
                    if (selectedCountry) setCountry(selectedCountry.country)
                  }}
                  disabled={pending}
                >
                  {phoneCountries.map(item => (
                    <option key={item.country} value={item.country}>
                      {item.name} (+{item.callingCode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="phone-number-field">
                <label htmlFor="phone-number">Mobile number</label>
                <div className="login-input">
                  <Phone size={17} />
                  <input
                    id="phone-number"
                    name="phone"
                    type="tel"
                    autoComplete="tel-national"
                    inputMode="tel"
                    value={phoneNumber}
                    onChange={event => setPhoneNumber(event.target.value)}
                    placeholder="Mobile number"
                    disabled={pending}
                    aria-describedby="phone-number-hint"
                  />
                </div>
              </div>
            </div>
            <p className="phone-number-hint" id="phone-number-hint">Select your country above; enter the number without its country code.</p>
          </> : <>
            <label htmlFor="verification-code">6-digit verification code</label>
            <div className="login-input">
              <ShieldCheck size={17} />
              <input
                id="verification-code"
                name="code"
                type="text"
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={verificationCode}
                onChange={event => setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter code"
                disabled={pending}
              />
            </div>
          </>}

          {message && <div className={`login-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</div>}

          <button className="login-submit" type="submit" disabled={pending}>
            {pending ? 'Please wait…' : confirmation ? 'Verify and continue' : 'Send verification code'}
            {!pending && <ArrowRight size={17} />}
          </button>
        </form>

        {confirmation && <button className="phone-resend-button" type="button" onClick={() => { clearRecaptcha(); setConfirmation(null); setVerificationCode(''); setMessage(null) }} disabled={pending}>
          Change number or resend a code
        </button>}
        <div id="phone-recaptcha-container" ref={recaptchaContainerRef} />
        <button className="phone-signout-button" type="button" onClick={logout} disabled={pending}>
          <LogOut size={14} /> Sign out
        </button>
        <p className="login-footer">Protected by Firebase Authentication<br />Anatomical heart derived from BodyParts3D and Z-Anatomy · CC BY-SA 4.0</p>
      </div>
    </section>
  </main>
}
