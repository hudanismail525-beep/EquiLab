import { useEffect, useMemo, useState } from 'react'
import { collection, deleteDoc, doc, getDocs, onSnapshot, updateDoc } from 'firebase/firestore'
import { firebaseConfigError, firebaseDb } from './firebase.js'
import { bankSoalUH, type PaketSoalUH } from './data/bankSoalUH'
import { uhEssayRubric } from './data/uhEssayRubric'
import { clearLocalEquilabProgress, resetUHAttempts, type UHStatus, type ViolationRecord } from './uhAttempts'
import { useAuth } from './useAuth'
import './teacher-panel.css'

type StudentProgress = {
  id: string
  uid: string
  email: string
  name: string
  module1Complete: boolean
  module2Score: number | null
  module2Passed: boolean
  module3Score: number | null
  module3Passed: boolean
}

type TeacherAttempt = {
  id: string
  attemptId: string
  uid: string
  email: string
  packet: PaketSoalUH | null
  startedAt: string
  finishedAt: string
  status: UHStatus | 'unknown'
  violationCount: number
  violations: ViolationRecord[]
  objectiveScore: number | null
  essayScore: number | null
  finalScore: number | null
  essayAnswers: Record<string, string>
}

type StudentRow = StudentProgress & { attempt: TeacherAttempt | null }
type FilterValue = 'all' | 'ready' | 'not-ready' | 'completed-uh' | 'violations'

const essayKeys = ['q1Alasan', 'q2Alasan', 'q5a', 'q5b', 'q5c', 'q6d']

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
}

function readString(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function readScore(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100
    ? value
    : null
}

function normalizeStudent(id: string, value: unknown): StudentProgress {
  const data = asRecord(value)
  const module2Score = readScore(data.module2Score ?? data.skorModul2)
  const module3Score = readScore(data.module3Score ?? data.skorModul3)
  return {
    id,
    uid: readString(data.uid, id),
    email: readString(data.email, readString(data.studentEmail)),
    name: readString(data.displayName, readString(data.nama, readString(data.name))),
    module1Complete: data.module1Complete === true || data.modul1Selesai === true,
    module2Score,
    module2Passed: data.module2Passed === true || (data.isBacaanSelesai === true && module2Score !== null && module2Score >= 85),
    module3Score,
    module3Passed: data.module3Passed === true || data.modul3Lulus === true,
  }
}

function normalizeAttempt(id: string, value: unknown): TeacherAttempt {
  const data = asRecord(value)
  const statusValue = readString(data.statusUjian)
  const statuses: (UHStatus | 'unknown')[] = ['in-progress', 'submitted', 'auto-submitted', 'locked', 'reset']
  const rawViolations = Array.isArray(data.riwayatPelanggaran) ? data.riwayatPelanggaran : []
  const violations = rawViolations.flatMap((item) => {
    const record = asRecord(item)
    const jenis = readString(record.jenis)
    const timestamp = readString(record.timestamp)
    return jenis && timestamp ? [{ jenis, timestamp }] : []
  })
  const packetValue = readString(data.tipeSoal)
  const packet = ['A', 'B', 'C', 'D'].includes(packetValue) ? packetValue as PaketSoalUH : null
  const answers = asRecord(data.jawabanUraian)
  return {
    id,
    attemptId: readString(data.attemptId, id),
    uid: readString(data.uid),
    email: readString(data.email),
    packet,
    startedAt: readString(data.waktuMulai),
    finishedAt: readString(data.waktuSelesai),
    status: statuses.includes(statusValue as UHStatus) ? statusValue as UHStatus : 'unknown',
    violationCount: typeof data.jumlahPelanggaran === 'number' && Number.isFinite(data.jumlahPelanggaran)
      ? Math.max(0, data.jumlahPelanggaran)
      : violations.length,
    violations,
    objectiveScore: readScore(data.skorObjektif),
    essayScore: readScore(data.skorUraian),
    finalScore: readScore(data.nilaiAkhir),
    essayAnswers: Object.fromEntries(essayKeys.map((key) => [key, readString(answers[key])])),
  }
}

function studentKey(uid: string, email: string, fallback: string) {
  return email.trim().toLowerCase() || uid.trim() || fallback
}

function latestAttempt(first: TeacherAttempt | null, next: TeacherAttempt) {
  if (!first) return next
  const firstTime = Date.parse(first.finishedAt || first.startedAt) || 0
  const nextTime = Date.parse(next.finishedAt || next.startedAt) || 0
  return nextTime >= firstTime ? next : first
}

function isUHFinished(status: TeacherAttempt['status']) {
  return status === 'submitted' || status === 'auto-submitted'
}

function statusLabel(status: TeacherAttempt['status'] | null) {
  if (status === 'in-progress') return 'Mengerjakan'
  if (status === 'submitted' || status === 'auto-submitted') return 'Selesai'
  if (status === 'locked') return 'Terkunci'
  if (status === 'reset') return 'Belum mulai'
  return 'Belum mengerjakan'
}

function formatTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('id-ID')
}

function escapeCsv(value: string | number | null) {
  const text = value === null ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

function exportCsv(rows: StudentRow[]) {
  const headers = [
    'Nama',
    'Email',
    'Status Modul 1',
    'Skor Modul 2',
    'Status Modul 2',
    'Skor Modul 3',
    'Status Modul 3',
    'Paket UH',
    'Skor Objektif UH',
    'Skor Uraian UH',
    'Nilai Akhir UH',
    'Status Ujian',
  ]
  const lines = rows.map((row) => [
    row.name || row.email,
    row.email,
    row.module1Complete ? 'Selesai' : 'Belum selesai',
    row.module2Score,
    row.module2Passed ? 'Lulus' : 'Belum lulus',
    row.module3Score,
    row.module3Passed ? 'Lulus' : 'Belum lulus',
    row.attempt?.packet ?? null,
    row.attempt?.objectiveScore ?? null,
    row.attempt?.essayScore ?? null,
    row.attempt?.finalScore ?? null,
    statusLabel(row.attempt?.status ?? null),
  ])
  const csv = `\uFEFF${[headers, ...lines].map((line) => line.map(escapeCsv).join(',')).join('\r\n')}`
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'rekap-nilai-equilab.csv'
  anchor.click()
  URL.revokeObjectURL(url)
}

function TeacherPanelPage() {
  const [students, setStudents] = useState<StudentProgress[]>([])
  const [profiles, setProfiles] = useState<StudentProgress[]>([])
  const [attempts, setAttempts] = useState<TeacherAttempt[]>([])
  const [loading, setLoading] = useState(Boolean(firebaseDb))
  const [progressLoadError, setProgressLoadError] = useState(!firebaseDb ? firebaseConfigError ?? 'Firestore belum dikonfigurasi.' : '')
  const [attemptLoadError, setAttemptLoadError] = useState(!firebaseDb ? firebaseConfigError ?? 'Firestore belum dikonfigurasi.' : '')
  const [actionError, setActionError] = useState('')
  const [activeTab, setActiveTab] = useState<'progress' | 'monitoring' | 'grading'>('progress')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterValue>('all')
  const [selectedLog, setSelectedLog] = useState<TeacherAttempt | null>(null)
  const [selectedAttemptId, setSelectedAttemptId] = useState('')
  const [gradeDraft, setGradeDraft] = useState<{ attemptId: string; value: string } | null>(null)
  const [savingGrade, setSavingGrade] = useState(false)
  const [resettingAttemptId, setResettingAttemptId] = useState('')
  const [resettingUserId, setResettingUserId] = useState('')
  const [resettingAll, setResettingAll] = useState(false)
  const [actionNotice, setActionNotice] = useState('')
  const { user: currentUser } = useAuth()

  useEffect(() => {
    if (!firebaseDb) return

    const unsubscribeProfiles = onSnapshot(
      collection(firebaseDb, 'users'),
      (snapshot) => setProfiles(snapshot.docs.map((item) => normalizeStudent(item.id, item.data()))),
      (error) => setActionError(`Tidak dapat memuat profil akun: ${error.message}`),
    )
    const unsubscribeStudents = onSnapshot(
      collection(firebaseDb, 'student_progress'),
      (snapshot) => {
        setStudents(snapshot.docs.map((item) => normalizeStudent(item.id, item.data())))
        setLoading(false)
        setProgressLoadError('')
      },
      (error) => {
        setLoading(false)
        setProgressLoadError(`Tidak dapat memuat progres siswa: ${error.message}`)
      },
    )
    const unsubscribeAttempts = onSnapshot(
      collection(firebaseDb, 'uh_attempts'),
      (snapshot) => {
        setAttempts(snapshot.docs
          .filter((item) => asRecord(item.data()).isReset !== true)
          .map((item) => normalizeAttempt(item.id, item.data())))
        setLoading(false)
        setAttemptLoadError('')
      },
      (error) => {
        setLoading(false)
        setAttemptLoadError(`Tidak dapat memuat data UH: ${error.message}`)
      },
    )

    return () => {
      unsubscribeProfiles()
      unsubscribeStudents()
      unsubscribeAttempts()
    }
  }, [])
  const loadError = [...new Set([progressLoadError, attemptLoadError].filter(Boolean))].join(' ')

  const rows = useMemo(() => {
    const byStudent = new Map<string, StudentRow>()
    for (const student of [...profiles, ...students]) {
      byStudent.set(studentKey(student.uid, student.email, student.id), { ...student, attempt: null })
    }
    for (const attempt of attempts) {
      const key = studentKey(attempt.uid, attempt.email, attempt.id)
      const existing = byStudent.get(key)
      if (existing) {
        existing.attempt = latestAttempt(existing.attempt, attempt)
      } else {
        byStudent.set(key, {
          id: key,
          uid: attempt.uid,
          email: attempt.email,
          name: '',
          module1Complete: false,
          module2Score: null,
          module2Passed: false,
          module3Score: null,
          module3Passed: false,
          attempt,
        })
      }
    }
    return [...byStudent.values()].sort((first, second) =>
      (first.name || first.email).localeCompare(second.name || second.email, 'id'),
    )
  }, [attempts, profiles, students])

  const visibleRows = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return rows.filter((row) => {
      const matchesSearch = !needle || `${row.name} ${row.email}`.toLowerCase().includes(needle)
      const ready = row.module1Complete && row.module2Passed && row.module3Passed
      const matchesFilter = filter === 'all'
        || (filter === 'ready' && ready)
        || (filter === 'not-ready' && !ready)
        || (filter === 'completed-uh' && row.attempt !== null && isUHFinished(row.attempt.status))
        || (filter === 'violations' && (row.attempt?.violationCount ?? 0) > 0)
      return matchesSearch && matchesFilter
    })
  }, [filter, rows, search])

  const latestAttempts = useMemo(() => {
    const byStudent = new Map<string, TeacherAttempt>()
    for (const attempt of attempts) {
      const key = studentKey(attempt.uid, attempt.email, attempt.id)
      byStudent.set(key, latestAttempt(byStudent.get(key) ?? null, attempt))
    }
    return [...attempts].sort((first, second) =>
      (Date.parse(second.startedAt) || 0) - (Date.parse(first.startedAt) || 0),
    ).map((attempt) => ({ attempt, latest: byStudent.get(studentKey(attempt.uid, attempt.email, attempt.id)) === attempt }))
  }, [attempts])

  const gradeableAttempts = useMemo(
    () => attempts.filter((attempt) => attempt.status !== 'in-progress' && attempt.status !== 'reset' && attempt.packet),
    [attempts],
  )
  const selectedAttempt = gradeableAttempts.find((attempt) => attempt.attemptId === selectedAttemptId) ?? gradeableAttempts[0] ?? null
  const essayScoreInput = selectedAttempt
    ? gradeDraft?.attemptId === selectedAttempt.attemptId
      ? gradeDraft.value
      : selectedAttempt.essayScore === null ? '' : String(selectedAttempt.essayScore)
    : ''
  const parsedEssayScore = essayScoreInput.trim() === '' ? null : Number(essayScoreInput)
  const validEssayScore = parsedEssayScore !== null && Number.isFinite(parsedEssayScore) && parsedEssayScore >= 0 && parsedEssayScore <= 100
  const calculatedFinalScore = selectedAttempt?.objectiveScore !== null && selectedAttempt?.objectiveScore !== undefined && validEssayScore
    ? Math.round((selectedAttempt.objectiveScore * 0.6 + parsedEssayScore * 0.4) * 10) / 10
    : null
  const completedStudents = rows.filter((row) => row.attempt !== null && isUHFinished(row.attempt.status)).length
  const readyStudents = rows.filter((row) => row.module1Complete && row.module2Passed && row.module3Passed).length
  const activeWarnings = rows.filter((row) =>
    row.attempt !== null
    && (row.attempt.status === 'in-progress' || row.attempt.status === 'locked')
    && row.attempt.violationCount > 0,
  ).length

  async function resetAttempt(attempt: TeacherAttempt) {
    if (!firebaseDb || resettingAttemptId) return
    if (!window.confirm(`Reset status ujian ${attempt.email || attempt.attemptId}? Riwayat pelanggaran dan jawaban tetap disimpan.`)) return

    setResettingAttemptId(attempt.attemptId)
    setActionError('')
    try {
      await updateDoc(doc(firebaseDb, 'uh_attempts', attempt.id), {
        statusUjian: 'reset',
      })
    } catch (error) {
      setActionError(error instanceof Error ? `Ujian tidak dapat direset: ${error.message}` : 'Ujian tidak dapat direset.')
    } finally {
      setResettingAttemptId('')
    }
  }

  async function resetStudentData(student: StudentProgress) {
    if (!firebaseDb || resettingUserId || resettingAll) return
    const name = student.name || 'Siswa'
    const email = student.email || 'email tidak tersedia'
    if (!window.confirm(`Hapus seluruh progres dan nilai uji coba milik ${name} (${email})? Profil akunnya tidak akan dihapus.`)) return

    setResettingUserId(student.uid)
    setActionError('')
    setActionNotice('')
    try {
      await Promise.all([
        deleteDoc(doc(firebaseDb, 'hasil', student.uid)),
        deleteDoc(doc(firebaseDb, 'student_progress', student.uid)),
        resetUHAttempts(student.uid),
      ])
      if (currentUser?.uid === student.uid) clearLocalEquilabProgress(student.uid)
      setActionNotice(`Data uji coba ${name} (${email}) berhasil direset.`)
    } catch (error) {
      setActionError(error instanceof Error ? `Data ${name} tidak dapat direset sepenuhnya: ${error.message}` : `Data ${name} tidak dapat direset sepenuhnya.`)
    } finally {
      setResettingUserId('')
    }
  }

  async function resetAllStudentData() {
    if (!firebaseDb || resettingUserId || resettingAll) return
    const db = firebaseDb
    if (!window.confirm('Anda akan menghapus seluruh progres dan nilai uji coba semua akun. Profil di koleksi users tetap dipertahankan. Lanjutkan?')) return
    if (window.prompt('Ketik RESET untuk mengonfirmasi penghapusan seluruh data uji coba.') !== 'RESET') return

    setResettingAll(true)
    setActionError('')
    setActionNotice('')
    try {
      const [resultSnapshot, progressSnapshot, attemptSnapshot] = await Promise.all([
        getDocs(collection(db, 'hasil')),
        getDocs(collection(db, 'student_progress')),
        getDocs(collection(db, 'uh_attempts')),
      ])
      const userIds = new Set<string>([
        ...resultSnapshot.docs.map((item) => item.id),
        ...progressSnapshot.docs.map((item) => item.id),
        ...attemptSnapshot.docs.map((item) => readString(asRecord(item.data()).uid)).filter(Boolean),
      ])
      await Promise.all([...userIds].map(async (uid) => {
        await Promise.all([
          deleteDoc(doc(db, 'hasil', uid)),
          deleteDoc(doc(db, 'student_progress', uid)),
          resetUHAttempts(uid),
        ])
      }))
      clearLocalEquilabProgress()
      setActionNotice('Seluruh data progres dan nilai uji coba berhasil direset. Profil akun tetap tersimpan.')
    } catch (error) {
      setActionError(error instanceof Error ? `Reset semua data tidak selesai: ${error.message}` : 'Reset semua data tidak selesai.')
    } finally {
      setResettingAll(false)
    }
  }

  async function saveGrade() {
    if (!firebaseDb || !selectedAttempt || !validEssayScore || calculatedFinalScore === null) return
    setSavingGrade(true)
    setActionError('')
    try {
      await updateDoc(doc(firebaseDb, 'uh_attempts', selectedAttempt.id), {
        skorUraian: parsedEssayScore,
        nilaiAkhir: calculatedFinalScore,
        waktuKoreksi: new Date().toISOString(),
      })
    } catch (error) {
      setActionError(error instanceof Error ? `Nilai tidak dapat disimpan: ${error.message}` : 'Nilai tidak dapat disimpan.')
    } finally {
      setSavingGrade(false)
    }
  }

  return (
    <main className="teacher-dashboard">
      <header className="teacher-header">
        <div>
          <p className="teacher-eyebrow">RUANG KERJA PENGAJAR</p>
          <h1>Panel Guru</h1>
          <p>Pantau progres belajar, ujian, dan hasil koreksi siswa.</p>
        </div>
        <div className="teacher-header-actions">
          <a className="teacher-home-link" href="/#beranda">← Kembali ke Beranda</a>
          <button
            className="teacher-reset-all-button"
            type="button"
            disabled={resettingAll || Boolean(resettingUserId) || !firebaseDb}
            onClick={() => void resetAllStudentData()}
          >
            {resettingAll ? 'Mereset…' : 'Reset Semua Data Uji Coba'}
          </button>
          <button className="teacher-export-button" type="button" onClick={() => exportCsv(rows)}>
            Unduh Rekap Nilai (.csv)
          </button>
        </div>
      </header>

      <section className="teacher-stat-grid" aria-label="Ringkasan kelas">
        <article className="teacher-stat-card"><span>Total Siswa Terdaftar</span><strong>{rows.length}</strong></article>
        <article className="teacher-stat-card"><span>Tuntas Modul 1–3 (Siap UH)</span><strong>{readyStudents}</strong></article>
        <article className="teacher-stat-card"><span>Siswa Selesai UH</span><strong>{completedStudents}</strong></article>
        <article className={`teacher-stat-card${activeWarnings > 0 ? ' has-warning' : ''}`}><span>Peringatan Pelanggaran UH Aktif</span><strong>{activeWarnings}</strong></article>
      </section>

      {loadError && <p className="teacher-error" role="alert">{loadError}</p>}
      {actionError && <p className="teacher-error" role="alert">{actionError}</p>}
      {actionNotice && <p className="teacher-success" role="status">{actionNotice}</p>}
      {loading && <p className="teacher-loading" role="status">Memuat data kelas dari Firestore…</p>}

      <div className="teacher-tabs" role="tablist" aria-label="Bagian Panel Guru">
        <button type="button" role="tab" aria-selected={activeTab === 'progress'} className={activeTab === 'progress' ? 'active' : ''} onClick={() => setActiveTab('progress')}>Rekap Progres Kelas</button>
        <button type="button" role="tab" aria-selected={activeTab === 'monitoring'} className={activeTab === 'monitoring' ? 'active' : ''} onClick={() => setActiveTab('monitoring')}>Monitoring UH &amp; Anti-Curang</button>
        <button type="button" role="tab" aria-selected={activeTab === 'grading'} className={activeTab === 'grading' ? 'active' : ''} onClick={() => setActiveTab('grading')}>Koreksi Soal Uraian</button>
      </div>

      {activeTab === 'progress' && (
        <section className="teacher-panel-section" role="tabpanel">
          <div className="teacher-controls">
            <label className="teacher-search">Cari siswa
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nama atau email" />
            </label>
            <label>Filter status
              <select value={filter} onChange={(event) => setFilter(event.target.value as FilterValue)}>
                <option value="all">Semua siswa</option>
                <option value="ready">Siap UH</option>
                <option value="not-ready">Belum tuntas modul</option>
                <option value="completed-uh">UH selesai</option>
                <option value="violations">Ada pelanggaran</option>
              </select>
            </label>
            <span className="teacher-result-count">{visibleRows.length} siswa</span>
          </div>
          <div className="teacher-table-wrap">
            <table className="teacher-table">
              <thead><tr>
                <th>Nama / Email Siswa</th><th>Modul 1</th><th>Modul 2</th><th>Modul 3</th>
                <th>Paket UH</th><th>Skor Objektif</th><th>Skor Uraian</th><th>Nilai Akhir</th><th>Status Ujian</th>
                <th>Tindakan</th>
              </tr></thead>
              <tbody>
                {visibleRows.map((row) => <tr key={row.id}>
                  <td><b>{row.name || '—'}</b><small>{row.email || 'Email belum tersedia'}</small></td>
                  <td>{row.module1Complete ? 'Selesai' : 'Belum'}</td>
                  <td>{row.module2Score === null ? '—' : `${row.module2Score}%`}<small>{row.module2Passed ? 'Lulus' : 'Belum lulus'}</small></td>
                  <td>{row.module3Score === null ? '—' : `${row.module3Score}%`}<small>{row.module3Passed ? 'Lulus' : 'Belum lulus'}</small></td>
                  <td>{row.attempt?.packet ?? '—'}</td>
                  <td>{row.attempt?.objectiveScore === null || !row.attempt ? '—' : `${row.attempt.objectiveScore}%`}</td>
                  <td>{row.attempt?.essayScore === null || !row.attempt ? '—' : `${row.attempt.essayScore}%`}</td>
                  <td>{row.attempt?.finalScore === null || !row.attempt ? '—' : `${row.attempt.finalScore}%`}</td>
                  <td><span className={`teacher-status status-${row.attempt?.status ?? 'none'}`}>{statusLabel(row.attempt?.status ?? null)}</span></td>
                  <td className="teacher-actions teacher-student-reset-cell">
                    <button
                      type="button"
                      className="teacher-reset-button"
                      disabled={resettingAll || Boolean(resettingUserId)}
                      onClick={() => void resetStudentData(row)}
                    >
                      {resettingUserId === row.uid ? 'Mereset…' : 'Reset'}
                    </button>
                  </td>
                </tr>)}
                {!loading && visibleRows.length === 0 && <tr><td className="teacher-empty" colSpan={10}>Belum ada data siswa yang cocok dengan filter.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'monitoring' && (
        <section className="teacher-panel-section" role="tabpanel">
          <div className="teacher-table-wrap">
            <table className="teacher-table">
              <thead><tr><th>Siswa</th><th>Paket</th><th>Mulai</th><th>Status</th><th>Pelanggaran</th><th>Tindakan</th></tr></thead>
              <tbody>
                {latestAttempts.map(({ attempt, latest }) => <tr className={attempt.violationCount > 0 ? 'has-violation' : ''} key={attempt.id}>
                  <td><b>{rows.find((row) => row.uid === attempt.uid)?.name || attempt.email || 'Siswa'}</b><small>{attempt.email}</small>{!latest && <small>Riwayat ujian sebelumnya</small>}</td>
                  <td>{attempt.packet ?? '—'}</td>
                  <td>{formatTime(attempt.startedAt)}</td>
                  <td><span className={`teacher-status status-${attempt.status}`}>{statusLabel(attempt.status)}</span></td>
                  <td>{attempt.violationCount}</td>
                  <td className="teacher-actions">
                    <button type="button" className="teacher-secondary-button" onClick={() => setSelectedLog(attempt)}>Detail Log</button>
                    {attempt.status === 'locked' && <button type="button" className="teacher-reset-button" disabled={resettingAttemptId === attempt.attemptId} onClick={() => void resetAttempt(attempt)}>{resettingAttemptId === attempt.attemptId ? 'Mereset…' : 'Buka Kunci / Reset Ujian'}</button>}
                  </td>
                </tr>)}
                {!loading && latestAttempts.length === 0 && <tr><td className="teacher-empty" colSpan={6}>Belum ada rekaman ujian.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'grading' && (
        <section className="teacher-panel-section teacher-grading" role="tabpanel">
          <label>Pilih siswa / ujian
            <select
              value={selectedAttempt?.attemptId ?? ''}
              onChange={(event) => setSelectedAttemptId(event.target.value)}
            >
              <option value="">Pilih ujian yang sudah dikumpulkan</option>
              {gradeableAttempts.map((attempt) => (
                <option value={attempt.attemptId} key={attempt.attemptId}>
                  {(rows.find((row) => row.uid === attempt.uid)?.name || attempt.email || 'Siswa')} · Paket {attempt.packet} · {formatTime(attempt.finishedAt || attempt.startedAt)}
                </option>
              ))}
            </select>
          </label>

          {selectedAttempt?.packet ? (
            <>
              <div className="teacher-essay-list">
                {essayKeys.map((key) => {
                  const rubric = uhEssayRubric[selectedAttempt.packet!][key]
                  const packet = bankSoalUH[selectedAttempt.packet!]
                  const prompt = key === 'q1Alasan' ? packet.q1.reasonPrompt
                    : key === 'q2Alasan' ? packet.q2.reasonPrompt
                      : key.startsWith('q5') ? packet.q5.prompts[key.charCodeAt(2) - 97]
                        : packet.q6.prompts[3]
                  return (
                    <article className="teacher-essay-card" key={key}>
                      <div>
                        <p className="teacher-eyebrow">{rubric.label}</p>
                        <h3>{prompt}</h3>
                        <p className="teacher-student-answer">{selectedAttempt.essayAnswers[key] || 'Siswa tidak mengisi jawaban.'}</p>
                      </div>
                      <aside>
                        <b>Kunci jawaban / rubrik</b>
                        <p>{rubric.key}</p>
                        <ul>{rubric.criteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
                      </aside>
                    </article>
                  )
                })}
              </div>
              <div className="teacher-grade-box">
                <label>Nilai uraian (0–100)
                  <input type="number" min="0" max="100" step="1" value={essayScoreInput} onChange={(event) => setGradeDraft({ attemptId: selectedAttempt.attemptId, value: event.target.value })} />
                </label>
                <p>Nilai akhir: 60% objektif ({selectedAttempt.objectiveScore ?? '—'}) + 40% uraian ({validEssayScore ? parsedEssayScore : '—'}) = <b>{calculatedFinalScore === null ? '—' : `${calculatedFinalScore}%`}</b></p>
                <button type="button" className="teacher-export-button" disabled={!validEssayScore || savingGrade} onClick={() => void saveGrade()}>
                  {savingGrade ? 'Menyimpan…' : 'Simpan Nilai Akhir'}
                </button>
              </div>
            </>
          ) : <p className="teacher-empty-card">Belum ada siswa yang mengumpulkan UH untuk dikoreksi.</p>}
        </section>
      )}

      {selectedLog && (
        <div className="teacher-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedLog(null)
        }}>
          <section className="teacher-modal" role="dialog" aria-modal="true" aria-labelledby="teacher-log-title">
            <button type="button" className="teacher-modal-close" aria-label="Tutup detail log" onClick={() => setSelectedLog(null)}>×</button>
            <p className="teacher-eyebrow">PAKET {selectedLog.packet ?? '—'} · {selectedLog.email}</p>
            <h2 id="teacher-log-title">Riwayat Pelanggaran</h2>
            {selectedLog.violations.length ? (
              <ol>{selectedLog.violations.map((violation, index) => <li key={`${violation.timestamp}-${index}`}><time>{formatTime(violation.timestamp)}</time><span>{violation.jenis}</span></li>)}</ol>
            ) : <p>Tidak ada pelanggaran yang tercatat.</p>}
            <button type="button" className="teacher-secondary-button" onClick={() => setSelectedLog(null)}>Tutup</button>
          </section>
        </div>
      )}
    </main>
  )
}

export default TeacherPanelPage
