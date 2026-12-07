import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { firebaseConfigError, firebaseDb } from './firebase.js'
import type { PaketSoalUH } from './data/bankSoalUH'

export type UHStatus = 'in-progress' | 'submitted' | 'auto-submitted' | 'locked' | 'reset'
export type AttemptAnswers = Record<string, string | string[]>
export type UHQuestionId = 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6'
export type UHOptionOrders = { q1: number[]; q2: number[]; q4: number[] }
export type ViolationRecord = { jenis: string; timestamp: string }

export type ActiveUHAttempt = {
  attemptId: string
  isReset?: boolean
  tipeSoal: PaketSoalUH
  questionOrder?: UHQuestionId[]
  optionOrders?: UHOptionOrders
  waktuMulai: string
  deadline: number
  jawaban: AttemptAnswers
  riwayatPelanggaran: ViolationRecord[]
}

export type UHAttemptRecord = {
  attemptId: string
  isReset?: boolean
  uid: string
  email: string
  tipeSoal: PaketSoalUH
  questionOrder?: UHQuestionId[]
  optionOrders?: UHOptionOrders
  waktuMulai: string
  waktuSelesai: string
  statusUjian: UHStatus
  jumlahPelanggaran: number
  riwayatPelanggaran: ViolationRecord[]
  skorObjektif: number
  jawabanObjektif: Record<string, string | string[]>
  jawabanUraian: Record<string, string>
  skorUraian?: number | null
  nilaiAkhir?: number | null
  waktuKoreksi?: string
}

function attemptsStorageKey(userId: string) {
  return `equilab:uh-attempts:${encodeURIComponent(userId)}`
}

function activeStorageKey(userId: string) {
  return `equilab:uh-active:${encodeURIComponent(userId)}`
}

export function clearLocalEquilabProgress(userId?: string) {
  const prefixes = [
    'equilab:pretest-complete:',
    'equilab:student-progress:',
    'equilab:module2-progress:',
    'equilab:module3:',
    'equilab:uh-prerequisites:',
    'equilab:uh-attempts:',
    'equilab:uh-active:',
  ]
  const scopedPrefixes = userId === undefined
    ? prefixes
    : [
      `equilab:pretest-complete:${encodeURIComponent(userId)}`,
      `equilab:student-progress:${encodeURIComponent(userId)}`,
      `equilab:module2-progress:${encodeURIComponent(userId)}`,
      `equilab:module3:${encodeURIComponent(userId)}:`,
      `equilab:uh-prerequisites:${encodeURIComponent(userId)}`,
      `equilab:uh-attempts:${encodeURIComponent(userId)}`,
      `equilab:uh-active:${encodeURIComponent(userId)}`,
    ]
  const keysToRemove: string[] = []
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index)
    if (!key) continue
    const matchesProgressKey = scopedPrefixes.some((prefix) => {
      if (userId === undefined || prefix.endsWith(':')) return key.startsWith(prefix)
      return key === prefix
    })
    if (matchesProgressKey) keysToRemove.push(key)
  }
  keysToRemove.forEach((key) => localStorage.removeItem(key))
}

export function clearActiveAttempt(userId: string) {
  localStorage.removeItem(activeStorageKey(userId))
}

export async function resetUHAttempts(userId: string) {
  if (!firebaseDb) throw new Error(firebaseConfigError ?? 'Firestore belum dikonfigurasi.')
  const snapshot = await getDocs(query(collection(firebaseDb, 'uh_attempts'), where('uid', '==', userId)))
  for (const attempt of snapshot.docs) {
    try {
      await deleteDoc(attempt.ref)
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error
        ? (error as { code?: unknown }).code
        : null
      if (code !== 'permission-denied') throw error
      await updateDoc(attempt.ref, { isReset: true, status: 'reset', statusUjian: 'reset' })
    }
  }
  return snapshot.size
}

export async function isUHAttemptReset(attemptId: string) {
  if (!firebaseDb) return false
  const snapshot = await getDoc(doc(firebaseDb, 'uh_attempts', attemptId))
  return snapshot.exists() && snapshot.data().isReset === true
}

export function readActiveAttempt(userId: string): { attempt: ActiveUHAttempt | null; error: string | null } {
  try {
    const serialized = localStorage.getItem(activeStorageKey(userId))
    if (!serialized) return { attempt: null, error: null }
    const value: unknown = JSON.parse(serialized)
    if (typeof value !== 'object' || value === null) throw new Error('Format ujian aktif tidak valid.')
    const attempt = value as ActiveUHAttempt
    if (attempt.isReset === true) {
      localStorage.removeItem(activeStorageKey(userId))
      return { attempt: null, error: null }
    }
    if (!['A', 'B', 'C', 'D'].includes(attempt.tipeSoal) || typeof attempt.deadline !== 'number') {
      throw new Error('Data paket atau waktu ujian tidak valid.')
    }
    return { attempt, error: null }
  } catch (error) {
    return {
      attempt: null,
      error: error instanceof Error ? `Ujian tersimpan tidak dapat dipulihkan: ${error.message}` : 'Ujian tersimpan tidak dapat dipulihkan.',
    }
  }
}

export function saveActiveAttempt(userId: string, attempt: ActiveUHAttempt): string | null {
  try {
    localStorage.setItem(activeStorageKey(userId), JSON.stringify(attempt))
    return null
  } catch (error) {
    return error instanceof Error ? `Jawaban ujian tidak dapat disimpan: ${error.message}` : 'Jawaban ujian tidak dapat disimpan.'
  }
}

export function saveFinalAttempt(userId: string, record: UHAttemptRecord): string | null {
  try {
    const serialized = localStorage.getItem(attemptsStorageKey(userId))
    const records: UHAttemptRecord[] = serialized ? JSON.parse(serialized) as UHAttemptRecord[] : []
    const updated = records.filter((existing) => existing.attemptId !== record.attemptId && existing.isReset !== true)
    updated.push(record)
    localStorage.setItem(attemptsStorageKey(userId), JSON.stringify(updated))
    localStorage.removeItem(activeStorageKey(userId))
    return null
  } catch (error) {
    return error instanceof Error ? `Rekaman ujian tidak dapat disimpan di perangkat: ${error.message}` : 'Rekaman ujian tidak dapat disimpan di perangkat.'
  }
}

export async function syncAttemptToFirestore(record: UHAttemptRecord): Promise<string | null> {
  if (!firebaseDb) return firebaseConfigError ?? 'Firestore belum dikonfigurasi; rekaman hanya tersimpan di perangkat ini.'
  try {
    await setDoc(doc(firebaseDb, 'uh_attempts', record.attemptId), record)
    return null
  } catch (error) {
    return error instanceof Error
      ? `Rekaman tersimpan lokal, tetapi sinkronisasi Firestore gagal: ${error.message}`
      : 'Rekaman tersimpan lokal, tetapi sinkronisasi Firestore gagal.'
  }
}

export async function syncActiveAttemptToFirestore(
  userId: string,
  email: string,
  attempt: ActiveUHAttempt,
): Promise<string | null> {
  if (!firebaseDb) return firebaseConfigError ?? 'Firestore belum dikonfigurasi; ujian aktif hanya tersimpan di perangkat ini.'
  try {
    await setDoc(doc(firebaseDb, 'uh_attempts', attempt.attemptId), {
      attemptId: attempt.attemptId,
      uid: userId,
      email,
      tipeSoal: attempt.tipeSoal,
      questionOrder: attempt.questionOrder ?? [],
      optionOrders: attempt.optionOrders ?? { q1: [], q2: [], q4: [] },
      waktuMulai: attempt.waktuMulai,
      waktuSelesai: '',
      statusUjian: 'in-progress',
      jumlahPelanggaran: attempt.riwayatPelanggaran.length,
      riwayatPelanggaran: attempt.riwayatPelanggaran,
      skorObjektif: 0,
      jawabanObjektif: {},
      jawabanUraian: {},
      skorUraian: null,
      nilaiAkhir: null,
    }, { merge: true })
    return null
  } catch (error) {
    return error instanceof Error
      ? `Ujian aktif tersimpan lokal, tetapi sinkronisasi Firestore gagal: ${error.message}`
      : 'Ujian aktif tersimpan lokal, tetapi sinkronisasi Firestore gagal.'
  }
}
