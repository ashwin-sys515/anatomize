import {
  GoogleAuthProvider,
  signInWithPopup,
  type Auth,
  type User,
} from 'firebase/auth'

export async function signInWithGoogle(auth: Auth): Promise<User> {
  const result = await signInWithPopup(auth, new GoogleAuthProvider())
  return result.user
}
