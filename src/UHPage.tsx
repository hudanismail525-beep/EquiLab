import { useCallback, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { bankSoalUH, type PaketSoalUH } from './data/bankSoalUH'
import { uhEssayRubric } from './data/uhEssayRubric'
import {
  readActiveAttempt,
  clearActiveAttempt,
  isUHAttemptReset,
  saveActiveAttempt,
  saveFinalAttempt,
  syncActiveAttemptToFirestore,
  syncAttemptToFirestore,
  type ActiveUHAttempt,
  type UHOptionOrders,
  type UHQuestionId,
  type UHAttemptRecord,
  type UHStatus,
  type ViolationRecord,
} from './uhAttempts'
import './uh.css'

type UHPageProps = {
  uid: string
  email: string
  isTeacher: boolean
  accessAllowed: boolean
  prerequisites: {
    module1: boolean
    module2Reading: boolean
    module2Passed: boolean
    module2Score: number | null
    module3Reading: boolean
    module3Passed: boolean
    module3Score: number | null
  }
}

const durationMilliseconds = 60 * 60 * 1000
const stages = ['Mula-mula', 'Reaksi', 'Setimbang']
const chartColors = ['#2563eb', '#f97316', '#16a34a', '#9333ea']
const questionIds: UHQuestionId[] = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']

function shuffle<T>(values: T[]): T[] {
  const shuffled = [...values]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

function createRandomizedLayout(packet: PaketSoalUH): Pick<ActiveUHAttempt, 'questionOrder' | 'optionOrders'> {
  const questions = bankSoalUH[packet]
  return {
    questionOrder: shuffle(questionIds),
    optionOrders: {
      q1: shuffle(questions.q1.options.map((_, index) => index)),
      q2: shuffle(questions.q2.options.map((_, index) => index)),
      q4: shuffle(questions.q4.options.map((_, index) => index)),
    },
  }
}

function hasExpectedIds(value: unknown, expected: string[]): value is string[] {
  return Array.isArray(value)
    && value.length === expected.length
    && new Set(value).size === expected.length
    && expected.every((id) => value.includes(id))
}

function hasExpectedIndexes(value: unknown, length: number): value is number[] {
  return Array.isArray(value)
    && value.length === length
    && new Set(value).size === length
    && value.every((index) => Number.isInteger(index) && index >= 0 && index < length)
}

function ensureRandomizedLayout(attempt: ActiveUHAttempt): ActiveUHAttempt {
  const packet = bankSoalUH[attempt.tipeSoal]
  const savedOptions = attempt.optionOrders as UHOptionOrders | undefined
  return {
    ...attempt,
    questionOrder: hasExpectedIds(attempt.questionOrder, questionIds)
      ? attempt.questionOrder as UHQuestionId[]
      : shuffle(questionIds),
    optionOrders: {
      q1: hasExpectedIndexes(savedOptions?.q1, packet.q1.options.length) ? savedOptions.q1 : shuffle(packet.q1.options.map((_, index) => index)),
      q2: hasExpectedIndexes(savedOptions?.q2, packet.q2.options.length) ? savedOptions.q2 : shuffle(packet.q2.options.map((_, index) => index)),
      q4: hasExpectedIndexes(savedOptions?.q4, packet.q4.options.length) ? savedOptions.q4 : shuffle(packet.q4.options.map((_, index) => index)),
    },
  }
}

function richText(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  const expression = /<(sub|sup)>(.*?)<\/\1>/g
  let start = 0
  let match: RegExpExecArray | null
  while ((match = expression.exec(text)) !== null) {
    if (match.index > start) parts.push(text.slice(start, match.index))
    const content = match[2]
    parts.push(match[1] === 'sub' ? <sub key={match.index}>{content}</sub> : <sup key={match.index}>{content}</sup>)
    start = expression.lastIndex
  }
  if (start < text.length) parts.push(text.slice(start))
  return parts
}

function parseDecimal(value: string | string[] | undefined): number | null {
  if (typeof value !== 'string' || value.trim() === '') return null
  const parsed = Number(value.trim().replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : null
}

function isNearAnswer(value: string | string[] | undefined, expected: number) {
  const parsed = parseDecimal(value)
  return parsed !== null && Math.abs(parsed - expected) <= 0.02
}

function getObjectiveScore(attempt: ActiveUHAttempt) {
  const packet = bankSoalUH[attempt.tipeSoal]
  const answers = attempt.jawaban
  let earned = 0
  let possible = 0
  possible += 1
  if (answers.q1 === String(packet.q1.answer)) earned += 1
  possible += 1
  if (answers.q2 === String(packet.q2.answer)) earned += 1
  possible += packet.q3.answers.length
  packet.q3.answers.forEach((answer, index) => {
    if (answers[`q3-${index}`] === String(answer)) earned += 1
  })
  possible += packet.q4.answers.length
  const selected = Array.isArray(answers.q4) ? answers.q4 : []
  packet.q4.answers.forEach((answer) => {
    if (selected.includes(String(answer))) earned += 1
  })
  possible += packet.q6.species.length * stages.length
  packet.q6.species.forEach((_, speciesIndex) => {
    const expected = [
      packet.q6.initial[speciesIndex],
      packet.q6.reactionChange[speciesIndex],
      packet.q6.equilibrium[speciesIndex],
    ]
    expected.forEach((value, stageIndex) => {
      if (isNearAnswer(answers[`q6a-${speciesIndex}-${stageIndex}`], value)) earned += 1
    })
  })
  possible += 2
  if (isNearAnswer(answers.q6b, packet.q6.kc)) earned += 1
  if (isNearAnswer(answers.q6c, packet.q6.kp)) earned += 1
  return Math.round((earned / possible) * 100)
}

function createAttemptId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function timerLabel(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60
  return [hours, minutes, remainingSeconds].map((part) => String(part).padStart(2, '0')).join(':')
}

function ConcentrationChart({ time, species }: { time: number[]; species: { formula: string; values: number[] }[] }) {
  const width = 720
  const height = 270
  const left = 54
  const right = 18
  const top = 18
  const bottom = 40
  const maximum = Math.max(...species.flatMap((item) => item.values)) * 1.12 || 1
  const x = (index: number) => left + (index / Math.max(1, time.length - 1)) * (width - left - right)
  const y = (value: number) => top + (1 - value / maximum) * (height - top - bottom)

  return (
    <div className="uh-chart-wrap">
      <svg className="uh-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafik konsentrasi terhadap waktu">
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const value = maximum * fraction
          const position = y(value)
          return (
            <g key={fraction}>
              <line x1={left} x2={width - right} y1={position} y2={position} className="uh-chart-grid" />
              <text x={left - 8} y={position + 4} textAnchor="end" className="uh-chart-label">{value.toFixed(2)}</text>
            </g>
          )
        })}
        <line x1={left} x2={left} y1={top} y2={height - bottom} className="uh-chart-axis" />
        <line x1={left} x2={width - right} y1={height - bottom} y2={height - bottom} className="uh-chart-axis" />
        {time.map((minute, index) => (
          <g key={minute}>
            <line x1={x(index)} x2={x(index)} y1={height - bottom} y2={height - bottom + 4} className="uh-chart-axis" />
            <text x={x(index)} y={height - bottom + 19} textAnchor="middle" className="uh-chart-label">{minute}</text>
          </g>
        ))}
        {species.map((item, speciesIndex) => {
          const points = item.values.map((value, index) => `${x(index)},${y(value)}`).join(' ')
          return (
            <g key={item.formula}>
              <polyline points={points} fill="none" stroke={chartColors[speciesIndex % chartColors.length]} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              {item.values.map((value, index) => <circle key={`${item.formula}-${index}`} cx={x(index)} cy={y(value)} r="3.5" fill={chartColors[speciesIndex % chartColors.length]} />)}
            </g>
          )
        })}
        <text transform={`translate(14 ${(height - bottom + top) / 2}) rotate(-90)`} textAnchor="middle" className="uh-chart-axis-label">Konsentrasi (M)</text>
        <text x={(width + left - right) / 2} y={height - 5} textAnchor="middle" className="uh-chart-axis-label">Waktu (menit)</text>
      </svg>
      <div className="uh-chart-legend">
        {species.map((item, index) => <span key={item.formula}><i style={{ backgroundColor: chartColors[index % chartColors.length] }} />{item.formula}</span>)}
      </div>
    </div>
  )
}

function makeRecord(attempt: ActiveUHAttempt, userId: string, email: string, statusUjian: UHStatus): UHAttemptRecord {
  const objectiveKeys = ['q1', 'q2', 'q6b', 'q6c']
  const packet = bankSoalUH[attempt.tipeSoal]
  packet.q3.answers.forEach((_, index) => objectiveKeys.push(`q3-${index}`))
  objectiveKeys.push('q4')
  packet.q6.species.forEach((_, speciesIndex) => stages.forEach((_, stageIndex) => objectiveKeys.push(`q6a-${speciesIndex}-${stageIndex}`)))
  const jawabanObjektif = Object.fromEntries(
    objectiveKeys.filter((key) => attempt.jawaban[key] !== undefined).map((key) => [key, attempt.jawaban[key]]),
  ) as Record<string, string | string[]>
  const uraianKeys = ['q1Alasan', 'q2Alasan', 'q5a', 'q5b', 'q5c', 'q6d']
  const jawabanUraian = Object.fromEntries(uraianKeys.map((key) => [key, typeof attempt.jawaban[key] === 'string' ? attempt.jawaban[key] : '']))
  return {
    attemptId: attempt.attemptId,
    uid: userId,
    email,
    tipeSoal: attempt.tipeSoal,
    waktuMulai: attempt.waktuMulai,
    waktuSelesai: new Date().toISOString(),
    statusUjian,
    questionOrder: attempt.questionOrder,
    optionOrders: attempt.optionOrders,
    jumlahPelanggaran: attempt.riwayatPelanggaran.length,
    riwayatPelanggaran: attempt.riwayatPelanggaran,
    skorObjektif: getObjectiveScore(attempt),
    jawabanObjektif,
    jawabanUraian,
  }
}

function TeacherPreviewBanner() {
  return <aside className="uh-teacher-preview" role="status"><b>Mode Pratinjau Guru</b><span>Jawaban dan aktivitas di halaman ini tidak disimpan ke riwayat ujian siswa.</span></aside>
}

function UHPage({ uid, email, isTeacher, accessAllowed, prerequisites }: UHPageProps) {
  const [attempt, setAttempt] = useState<ActiveUHAttempt | null>(null)
  const [phase, setPhase] = useState<'rules' | 'exam' | 'submitted' | 'locked'>('rules')
  const [clock, setClock] = useState(0)
  const [fullscreenActive, setFullscreenActive] = useState(false)
  const [notice, setNotice] = useState('')
  const [syncMessage, setSyncMessage] = useState('')
  const [violationWarning, setViolationWarning] = useState('')
  const [starting, setStarting] = useState(false)
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const attemptRef = useRef<ActiveUHAttempt | null>(null)
  const finalizedRef = useRef(false)
  const focusViolationAtRef = useRef(0)
  const finishRef = useRef<(current: ActiveUHAttempt, status: UHStatus) => void>(() => undefined)

  useEffect(() => {
    if (!accessAllowed || isTeacher) return
    let cancelled = false
    const timeoutId = window.setTimeout(() => {
      void (async () => {
        const restored = readActiveAttempt(uid)
        if (restored.error) setNotice(restored.error)
        if (!restored.attempt) return
        try {
          if (await isUHAttemptReset(restored.attempt.attemptId)) {
            if (!cancelled) clearActiveAttempt(uid)
            return
          }
          if (cancelled) return
          const restoredAttempt = ensureRandomizedLayout(restored.attempt)
          attemptRef.current = restoredAttempt
          setAttempt(restoredAttempt)
          setPhase('exam')
          setClock(Date.now())
          saveActiveAttempt(uid, restoredAttempt)
          void syncActiveAttemptToFirestore(uid, email, restoredAttempt).then((error) => {
            if (error) setSyncMessage(error)
          })
        } catch (error) {
          if (!cancelled) setNotice(error instanceof Error
            ? `Status reset ujian tidak dapat diperiksa: ${error.message}`
            : 'Status reset ujian tidak dapat diperiksa.')
        }
      })()
    }, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
    }
  }, [accessAllowed, email, isTeacher, uid])

  useEffect(() => {
    function syncFullscreenState() {
      setFullscreenActive(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', syncFullscreenState)
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState)
  }, [])

  useEffect(() => {
    if (phase !== 'exam') return
    const initialTick = window.setTimeout(() => setClock(Date.now()), 0)
    const intervalId = window.setInterval(() => setClock(Date.now()), 1000)
    return () => {
      window.clearTimeout(initialTick)
      window.clearInterval(intervalId)
    }
  }, [phase])

  const finishAttempt = useCallback((current: ActiveUHAttempt, status: UHStatus) => {
    if (finalizedRef.current) return
    finalizedRef.current = true
    setPhase(status === 'locked' ? 'locked' : 'submitted')
    if (isTeacher) {
      setSyncMessage('Pratinjau guru selesai. Hasil tidak disimpan ke riwayat ujian.')
      return
    }
    const record = makeRecord(current, uid, email, status)
    const localError = saveFinalAttempt(uid, record)
    if (localError) setNotice(localError)
    void syncAttemptToFirestore(record).then((error) => {
      if (error) setSyncMessage(error)
      else setSyncMessage('Rekaman ujian berhasil disimpan ke Firestore.')
    })
  }, [email, isTeacher, uid])

  useEffect(() => {
    finishRef.current = finishAttempt
  }, [finishAttempt])

  useEffect(() => {
    if (phase !== 'exam' || !attempt || isTeacher) return
    if (attempt.deadline <= clock) finishRef.current(attempt, 'auto-submitted')
  }, [attempt, clock, isTeacher, phase])

  useEffect(() => {
    if (phase !== 'exam' || !attempt || isTeacher) return

    function countViolation(kind: string) {
      const current = attemptRef.current
      if (!current || finalizedRef.current) return
      const now = Date.now()
      if ((kind === 'Berpindah tab/aplikasi' || kind === 'Jendela ujian kehilangan fokus') && now - focusViolationAtRef.current < 1200) return
      if (kind === 'Berpindah tab/aplikasi' || kind === 'Jendela ujian kehilangan fokus') focusViolationAtRef.current = now
      const violation: ViolationRecord = { jenis: kind, timestamp: new Date(now).toISOString() }
      const updated = { ...current, riwayatPelanggaran: [...current.riwayatPelanggaran, violation] }
      attemptRef.current = updated
      setAttempt(updated)
      if (!isTeacher) {
        const saveError = saveActiveAttempt(uid, updated)
        if (saveError) setNotice(saveError)
        void syncActiveAttemptToFirestore(uid, email, updated).then((error) => {
          if (error) setSyncMessage(error)
        })
      }
      if (updated.riwayatPelanggaran.length >= 3) {
        finishRef.current(updated, 'locked')
      } else {
        setViolationWarning(`${kind}. Ini pelanggaran ke-${updated.riwayatPelanggaran.length}/3. Pelanggaran ketiga akan mengunci ujian.`)
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'hidden') countViolation('Berpindah tab/aplikasi')
    }
    function handleBlur() {
      countViolation('Jendela ujian kehilangan fokus')
    }
    function handleFullscreenChange() {
      if (!document.fullscreenElement) countViolation('Keluar dari layar penuh')
    }
    function handleContextMenu(event: MouseEvent) {
      event.preventDefault()
      countViolation('Klik kanan')
    }
    function handleKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase()
      const blockedShortcut =
        ((event.ctrlKey || event.metaKey) && ['c', 'v', 'u'].includes(key)) ||
        (event.ctrlKey && event.shiftKey && key === 'i') ||
        key === 'f12'
      if (blockedShortcut) {
        event.preventDefault()
        countViolation(`Pintasan keyboard diblokir (${event.key})`)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleBlur)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handleBlur)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [attempt, email, isTeacher, phase, uid])

  async function beginExam() {
    if (starting) return
    setStarting(true)
    setNotice('')
    try {
      if (!isTeacher && (!document.fullscreenEnabled || !document.documentElement.requestFullscreen)) {
        setNotice('Browser ini tidak mendukung Fullscreen API. Ujian tidak dapat dimulai.')
        return
      }
      if (!isTeacher) await document.documentElement.requestFullscreen()
      setFullscreenActive(true)
      const packetTypes = Object.keys(bankSoalUH) as PaketSoalUH[]
      const tipeSoal = packetTypes[Math.floor(Math.random() * packetTypes.length)]
      const waktuMulai = new Date().toISOString()
      const freshAttempt: ActiveUHAttempt = {
        attemptId: createAttemptId(),
        tipeSoal,
        ...createRandomizedLayout(tipeSoal),
        waktuMulai,
        deadline: Date.now() + durationMilliseconds,
        jawaban: {},
        riwayatPelanggaran: [],
      }
      if (!isTeacher) {
        const saveError = saveActiveAttempt(uid, freshAttempt)
        if (saveError) {
          setNotice(saveError)
          if (document.fullscreenElement) await document.exitFullscreen()
          setFullscreenActive(false)
          return
        }
      }
      finalizedRef.current = false
      attemptRef.current = freshAttempt
      setAttempt(freshAttempt)
      setPhase('exam')
      setClock(Date.now())
      if (!isTeacher) {
        void syncActiveAttemptToFirestore(uid, email, freshAttempt).then((error) => {
          if (error) setSyncMessage(error)
        })
      }
    } catch (error) {
      setNotice(error instanceof Error
        ? `Layar penuh tidak dapat diaktifkan: ${error.message}. Izinkan fullscreen lalu coba kembali.`
        : 'Layar penuh tidak dapat diaktifkan. Izinkan fullscreen lalu coba kembali.')
    } finally {
      setStarting(false)
    }
  }

  async function restoreFullscreen() {
    try {
      await document.documentElement.requestFullscreen()
      setFullscreenActive(true)
      setNotice('')
    } catch (error) {
      setNotice(error instanceof Error ? `Tidak dapat kembali ke layar penuh: ${error.message}` : 'Tidak dapat kembali ke layar penuh.')
    }
  }

  function updateAnswer(key: string, value: string | string[]) {
    if (!attempt) return
    const updated = { ...attempt, jawaban: { ...attempt.jawaban, [key]: value } }
    attemptRef.current = updated
    setAttempt(updated)
    if (!isTeacher) {
      const saveError = saveActiveAttempt(uid, updated)
      if (saveError) setNotice(saveError)
    }
  }

  function submitExam() {
    if (!attempt || finalizedRef.current) return
    setConfirmSubmit(true)
  }

  if (!accessAllowed && !isTeacher) {
    return (
      <main className="uh-page">
        {isTeacher && <TeacherPreviewBanner />}
        <section className="uh-lock-card" aria-labelledby="uh-lock-title">
          <span className="uh-lock-icon" aria-hidden="true">🔒</span>
          <p className="uh-eyebrow">AKSES ULANGAN HARIAN</p>
          <h1 id="uh-lock-title">Ulangan Harian terkunci</h1>
          <p>Selesaikan seluruh bacaan dan capai nilai latihan minimal 85% sesuai rincian syarat berikut untuk membuka ujian.</p>
          <ul className="uh-prerequisite-list">
            {[
              { label: 'Modul 1 — seluruh bacaan dan 8 slide selesai', complete: prerequisites.module1 },
              { label: 'Modul 2 — seluruh bahan bacaan selesai', complete: prerequisites.module2Reading },
              { label: `Modul 2 — nilai latihan minimal 85% (skor ${prerequisites.module2Score ?? '—'}%)`, complete: prerequisites.module2Passed },
              { label: 'Modul 3 — seluruh bahan bacaan selesai', complete: prerequisites.module3Reading },
              { label: `Modul 3 — nilai latihan minimal 85% (skor ${prerequisites.module3Score ?? '—'}%)`, complete: prerequisites.module3Passed },
            ].map(({ label, complete }) => (
              <li key={label} className={complete ? 'is-complete' : ''}>
                <span aria-hidden="true">{complete ? '✓' : '○'}</span><span>{label}</span><b>{complete ? 'Terpenuhi' : 'Belum terpenuhi'}</b>
              </li>
            ))}
          </ul>
          <a className="uh-back-link" href="#beranda">Kembali ke beranda</a>
        </section>
      </main>
    )
  }

  if (phase === 'rules') {
    return (
      <main className="uh-page">
        {isTeacher && <TeacherPreviewBanner />}
        <div className="uh-heading">
          <a className="uh-back-link" href="#beranda">← Beranda</a>
          <p className="uh-eyebrow">ULANGAN HARIAN · KIMIA XI</p>
          <h1>Kesetimbangan Kimia</h1>
          <p>{isTeacher ? 'Pratinjau ini tidak menyimpan attempt atau mengubah riwayat ujian siswa.' : 'Baca tata tertib sebelum memulai. Paket soal dipilih acak dan tetap tersimpan jika halaman dimuat ulang.'}</p>
        </div>
        <section className="uh-rules-card">
          <h2>Tata tertib ujian</h2>
          <ol>
            <li>Waktu pengerjaan 60 menit dan ujian dimulai dalam mode layar penuh.</li>
            <li>Kerjakan secara mandiri. Jangan berpindah tab/aplikasi atau keluar dari layar penuh.</li>
            <li>Klik kanan serta pintasan salin, tempel, lihat sumber, dan alat pengembang diblokir.</li>
            <li>Pelanggaran pertama dan kedua mendapat peringatan. Pelanggaran ketiga mengunci ujian.</li>
            <li>Jawaban objektif dinilai otomatis; jawaban uraian disimpan untuk koreksi guru.</li>
          </ol>
          {notice && <p className="uh-message" role="alert">{notice}</p>}
          <button className="uh-primary-button" type="button" onClick={() => void beginExam()} disabled={starting}>
            {starting ? 'Menyiapkan ujian…' : isTeacher ? 'Mulai Pratinjau' : 'Mulai Ujian (Mode Layar Penuh)'}
          </button>
        </section>
      </main>
    )
  }

  if (phase === 'submitted' || phase === 'locked') {
    return (
      <main className="uh-page">
        {isTeacher && <TeacherPreviewBanner />}
        <section className={`uh-finish-card${phase === 'locked' ? ' is-locked' : ''}`} role="status">
          <span className="uh-finish-icon" aria-hidden="true">{phase === 'locked' ? '🔒' : '✓'}</span>
          <p className="uh-eyebrow">STATUS UJIAN</p>
          <h1>{phase === 'locked' ? 'Ujian Terkunci Akibat Pelanggaran (3/3)' : 'Ujian berhasil dikumpulkan'}</h1>
          <p>{phase === 'locked'
            ? 'Ujian dihentikan setelah pelanggaran ketiga. Rekaman jawaban telah disimpan untuk ditinjau.'
            : isTeacher
              ? 'Pratinjau selesai. Tidak ada jawaban atau rekaman yang disimpan.'
              : 'Jawaban dan rekaman ujian tersimpan. Hasil menunggu peninjauan guru.'}</p>
          {syncMessage && <p className={syncMessage.includes('gagal') || syncMessage.includes('belum dikonfigurasi') ? 'uh-sync-warning' : 'uh-sync-success'} role="status">{syncMessage}</p>}
          {notice && <p className="uh-message" role="alert">{notice}</p>}
          <a className="uh-back-link" href="#beranda">Kembali ke beranda</a>
        </section>
      </main>
    )
  }

  if (!attempt) return <main className="uh-page">{isTeacher && <TeacherPreviewBanner />}<p role="status">Memulihkan sesi ujian…</p></main>

  const packet = bankSoalUH[attempt.tipeSoal]
  const questionOrder = attempt.questionOrder ?? questionIds
  const optionOrders = attempt.optionOrders ?? {
    q1: packet.q1.options.map((_, index) => index),
    q2: packet.q2.options.map((_, index) => index),
    q4: packet.q4.options.map((_, index) => index),
  }
  const essayRubrics = uhEssayRubric[attempt.tipeSoal]
  const remaining = Math.max(0, attempt.deadline - clock)
  const isRestoringFullscreen = !fullscreenActive
  const updateText = (key: string) => (event: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => updateAnswer(key, event.target.value)
  const renderTextArea = (key: string, label: string, rows = 3) => (
    <label className="uh-answer-field" htmlFor={`answer-${key}`}>
      <span>{label}</span>
      <textarea id={`answer-${key}`} rows={rows} value={typeof attempt.jawaban[key] === 'string' ? attempt.jawaban[key] as string : ''} onChange={updateText(key)} />
    </label>
  )
  const renderNumberInput = (key: string, label: string) => (
    <label className="uh-answer-field uh-number-field" htmlFor={`answer-${key}`}>
      <span>{label}</span>
      <input id={`answer-${key}`} type="text" inputMode="decimal" placeholder="Masukkan nilai" value={typeof attempt.jawaban[key] === 'string' ? attempt.jawaban[key] as string : ''} onChange={updateText(key)} />
    </label>
  )
  const renderEssayRubric = (key: string) => {
    const rubric = essayRubrics[key]
    if (!isTeacher || !rubric) return null
    return (
      <aside className="teacher-answer-key">
        <b>Kunci Jawaban &amp; Rubrik Guru</b>
        <p><strong>{rubric.label}:</strong> {rubric.key}</p>
        <ul>{rubric.criteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
      </aside>
    )
  }
  const renderTeacherKey = (answer: ReactNode, explanation: string) => isTeacher ? (
    <aside className="teacher-answer-key">
      <b>Kunci Jawaban Guru</b>
      <div><span className="teacher-option-mark">✓ Kunci Jawaban</span> {answer}</div>
      <p><strong>Pembahasan:</strong> {explanation}</p>
    </aside>
  ) : null

  return (
    <main className="uh-page uh-exam-page">
      {isTeacher && <TeacherPreviewBanner />}
      <header className="uh-exam-header">
        <div><p className="uh-eyebrow">ULANGAN HARIAN · PAKET {attempt.tipeSoal}</p><h1>Kesetimbangan Kimia</h1></div>
        <div className={`uh-timer${remaining < 5 * 60 * 1000 ? ' is-danger' : ''}`} role="timer" aria-label={`Sisa waktu ${timerLabel(remaining)}`}>{timerLabel(remaining)}</div>
      </header>
      <div className="uh-exam-meta"><span>{isTeacher ? 'Mode pratinjau — tanpa pencatatan pelanggaran' : '3 pelanggaran akan mengunci ujian'}</span><span>Pelanggaran: <b>{attempt.riwayatPelanggaran.length}/3</b></span></div>
      {notice && <p className="uh-message" role="alert">{notice}</p>}
      {syncMessage && <p className="uh-sync-warning" role="status">{syncMessage}</p>}
      {isRestoringFullscreen && (
        <div className="uh-fullscreen-overlay" role="dialog" aria-modal="true" aria-labelledby="uh-fullscreen-title">
          <div><h2 id="uh-fullscreen-title">Ujian memerlukan layar penuh</h2><p>Waktu ujian tetap berjalan. Aktifkan kembali layar penuh untuk melanjutkan.</p><button className="uh-primary-button" type="button" onClick={() => void restoreFullscreen()}>Kembali ke layar penuh</button></div>
        </div>
      )}
      <section className="uh-question-card" style={{ order: questionOrder.indexOf('q1') + 1 }} aria-labelledby="uh-q1-title">
        <div className="uh-question-heading"><span>01</span><div><h2 id="uh-q1-title">Pilihan Ganda</h2><p>{richText(packet.q1.stem)}</p></div></div>
        <div className="uh-options">
          {optionOrders.q1.map((optionId, position) => {
            const option = packet.q1.options[optionId]
            return <label className={`uh-option${isTeacher && optionId === packet.q1.answer ? ' teacher-correct-option' : ''}`} key={optionId}><input type="radio" name="q1" checked={attempt.jawaban.q1 === String(optionId)} onChange={() => updateAnswer('q1', String(optionId))} /><b>{String.fromCharCode(65 + position)}.</b><span>{richText(option)}</span>{isTeacher && optionId === packet.q1.answer && <span className="teacher-option-mark">✓ Kunci Jawaban</span>}</label>
          })}
        </div>
        {renderTeacherKey(<>{String.fromCharCode(65 + optionOrders.q1.indexOf(packet.q1.answer))}. {richText(packet.q1.options[packet.q1.answer])}</>, 'Perhatikan fase atau hubungan koefisien pada reaksi; zat murni tidak dimasukkan ke ekspresi kesetimbangan.')}
        {renderTextArea('q1Alasan', `Alasan Jawaban — ${packet.q1.reasonPrompt}`)}
        {renderEssayRubric('q1Alasan')}
      </section>

      <section className="uh-question-card" style={{ order: questionOrder.indexOf('q2') + 1 }} aria-labelledby="uh-q2-title">
        <div className="uh-question-heading"><span>02</span><div><h2 id="uh-q2-title">Pilihan Ganda</h2><p>{richText(packet.q2.stem)}</p></div></div>
        <div className="uh-options">
          {optionOrders.q2.map((optionId, position) => {
            const option = packet.q2.options[optionId]
            return <label className={`uh-option${isTeacher && optionId === packet.q2.answer ? ' teacher-correct-option' : ''}`} key={optionId}><input type="radio" name="q2" checked={attempt.jawaban.q2 === String(optionId)} onChange={() => updateAnswer('q2', String(optionId))} /><b>{String.fromCharCode(65 + position)}.</b><span>{richText(option)}</span>{isTeacher && optionId === packet.q2.answer && <span className="teacher-option-mark">✓ Kunci Jawaban</span>}</label>
          })}
        </div>
        {renderTeacherKey(<>{String.fromCharCode(65 + optionOrders.q2.indexOf(packet.q2.answer))}. {richText(packet.q2.options[packet.q2.answer])}</>, 'Sesuaikan persamaan target dengan persamaan yang diketahui; pembalikan reaksi membalik K dan perubahan koefisien mempangkatkan K.')}
        {renderTextArea('q2Alasan', `Alasan Jawaban — ${packet.q2.reasonPrompt}`)}
        {renderEssayRubric('q2Alasan')}
      </section>

      <section className="uh-question-card" style={{ order: questionOrder.indexOf('q3') + 1 }} aria-labelledby="uh-q3-title">
        <div className="uh-question-heading"><span>03</span><div><h2 id="uh-q3-title">Benar atau Salah</h2><p>{richText(packet.q3.stem)}</p></div></div>
        <div className="uh-table-scroll"><table className="uh-table uh-truth-table"><thead><tr><th>Pernyataan</th><th>Benar</th><th>Salah</th></tr></thead><tbody>
          {packet.q3.statements.map((statement, index) => (
            <tr key={statement}><td>{index + 1}. {richText(statement)}</td>{[true, false].map((value) => <td key={String(value)}><label className="uh-radio-choice"><input type="radio" name={`q3-${index}`} checked={attempt.jawaban[`q3-${index}`] === String(value)} onChange={() => updateAnswer(`q3-${index}`, String(value))} /><span className="uh-visually-hidden">{value ? 'Benar' : 'Salah'} untuk pernyataan {index + 1}</span>{isTeacher && value === packet.q3.answers[index] && <span className="teacher-option-mark">✓</span>}</label></td>)}</tr>
          ))}
        </tbody></table></div>
        {renderTeacherKey(<ul>{packet.q3.answers.map((answer, index) => <li key={index}>{index + 1}. {answer ? 'Benar' : 'Salah'}</li>)}</ul>, 'Pergeseran kesetimbangan mengikuti asas Le Chatelier; nilai K hanya berubah ketika suhu berubah.')}
      </section>

      <section className="uh-question-card" style={{ order: questionOrder.indexOf('q4') + 1 }} aria-labelledby="uh-q4-title">
        <div className="uh-question-heading"><span>04</span><div><h2 id="uh-q4-title">Pilihan Ganda Kompleks</h2><p>{richText(packet.q4.stem)}</p><span className="uh-selection-count">Dipilih: {(Array.isArray(attempt.jawaban.q4) ? attempt.jawaban.q4.length : 0)}/3</span></div></div>
        <div className="uh-options">
          {optionOrders.q4.map((optionId, position) => {
            const option = packet.q4.options[optionId]
            const selected = Array.isArray(attempt.jawaban.q4) ? attempt.jawaban.q4 : []
            const isChecked = selected.includes(String(optionId))
            const isCorrect = packet.q4.answers.includes(optionId)
            return <label className={`uh-option${isTeacher && isCorrect ? ' teacher-correct-option' : ''}`} key={optionId}><input type="checkbox" checked={isChecked} disabled={!isChecked && selected.length >= 3} onChange={() => updateAnswer('q4', isChecked ? selected.filter((item) => item !== String(optionId)) : [...selected, String(optionId)])} /><b>{String.fromCharCode(65 + position)}.</b><span>{richText(option)}</span>{isTeacher && isCorrect && <span className="teacher-option-mark">✓ Kunci Jawaban</span>}</label>
          })}
        </div>
        {renderTeacherKey(<p>{packet.q4.answers.map((answer) => `${String.fromCharCode(65 + optionOrders.q4.indexOf(answer))}. ${packet.q4.options[answer]}`).join(' · ')}</p>, 'Pilih pernyataan yang sesuai dengan perubahan konsentrasi, tekanan, suhu, atau pengaruh katalis pada kesetimbangan.')}
      </section>

      <section className="uh-question-card" style={{ order: questionOrder.indexOf('q5') + 1 }} aria-labelledby="uh-q5-title">
        <div className="uh-question-heading"><span>05</span><div><h2 id="uh-q5-title">Analisis Tabel dan Grafik</h2><p>{richText(packet.q5.stem)}</p><p className="uh-reaction">{richText(packet.q5.reaction)}</p></div></div>
        <div className="uh-table-scroll"><table className="uh-table"><thead><tr><th>Waktu (menit)</th>{packet.q5.time.map((time) => <th key={time}>{time}</th>)}</tr></thead><tbody>
          {packet.q5.species.map((species) => <tr key={species.formula}><th>{richText(species.formula)}</th>{species.values.map((value, index) => <td key={`${species.formula}-${index}`}>{value.toFixed(2).replace('.', ',')}</td>)}</tr>)}
        </tbody></table></div>
        <ConcentrationChart time={packet.q5.time} species={packet.q5.species} />
        <div className="uh-essay-list">{packet.q5.prompts.map((prompt, index) => {
          const key = `q5${String.fromCharCode(97 + index)}`
          return <div key={key}>{renderTextArea(key, `${String.fromCharCode(97 + index)}. ${prompt}`, 4)}{renderEssayRubric(key)}</div>
        })}</div>
      </section>

      <section className="uh-question-card" style={{ order: questionOrder.indexOf('q6') + 1 }} aria-labelledby="uh-q6-title">
        <div className="uh-question-heading"><span>06</span><div><h2 id="uh-q6-title">Perhitungan MRS, Kc, Kp, dan Pergeseran</h2><p>{richText(packet.q6.stem)}</p><p className="uh-reaction">{richText(packet.q6.reaction)}</p></div></div>
        <h3 className="uh-subquestion-title">a. Tabel MRS (mol)</h3>
        <div className="uh-table-scroll"><table className="uh-table uh-mrs-table"><thead><tr><th>Zat</th>{stages.map((stage) => <th key={stage}>{stage}</th>)}</tr></thead><tbody>
          {packet.q6.species.map((species, speciesIndex) => <tr key={species}><th>{richText(species)}</th>{stages.map((stage, stageIndex) => {
            const key = `q6a-${speciesIndex}-${stageIndex}`
            return <td key={stage}><input aria-label={`${species}, ${stage}`} type="text" inputMode="decimal" value={typeof attempt.jawaban[key] === 'string' ? attempt.jawaban[key] as string : ''} onChange={updateText(key)} /></td>
          })}</tr>)}
        </tbody></table></div>
        {renderTeacherKey(<table className="uh-teacher-mrs"><thead><tr><th>Zat</th><th>Mula-mula</th><th>Reaksi</th><th>Setimbang</th></tr></thead><tbody>{packet.q6.species.map((species, index) => <tr key={species}><th>{species}</th><td>{packet.q6.initial[index]}</td><td>{packet.q6.reactionChange[index]}</td><td>{packet.q6.equilibrium[index]}</td></tr>)}</tbody></table>, 'Baris reaksi ditentukan dari koefisien stoikiometri dan derajat reaksi pada soal.')}
        {renderNumberInput('q6b', 'b. Nilai Kc')}
        {renderTeacherKey(packet.q6.kc, 'Masukkan konsentrasi setimbang ke dalam ekspresi Kc; zat padat dan cairan murni tidak dimasukkan.')}
        {renderNumberInput('q6c', 'c. Nilai Kp')}
        {renderTeacherKey(packet.q6.kp, 'Gunakan Kp = Kc(RT)^Δng dengan perubahan jumlah mol gas sesuai reaksi.')}
        {renderTextArea('q6d', `d. ${packet.q6.prompts[3]}`, 4)}
        {renderEssayRubric('q6d')}
      </section>

      <footer className="uh-submit-bar" style={{ order: questionIds.length + 1 }}>
        <span>{isTeacher ? 'Pratinjau guru — jawaban tidak tersimpan.' : 'Jawaban tersimpan otomatis di perangkat ini.'}</span>
        <button className="uh-primary-button" type="button" onClick={submitExam}>Kumpulkan Ujian</button>
      </footer>
      {confirmSubmit && (
        <div className="uh-warning-backdrop" role="presentation">
          <section className="uh-warning-dialog uh-submit-dialog" role="alertdialog" aria-modal="true" aria-labelledby="uh-submit-title">
            <p className="uh-eyebrow">KONFIRMASI PENGUMPULAN</p>
            <h2 id="uh-submit-title">Kumpulkan ujian sekarang?</h2>
            <p>Jawaban yang sudah dikumpulkan tidak dapat diubah.</p>
            <div className="uh-dialog-actions">
              <button type="button" className="uh-cancel-button" onClick={() => setConfirmSubmit(false)}>Kembali mengerjakan</button>
              <button type="button" className="uh-primary-button" onClick={() => { setConfirmSubmit(false); finishAttempt(attempt, 'submitted') }}>Ya, kumpulkan</button>
            </div>
          </section>
        </div>
      )}
      {violationWarning && (
        <div className="uh-warning-backdrop" role="presentation">
          <section className="uh-warning-dialog" role="alertdialog" aria-modal="true" aria-labelledby="uh-warning-title">
            <span className="uh-warning-mark" aria-hidden="true">!</span>
            <p className="uh-eyebrow">PERINGATAN ANTI-CURANG · {attempt.riwayatPelanggaran.length}/3</p>
            <h2 id="uh-warning-title">Jangan ulangi pelanggaran</h2>
            <p>{violationWarning}</p>
            <button type="button" className="uh-primary-button" onClick={() => setViolationWarning('')}>Saya mengerti</button>
          </section>
        </div>
      )}
    </main>
  )
}

export default UHPage
