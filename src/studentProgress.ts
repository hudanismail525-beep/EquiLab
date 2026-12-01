import { doc, setDoc } from 'firebase/firestore'
import { firebaseConfigError, firebaseDb } from './firebase.js'

export type StudentProgressUpdate = {
  module1Complete?: boolean
  module2ReadingComplete?: boolean
  module2Score?: number | null
  module2Passed?: boolean
  module3Score?: number | null
  module3Passed?: boolean
}

function storageKey(uid: string) {
  return `equilab:student-progress:${encodeURIComponent(uid)}`
}

export async function syncStudentProgress(
  uid: string,
  email: string,
  displayName: string | null,
  update: StudentProgressUpdate,
): Promise<string | null> {
  let localError: string | null = null
  let previous: Record<string, unknown> = {}

  try {
    const serialized = localStorage.getItem(storageKey(uid))
    if (serialized) {
      const parsed: unknown = JSON.parse(serialized)
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        previous = parsed as Record<string, unknown>
      }
    }
    localStorage.setItem(storageKey(uid), JSON.stringify({
      ...previous,
      ...update,
      uid,
      email,
      displayName,
      updatedAt: new Date().toISOString(),
    }))
  } catch (error) {
    localError = error instanceof Error
      ? `Progres lokal tidak dapat diperbarui: ${error.message}`
      : 'Progres lokal tidak dapat diperbarui.'
  }

  if (!firebaseDb) {
    return localError ?? firebaseConfigError ?? 'Firestore belum dikonfigurasi; progres hanya tersimpan di perangkat ini.'
  }

  try {
    await setDoc(doc(firebaseDb, 'student_progress', uid), {
      ...update,
      uid,
      email,
      displayName,
      updatedAt: new Date().toISOString(),
    }, { merge: true })
    return localError
  } catch (error) {
    const syncError = error instanceof Error
      ? `Progres tersimpan lokal, tetapi sinkronisasi Firestore gagal: ${error.message}`
      : 'Progres tersimpan lokal, tetapi sinkronisasi Firestore gagal.'
    return localError ? `${localError} ${syncError}` : syncError
  }
}
