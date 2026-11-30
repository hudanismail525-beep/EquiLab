import { doc, setDoc } from 'firebase/firestore'
import { firebaseConfigError, firebaseDb } from './firebase.js'
import type { PaketSoalUH } from './data/bankSoalUH'

export type UHStatus = 'in-progress' | 'submitted' | 'auto-submitted' | 'locked' | 'reset'
export type AttemptAnswers = Record<string, string | string[]>
export type ViolationRecord = { jenis: string; timestamp: string }

export type ActiveUHAttempt = {
  attemptId: string
  tipeSoal: PaketSoalUH
  waktuMulai: string
  deadline: number
  jawaban: AttemptAnswers
  riwayatPelanggaran: ViolationRecord[]
}

export type UHAttemptRecord = {
  attemptId: string
  uid: string
  email: string
  tipeSoal: PaketSoalUH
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

export function readActiveAttempt(userId: string): { attempt: ActiveUHAttempt | null; error: string | null } {
  try {
    const serialized = localStorage.getItem(activeStorageKey(userId))
    if (!serialized) return { attempt: null, error: null }
    const value: unknown = JSON.parse(serialized)
    if (typeof value !== 'object' || value === null) throw new Error('Format ujian aktif tidak valid.')
    const attempt = value as ActiveUHAttempt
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
    const updated = records.filter((existing) => existing.attemptId !== record.attemptId)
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
