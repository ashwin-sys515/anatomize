'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { LogOut } from 'lucide-react'
import { AnatomyExplorer } from '@/components/anatomy-explorer'
import { getFirebaseAuth } from '@/lib/firebase'

export default function HomePage() {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const auth = getFirebaseAuth()
    if (!auth) {
      setReady(true)
      return
    }
    return onAuthStateChanged(auth, user => {
      if (!user) {
        router.replace('/login')
        return
      }
      if (!user.phoneNumber) {
        router.replace('/verify-phone')
        return
      }
      setReady(true)
    })
  }, [router])

  if (!ready) return <main className="auth-loading"><span /><p>Opening your workspace…</p></main>

  async function logout() {
    const auth = getFirebaseAuth()
    if (auth) await signOut(auth)
    router.replace('/login')
  }

  return <main className="home-page-shell">
    <button className="auth-signout" type="button" onClick={logout}>
      <LogOut size={15} /> Sign out
    </button>
    <AnatomyExplorer />
  </main>
}
