import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

export const firebaseAuth: Auth | null
export const firebaseConfigError: string | null
export const firebaseDb: Firestore | null
