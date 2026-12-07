import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { isModule2Passed, MODULE2_PASS_MARK, type Module2Progress } from './module2Progress'
import EquilibriumCalculator from './EquilibriumCalculator'
import { createRandomizedExerciseLayout, isPermutation, readRandomizedExercise, saveRandomizedExercise, type RandomizedExerciseAttempt } from './randomizedExercise'

type Module2PageProps = {
  uid: string
  isTeacher: boolean
  progress: Module2Progress
  progressError: string
  onProgressChange: (progress: Module2Progress) => void
}

function teacherExplanation(questionId: string) {
  if (questionId.startsWith('rx')) return 'Gunakan fase zat untuk menentukan jenis kesetimbangan dan susun ekspresi K berdasarkan koefisien reaksi.'
  if (questionId.startsWith('activity2')) return 'Substitusikan data setimbang ke dalam ekspresi K yang sesuai untuk reaksi tersebut.'
  if (questionId.startsWith('activity3')) return 'Sesuaikan reaksi target dengan membalik atau mengalikan koefisien, lalu terapkan aturan perubahan nilai K.'
  if (questionId.startsWith('activity4') || questionId.startsWith('activity5')) return 'Gunakan perbandingan koefisien pada tabel MRS; hitung tetapan dari konsentrasi atau tekanan pada keadaan setimbang.'
  return 'Kc berbasis konsentrasi, Kp berbasis tekanan parsial, dan Δn adalah koefisien gas produk dikurangi reaktan.'
}

function TeacherAnswerKey({
  isTeacher,
  answer,
  explanation,
}: {
  isTeacher: boolean
  answer: string
  explanation: string
}) {
  if (!isTeacher) return null
  return (
    <aside className="teacher-answer-key">
      <b>Kunci Jawaban Guru</b>
      <p><span className="teacher-option-mark">✓ Kunci Jawaban</span> {answer}</p>
      <p><strong>Pembahasan:</strong> {explanation}</p>
    </aside>
  )
}

type AssessmentItem = {
  id: string
  questionId: string
  expected: string | number
}

const assessmentItems: AssessmentItem[] = [
  { id: 'rx1-type', questionId: 'rx1', expected: 'homogeneous' },
  { id: 'rx1-kc', questionId: 'rx1', expected: 'rx1-kc' },
  { id: 'rx1-kp', questionId: 'rx1', expected: 'rx1-kp' },
  { id: 'rx2-type', questionId: 'rx2', expected: 'heterogeneous' },
  { id: 'rx2-kc', questionId: 'rx2', expected: 'rx2-kc' },
  { id: 'rx2-kp', questionId: 'rx2', expected: 'rx2-kp' },
  { id: 'rx3-type', questionId: 'rx3', expected: 'homogeneous' },
  { id: 'rx3-kc', questionId: 'rx3', expected: 'rx3-kc' },
  { id: 'rx3-kp', questionId: 'rx3', expected: 'no-gas' },
  { id: 'activity1-industry-stage', questionId: 'activity1-industry', expected: 'stage-one' },
  { id: 'activity1-industry-reason', questionId: 'activity1-industry', expected: 'products-favored' },
  { id: 'activity2-q1', questionId: 'activity2-q1', expected: 0.25 },
  { id: 'activity2-q2', questionId: 'activity2-q2', expected: 4 / 9 },
  { id: 'activity2-q3', questionId: 'activity2-q3', expected: 0.2 },
  { id: 'activity3-equation1', questionId: 'activity3-q1', expected: 'target-one' },
  { id: 'activity3-k1', questionId: 'activity3-q1', expected: 0.05 },
  { id: 'activity3-equation2', questionId: 'activity3-q2', expected: 'target-two' },
  { id: 'activity3-k2', questionId: 'activity3-q2', expected: 0.5 },
  ...mrsAssessmentItems('activity4-q1', 'activity4-q1', ['CO', 'H₂O', 'CO₂', 'H₂'], [
    [2, -1, 1], [2, -1, 1], [0, 1, 1], [0, 1, 1],
  ]),
  { id: 'activity4-q1-conc-CO', questionId: 'activity4-q1', expected: 0.5 },
  { id: 'activity4-q1-conc-H₂O', questionId: 'activity4-q1', expected: 0.5 },
  { id: 'activity4-q1-conc-CO₂', questionId: 'activity4-q1', expected: 0.5 },
  { id: 'activity4-q1-conc-H₂', questionId: 'activity4-q1', expected: 0.5 },
  { id: 'activity4-q1-kc', questionId: 'activity4-q1', expected: 1 },
  { id: 'activity4-q1-dn', questionId: 'activity4-q1', expected: 0 },
  { id: 'activity4-q1-kp', questionId: 'activity4-q1', expected: 1 },
  ...mrsAssessmentItems('activity4-q2', 'activity4-q2', ['N₂O', 'H₂', 'N₂', 'H₂O'], [
    [2, -1, 1], [4, -2, 2], [0, 1, 1], [0, 2, 2],
  ]),
  { id: 'activity4-q2-conc-N₂O', questionId: 'activity4-q2', expected: 0.5 },
  { id: 'activity4-q2-conc-H₂', questionId: 'activity4-q2', expected: 1 },
  { id: 'activity4-q2-conc-N₂', questionId: 'activity4-q2', expected: 0.5 },
  { id: 'activity4-q2-conc-H₂O', questionId: 'activity4-q2', expected: 1 },
  { id: 'activity4-q2-kc', questionId: 'activity4-q2', expected: 1 },
  { id: 'activity4-q2-dn', questionId: 'activity4-q2', expected: 0 },
  { id: 'activity4-q2-kp', questionId: 'activity4-q2', expected: 1 },
  { id: 'activity4-q3-kp', questionId: 'activity4-q3', expected: 0.0489 },
  { id: 'activity4-q3-kc', questionId: 'activity4-q3', expected: 0.00199 },
  ...mrsAssessmentItems('activity5-q1', 'activity5-q1', ['N₂O₅', 'NO₂', 'O₂'], [
    [2, -0.8, 1.2], [0, 1.6, 1.6], [0, 0.4, 0.4],
  ]),
  { id: 'activity5-q1-decomp', questionId: 'activity5-q1', expected: 0.8 },
  { id: 'activity5-q1-alpha', questionId: 'activity5-q1', expected: 0.4 },
  ...mrsAssessmentItems('activity5-q2', 'activity5-q2', ['N₂O', 'N₂', 'O₂'], [
    [4, -1, 3], [0, 1, 1], [0, 0.5, 0.5],
  ]),
  { id: 'activity5-q2-decomp', questionId: 'activity5-q2', expected: 1 },
  { id: 'activity5-q2-alpha', questionId: 'activity5-q2', expected: 0.25 },
  ...mrsAssessmentItems('activity5-q3', 'activity5-q3', ['SO₃', 'SO₂', 'O₂'], [
    [0.5, -0.2, 0.3], [0, 0.2, 0.2], [0, 0.1, 0.1],
  ]),
  { id: 'activity5-q3-decomp', questionId: 'activity5-q3', expected: 0.2 },
  { id: 'activity5-q3-alpha', questionId: 'activity5-q3', expected: 0.4 },
  { id: 'generalization-1', questionId: 'generalization', expected: 'concentration' },
  { id: 'generalization-2', questionId: 'generalization', expected: 'partial-pressure' },
  { id: 'generalization-3', questionId: 'generalization', expected: 'product-minus-reactant' },
  { id: 'generalization-4', questionId: 'generalization', expected: 'decomposed-vs-initial' },
  { id: 'generalization-5', questionId: 'generalization', expected: 'larger-part' },
]

function mrsAssessmentItems(id: string, questionId: string, species: string[], rows: number[][]): AssessmentItem[] {
  const stages = ['Mula-mula', 'Reaksi', 'Setimbang']
  return species.flatMap((name, speciesIndex) =>
    stages.map((stage, stageIndex) => ({
      id: `${id}-${stage}-${name}`,
      questionId,
      expected: rows[speciesIndex][stageIndex],
    })),
  )
}

function isCorrectAnswer(value: string | undefined, expected: string | number) {
  if (typeof expected === 'number') {
    const parsed = Number(value?.trim().replace(',', '.'))
    return value !== undefined && value.trim() !== '' && Number.isFinite(parsed) && Math.abs(parsed - expected) <= 0.02
  }
  return value === expected
}

type ChoiceOption = { value: string; label: string }

function GradeMark({ correct }: { correct?: boolean }) {
  if (correct === undefined) return null
  return <span className={`m2-grade-mark${correct ? ' is-correct' : ' is-incorrect'}`} role="status">{correct ? 'Benar ✓' : 'Salah ✗'}</span>
}

function QuestionResult({ questionId, results }: { questionId: string; results: Record<string, boolean> | null }) {
  if (!results) return null
  const items = assessmentItems.filter((item) => item.questionId === questionId)
  const correct = items.length > 0 && items.every((item) => results[item.id])
  return <span className={`m2-question-result${correct ? ' is-correct' : ' is-incorrect'}`}>{correct ? 'Benar ✓' : 'Salah ✗'}</span>
}

type FieldProps = {
  label: string
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

function AnswerField({ label, id, value, onChange, placeholder }: FieldProps) {
  const sharedProps = {
    id,
    value,
    placeholder: placeholder ?? 'Tulis jawabanmu di sini',
    onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value),
  }

  return <label className="m2-field" htmlFor={id}><span>{label}</span><input {...sharedProps} inputMode="decimal" /></label>
}

function MRSInputTable({
  id,
  species,
  values,
  onValueChange,
  results,
  isTeacher,
}: {
  id: string
  species: string[]
  values: Record<string, string>
  onValueChange: (key: string, value: string) => void
  results: Record<string, boolean> | null
  isTeacher: boolean
}) {
  const stages = ['Mula-mula', 'Reaksi', 'Setimbang']

  return (
    <>
    <div className="m2-table-scroll">
      <table className="m2-table m2-input-table">
        <caption>Tabel MRS interaktif — isi mol setiap zat</caption>
        <thead>
          <tr><th scope="col">Tahap</th>{species.map((name) => <th scope="col" key={name}>{name}</th>)}</tr>
        </thead>
        <tbody>
          {stages.map((stage) => (
            <tr key={stage}>
              <th scope="row">{stage}</th>
              {species.map((name) => {
                const key = `${id}-${stage}-${name}`
                return (
                  <td key={name}>
                    <input
                      aria-label={`${stage}, ${name}`}
                      inputMode="decimal"
                      value={values[key] ?? ''}
                      onChange={(event) => onValueChange(key, event.target.value)}
                      placeholder="mol"
                    />
                    <GradeMark correct={results?.[key]} />
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {isTeacher && (
      <aside className="teacher-answer-key">
        <b>Kunci Jawaban Guru</b>
        <div className="m2-teacher-key-grid">
          {stages.flatMap((stage) => species.map((name) => {
            const key = `${id}-${stage}-${name}`
            const expected = assessmentItems.find((item) => item.id === key)?.expected
            return <span key={key}>{stage}, {name}: <strong>{expected === undefined ? '—' : expected}</strong></span>
          }))}
        </div>
        <p><strong>Pembahasan:</strong> Perubahan mol mengikuti koefisien stoikiometri pada reaksi; nilai setimbang diperoleh dari mol awal ditambah perubahan.</p>
      </aside>
    )}
    </>
  )
}

function StaticMRSTable({ species, rows }: { species: string[]; rows: string[][] }) {
  return (
    <div className="m2-table-scroll">
      <table className="m2-table">
        <thead>
          <tr><th scope="col">Tahap</th>{species.map((name) => <th scope="col" key={name}>{name}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) => index === 0
                ? <th scope="row" key={cell}>{cell}</th>
                : <td key={`${row[0]}-${index}`}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LessonCard({
  number,
  title,
  children,
}: {
  number: string
  title: string
  children: ReactNode
}) {
  return (
    <article className="m2-lesson-card" id={`bahan-${number}`}>
      <div className="m2-card-heading"><span>{number}</span><h3>{title}</h3></div>
      <div className="m2-card-content">{children}</div>
    </article>
  )
}

function PracticeActivity({
  number,
  title,
  label,
  children,
  solution,
  isOpen,
  onToggle,
  order,
}: {
  number: string
  title: string
  label?: string
  children: ReactNode
  solution: ReactNode
  isOpen: boolean
  onToggle: () => void
  order?: number
}) {
  return (
    <section className="m2-activity" id={`kegiatan-${number}`} style={order === undefined ? undefined : { order }} aria-labelledby={`kegiatan-title-${number}`}>
      <div className="m2-activity-heading">
        <span>{label ?? `Kegiatan ${number}`}</span>
        <h3 id={`kegiatan-title-${number}`}>{title}</h3>
      </div>
      <div className="m2-activity-body">{children}</div>
      <button className="button button-primary m2-solution-button" type="button" aria-expanded={isOpen} onClick={onToggle}>
        {isOpen ? 'Sembunyikan Pembahasan' : 'Lihat Pembahasan'}
      </button>
      {isOpen && <div className="m2-solution" role="region" aria-label={`Pembahasan Kegiatan ${number}`}>{solution}</div>}
    </section>
  )
}

const module2QuestionCardIds = [
  'rx1', 'rx2', 'rx3', 'activity1-industry',
  'activity2-q1', 'activity2-q2', 'activity2-q3',
  'activity3-q1', 'activity3-q2',
  'activity4-q1', 'activity4-q2', 'activity4-q3',
  'activity5-q1', 'activity5-q2', 'activity5-q3',
  'generalization-1', 'generalization-2', 'generalization-3', 'generalization-4', 'generalization-5',
]

const module2ChoiceOptionIds: Record<string, string[]> = {
  'rx1-type': ['homogeneous', 'heterogeneous'],
  'rx2-type': ['homogeneous', 'heterogeneous'],
  'rx3-type': ['homogeneous', 'heterogeneous'],
  'rx1-kc': ['rx1-kc', 'other', 'other-reverse'],
  'rx2-kc': ['rx2-kc', 'other', 'other-solid'],
  'rx3-kc': ['rx3-kc', 'other', 'other-exponent'],
  'rx1-kp': ['rx1-kp', 'other'],
  'rx2-kp': ['rx2-kp', 'other'],
  'rx3-kp': ['no-gas', 'other'],
  'activity1-industry-stage': ['stage-one', 'stage-two'],
  'activity1-industry-reason': ['products-favored', 'reactants-favored', 'same'],
  'activity3-equation1': ['target-one', 'wrong-one', 'wrong-one-reverse'],
  'activity3-equation2': ['target-two', 'wrong-two', 'wrong-two-reverse'],
  'generalization-1': ['concentration', 'partial-pressure'],
  'generalization-2': ['partial-pressure', 'concentration'],
  'generalization-3': ['product-minus-reactant', 'reactant-minus-product'],
  'generalization-4': ['decomposed-vs-initial', 'initial-vs-decomposed'],
  'generalization-5': ['larger-part', 'smaller-part'],
}

function makeModule2Attempt(saved: RandomizedExerciseAttempt | null): RandomizedExerciseAttempt {
  const generated = createRandomizedExerciseLayout(module2QuestionCardIds, module2ChoiceOptionIds)
  const savedOptions = saved?.optionOrders ?? {}
  const optionOrders = Object.fromEntries(Object.entries(module2ChoiceOptionIds).map(([id, ids]) => [
    id,
    isPermutation(savedOptions[id], ids) ? savedOptions[id] : generated.optionOrders[id],
  ]))
  const answers = Object.fromEntries(Object.entries(saved?.answers ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
  return {
    questionOrder: isPermutation(saved?.questionOrder, module2QuestionCardIds) ? saved.questionOrder : generated.questionOrder,
    optionOrders,
    answers,
    answerChecked: saved?.answerChecked === true,
    answerResults: saved?.answerResults ?? null,
  }
}

function Module2Page({ uid, isTeacher, progress, progressError, onProgressChange }: Module2PageProps) {
  const [activeTab, setActiveTab] = useState<'bahan' | 'latihan'>('bahan')
  const [attempt, setAttempt] = useState(() => makeModule2Attempt(readRandomizedExercise(uid, 'module2')))
  const answers = attempt.answers as Record<string, string>
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({})
  const [readingEndReached, setReadingEndReached] = useState(false)
  const answersChecked = attempt.answerChecked === true
  const answerResults = attempt.answerResults ?? null
  const readingEndRef = useRef<HTMLDivElement>(null)
  const practiceStartRef = useRef<HTMLDivElement>(null)
  const shouldScrollToPracticeRef = useRef(false)
  const [readingCompletionNotice, setReadingCompletionNotice] = useState('')

  useEffect(() => {
    if (!isTeacher) saveRandomizedExercise(uid, 'module2', attempt)
  }, [attempt, isTeacher, uid])

  useEffect(() => {
    if (activeTab !== 'latihan' || !shouldScrollToPracticeRef.current) return
    shouldScrollToPracticeRef.current = false
    practiceStartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [activeTab])

  useEffect(() => {
    if (!readingCompletionNotice) return
    const timeoutId = window.setTimeout(() => setReadingCompletionNotice(''), 6000)
    return () => window.clearTimeout(timeoutId)
  }, [readingCompletionNotice])

  useEffect(() => {
    if (activeTab !== 'bahan' || progress.isBacaanSelesai || isTeacher) return
    const marker = readingEndRef.current
    if (!marker) return

    function checkReadingPosition() {
      if (readingEndRef.current && readingEndRef.current.getBoundingClientRect().bottom <= window.innerHeight + 8) {
        setReadingEndReached(true)
      }
    }

    checkReadingPosition()
    window.addEventListener('scroll', checkReadingPosition, { passive: true })
    window.addEventListener('resize', checkReadingPosition)
    return () => {
      window.removeEventListener('scroll', checkReadingPosition)
      window.removeEventListener('resize', checkReadingPosition)
    }
  }, [activeTab, isTeacher, progress.isBacaanSelesai])

  function setAnswer(id: string, value: string) {
    setAttempt((current) => ({
      ...current,
      answers: { ...current.answers, [id]: value },
      ...(current.answerChecked ? { answerChecked: false, answerResults: null } : {}),
    }))
    if (answersChecked) {
      onProgressChange({
        ...progress,
        skorLatihan: null,
        isLatihanLulus: false,
        isModul2Lulus: false,
      })
    }
  }

  function markReadingComplete() {
    if (progress.isBacaanSelesai) return
    onProgressChange({
      ...progress,
      isBacaanSelesai: true,
      isModul2Lulus: isModule2Passed({ ...progress, isBacaanSelesai: true }),
    })
    shouldScrollToPracticeRef.current = true
    setReadingCompletionNotice('Bahan bacaan Modul 2 selesai! Silakan kerjakan latihan soal berikut. Minimal skor 85% untuk membuka Modul 3.')
    setActiveTab('latihan')
  }

  function checkAnswers() {
    const results = Object.fromEntries(assessmentItems.map((item) => [item.id, isCorrectAnswer(answers[item.id], item.expected)]))
    const correctCount = Object.values(results).filter(Boolean).length
    const score = Math.round((correctCount / assessmentItems.length) * 100)
    setAttempt((current) => ({ ...current, answers, answerResults: results, answerChecked: true }))
    onProgressChange({
      ...progress,
      skorLatihan: score,
      isLatihanLulus: score >= MODULE2_PASS_MARK,
      isModul2Lulus: isModule2Passed({ ...progress, skorLatihan: score }),
    })
  }

  function toggleSolution(id: string) {
    setOpenSolutions((current) => ({ ...current, [id]: !current[id] }))
  }

  const field = (id: string, label: string) => (
    <div className="m2-graded-field">
      <AnswerField id={`answer-${id}`} label={label} value={answers[id] ?? ''} onChange={(value) => setAnswer(id, value)} />
      <GradeMark correct={answerResults?.[id]} />
      <TeacherAnswerKey isTeacher={isTeacher} answer={answerLabel(id)} explanation={answerExplanation(id)} />
    </div>
  )

  const choiceField = (id: string, label: string, options: ChoiceOption[]) => {
    const order = isPermutation(attempt.optionOrders[id], options.map((option) => option.value))
      ? attempt.optionOrders[id]
      : options.map((option) => option.value)
    const orderedOptions = order.map((optionId) => options.find((option) => option.value === optionId)!)
    return (
      <div className="m2-graded-field">
        <label className="m2-field" htmlFor={`answer-${id}`}>
          <span>{label}</span>
          <select id={`answer-${id}`} value={answers[id] ?? ''} onChange={(event) => setAnswer(id, event.target.value)}>
            <option value="">Pilih jawaban</option>
            {orderedOptions.map((option) => <option value={option.value} key={option.value}>{isTeacher && option.value === String(assessmentItems.find((item) => item.id === id)?.expected) ? `✓ Kunci Jawaban · ${option.label}` : option.label}</option>)}
          </select>
        </label>
        <GradeMark correct={answerResults?.[id]} />
        <TeacherAnswerKey isTeacher={isTeacher} answer={answerLabel(id, orderedOptions)} explanation={answerExplanation(id)} />
      </div>
    )
  }
  const mrsTable = (id: string, species: string[]) => (
    <MRSInputTable id={id} species={species} values={answers} onValueChange={setAnswer} results={answerResults} isTeacher={isTeacher} />
  )

  function answerLabel(id: string, options?: ChoiceOption[]) {
  const expected = assessmentItems.find((item) => item.id === id)?.expected
  if (expected === undefined) return '—'
  const choice = options?.find((option) => option.value === String(expected))
  return choice?.label ?? (typeof expected === 'number' ? String(Number(expected.toPrecision(5))) : String(expected))
  }

  function answerExplanation(id: string) {
  const item = assessmentItems.find((assessmentItem) => assessmentItem.id === id)
  return item ? teacherExplanation(item.questionId) : 'Gunakan konsep kesetimbangan dan data yang tersedia pada soal.'
  }

  const reactions = [
    { id: 'rx1', label: '1. H₂(g) + Cl₂(g) ⇌ 2HCl(g)' },
    { id: 'rx2', label: '2. CaCO₃(s) ⇌ CaO(s) + CO₂(g)' },
    { id: 'rx3', label: '3. Fe³⁺(aq) + SCN⁻(aq) ⇌ Fe(SCN)²⁺(aq)' },
  ]
  const questionOrder = attempt.questionOrder

  return (
    <main className="module2-page">
      <div className="page-heading module2-heading">
        <a className="back-link" href="#beranda"><span aria-hidden="true">←</span> Beranda</a>
        <div className="section-kicker">MODUL 2 <span className="kicker-line" /></div>
        <h1>Hukum Kesetimbangan</h1>
        <p>Pelajari hukum aksi massa, tetapan kesetimbangan K<sub>c</sub> dan K<sub>p</sub>, serta makna nilainya melalui bahan bacaan dan latihan interaktif.</p>
      </div>

      <nav className="m2-tabs" aria-label="Bagian Modul 2">
        <button type="button" className={activeTab === 'bahan' ? 'active' : ''} aria-current={activeTab === 'bahan' ? 'page' : undefined} onClick={() => setActiveTab('bahan')}>
          <span>01</span><span>Bahan Bacaan</span>
        </button>
        <button type="button" className={activeTab === 'latihan' ? 'active' : ''} aria-current={activeTab === 'latihan' ? 'page' : undefined} onClick={() => setActiveTab('latihan')}>
          <span>02</span><span>Latihan Soal</span>
        </button>
      </nav>
      {readingCompletionNotice && <p className="m2-reading-completion-toast" role="status">{readingCompletionNotice}</p>}

      {activeTab === 'bahan' ? (
        <div className="m2-reading">
          <section className="m2-intro-card">
            <div>
              <span className="m2-eyebrow">TUJUAN PEMBELAJARAN</span>
              <ol>
                <li>Murid mampu menjelaskan hukum aksi massa (hukum kesetimbangan) berdasarkan data konsentrasi pada keadaan setimbang.</li>
                <li>Murid mampu menuliskan rumus tetapan kesetimbangan dari persamaan reaksi homogen dan heterogen.</li>
                <li>Murid mampu menuliskan rumus tetapan kesetimbangan berdasarkan konsentrasi (K<sub>c</sub>) dan tekanan (K<sub>p</sub>).</li>
                <li>Murid mampu menentukan makna nilai tetapan kesetimbangan untuk memprediksi arah reaksi.</li>
                <li>Murid mampu menentukan makna nilai tetapan kesetimbangan untuk mengetahui apakah reaksi bolak-balik berada dalam keadaan setimbang.</li>
                <li>Murid mampu menentukan komposisi zat-zat dalam keadaan setimbang menggunakan tabel MRS.</li>
              </ol>
            </div>
            <div>
              <span className="m2-eyebrow">PETUNJUK BELAJAR</span>
              <ol>
                <li>Bacalah Bahan Bacaan Ringkas yang tersedia sebelum mengerjakan latihan.</li>
                <li>Dengarkan arahan dan penjelasan guru di depan kelas secara saksama.</li>
                <li>Kerjakan setiap latihan pada Kegiatan 1 sampai 5 secara bersama-sama dipandu oleh guru (Guided Practice).</li>
              </ol>
            </div>
          </section>

          <div className="m2-reading-grid">
            <LessonCard number="01" title="Hukum Kesetimbangan dan Tetapan Kesetimbangan (K)">
              <p>Ketika suatu reaksi bolak-balik sudah mencapai kesetimbangan, jumlah reaktan dan produknya tidak lagi berubah. Perbandingan jumlah zat ini dapat dihitung menggunakan nilai <b>tetapan kesetimbangan (K)</b>.</p>
              <p><b>Sederhananya:</b> produk (sebelah kanan) dibagi reaktan (sebelah kiri), lalu masing-masing dipangkatkan dengan angka koefisien reaksinya.</p>
              <div className="m2-equation">Untuk reaksi: aA + bB ⇌ cC + dD</div>
              <div className="m2-formula">
                <span>K = </span>
                <span className="m2-fraction">
                  <span>[C]<sup>c</sup>[D]<sup>d</sup></span>
                  <span>[A]<sup>a</sup>[B]<sup>b</sup></span>
                </span>
              </div>
              <div className="m2-callout">
                <b>Aturan Wujud Zat dalam Rumus K</b>
                <ul>
                  <li><b>BOLEH masuk rumus:</b> hanya zat berwujud gas (g) dan larutan (aq).</li>
                  <li><b>TIDAK BOLEH masuk rumus:</b> zat berwujud padat (s) dan cairan murni (l), karena jumlah atau kerapatannya selalu tetap.</li>
                </ul>
              </div>
              <div className="m2-example">
                <b>Contoh Penerapan</b>
                <p><b>Reaksi homogen (semua gas):</b> N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g)</p>
                <div className="m2-formula"><span>K = </span><span className="m2-fraction"><span>[NH<sub>3</sub>]<sup>2</sup></span><span>[N<sub>2</sub>][H<sub>2</sub>]<sup>3</sup></span></span></div>
                <p><b>Reaksi heterogen (ada padat):</b> CaCO<sub>3</sub>(s) ⇌ CaO(s) + CO<sub>2</sub>(g)</p>
                <div className="m2-formula"><span>K = [CO<sub>2</sub>]</span></div>
              </div>
              <div className="m2-example">
                <b>Contoh Soal 1</b>
                <p>Tuliskan rumusan K<sub>c</sub> untuk:</p>
                <p>a. 2SO<sub>2</sub>(g) + O<sub>2</sub>(g) ⇌ 2SO<sub>3</sub>(g)</p>
                <p>b. C(s) + H<sub>2</sub>O(g) ⇌ CO(g) + H<sub>2</sub>(g)</p>
                <div className="m2-example-steps">
                  <div><span>Pembahasan a</span><p>Reaksi homogen; seluruh spesi gas disertakan.</p><div className="m2-formula"><span>K<sub>c</sub> = </span><span className="m2-fraction"><span>[SO<sub>3</sub>]<sup>2</sup></span><span>[SO<sub>2</sub>]<sup>2</sup>[O<sub>2</sub>]</span></span></div></div>
                  <div><span>Pembahasan b</span><p>Reaksi heterogen; C(s) tidak disertakan karena fasanya padat murni.</p><div className="m2-formula"><span>K<sub>c</sub> = </span><span className="m2-fraction"><span>[CO][H<sub>2</sub>]</span><span>[H<sub>2</sub>O]</span></span></div></div>
                </div>
              </div>
            </LessonCard>

            <LessonCard number="02" title="Mengenal Kc dan Kp">
              <p>Tetapan kesetimbangan dapat dinyatakan dalam dua bentuk:</p>
              <div className="m2-callout">
                <b>1. K<sub>c</sub> — Tetapan Kesetimbangan Konsentrasi</b>
                <p>Dihitung berdasarkan konsentrasi molar (M) zat berwujud gas (g) dan larutan (aq).</p>
                <div className="m2-formula"><span>K<sub>c</sub> = </span><span className="m2-fraction"><span>[C]<sup>c</sup>[D]<sup>d</sup></span><span>[A]<sup>a</sup>[B]<sup>b</sup></span></span></div>
              </div>
              <div className="m2-callout">
                <b>2. K<sub>p</sub> — Tetapan Kesetimbangan Tekanan Parsial</b>
                <p>Dihitung berdasarkan tekanan parsial gas (P) dan hanya berlaku untuk zat berwujud gas (g).</p>
                <div className="m2-formula"><span>K<sub>p</sub> = </span><span className="m2-fraction"><span>(P<sub>C</sub>)<sup>c</sup>(P<sub>D</sub>)<sup>d</sup></span><span>(P<sub>A</sub>)<sup>a</sup>(P<sub>B</sub>)<sup>b</sup></span></span></div>
              </div>
              <div className="m2-example">
                <b>Contoh Soal 2</b>
                <p>C(s) + H<sub>2</sub>O(g) ⇌ CO(g) + H<sub>2</sub>(g) terjadi dalam bejana tertutup berisi serbuk karbon.</p>
                <div className="m2-example-steps">
                  <div><span>Diketahui</span><p>[H<sub>2</sub>O] = 0,5 M; [CO] = 0,2 M; [H<sub>2</sub>] = 0,5 M.</p></div>
                  <div><span>Ditanyakan</span><p>Nilai tetapan kesetimbangan konsentrasi (K<sub>c</sub>).</p></div>
                  <div><span>Langkah 1</span><p>C(s) berwujud padat murni sehingga tidak dimasukkan.</p><div className="m2-formula"><span>K<sub>c</sub> = </span><span className="m2-fraction"><span>[CO][H<sub>2</sub>]</span><span>[H<sub>2</sub>O]</span></span></div></div>
                  <div><span>Langkah 2</span><div className="m2-formula"><span>K<sub>c</sub> = </span><span className="m2-fraction"><span>0,2 × 0,5</span><span>0,5</span></span></div></div>
                  <div><span>Langkah 3</span><p>K<sub>c</sub> = 0,2. Jadi, nilai tetapan kesetimbangan konsentrasi reaksi tersebut adalah <b>0,2</b>.</p></div>
                </div>
              </div>
            </LessonCard>

            <EquilibriumCalculator />

            <LessonCard number="03" title="Aturan Mengubah Reaksi dan Nilai K">
              <p>Jika persamaan reaksi dimodifikasi, nilai K-nya juga berubah mengikuti aturan berikut:</p>
              <div className="m2-callout">
                <ul>
                  <li>Reaksi dibalik → K′ = 1/K.</li>
                  <li>Koefisien dikali n → K′ = K<sup>n</sup>.</li>
                  <li>Koefisien dibagi n → K′ = <sup>n</sup>√K.</li>
                  <li>Dua reaksi dijumlahkan → K<sub>total</sub> = K<sub>1</sub> × K<sub>2</sub>.</li>
                </ul>
              </div>
              <div className="m2-example">
                <b>Contoh Soal 3</b>
                <p>Diketahui pada suhu 1.000 K:</p>
                <p>(1) 2SO<sub>3</sub>(g) ⇌ 2SO<sub>2</sub>(g) + O<sub>2</sub>(g), K<sub>1</sub> = 0,04</p>
                <p>(2) 2NO(g) + O<sub>2</sub>(g) ⇌ 2NO<sub>2</sub>(g), K<sub>2</sub> = 100</p>
                <p>Tentukan K untuk: SO<sub>2</sub>(g) + NO<sub>2</sub>(g) ⇌ SO<sub>3</sub>(g) + NO(g).</p>
                <div className="m2-example-steps">
                  <div><span>Menyesuaikan Reaksi (1)</span><p>SO<sub>2</sub> harus berada di kiri dan SO<sub>3</sub> di kanan. Reaksi dibalik dan dibagi 2.</p><p>SO<sub>2</sub>(g) + ½O<sub>2</sub>(g) ⇌ SO<sub>3</sub>(g)</p><div className="m2-formula"><span>K′<sub>1</sub> = </span><span className="m2-fraction"><span>1</span><span>√0,04</span></span><span> = </span><span className="m2-fraction"><span>1</span><span>0,2</span></span><span> = 5</span></div></div>
                  <div><span>Menyesuaikan Reaksi (2)</span><p>NO<sub>2</sub> harus berada di kiri dan NO di kanan. Reaksi dibalik dan dibagi 2.</p><p>NO<sub>2</sub>(g) ⇌ NO(g) + ½O<sub>2</sub>(g)</p><div className="m2-formula"><span>K′<sub>2</sub> = </span><span className="m2-fraction"><span>1</span><span>√100</span></span><span> = </span><span className="m2-fraction"><span>1</span><span>10</span></span><span> = 0,1</span></div></div>
                  <div><span>Menjumlahkan Kedua Reaksi</span><p>½O<sub>2</sub> di ruas kiri dan kanan saling meniadakan.</p><p>Hasil: SO<sub>2</sub>(g) + NO<sub>2</sub>(g) ⇌ SO<sub>3</sub>(g) + NO(g)</p><div className="m2-formula"><span>K = K′<sub>1</sub> × K′<sub>2</sub> = 5 × 0,1 = <b>0,5</b></span></div></div>
                </div>
              </div>
            </LessonCard>

            <LessonCard number="04" title="Menghitung Kc dan Kp dengan Tabel MRS">
              <p>MRS berarti <b>Mula-mula, Reaksi, dan Setimbang</b>. Koefisien reaksi menentukan perubahan mol pada baris Reaksi.</p>
              <div className="m2-example">
                <b>A. Contoh Soal 4A — Menghitung Nilai K<sub>c</sub></b>
                <p>Sebanyak 2 mol gas H<sub>2</sub> dan 2 mol gas I<sub>2</sub> dimasukkan ke wadah tertutup berukuran 2 liter. Kedua gas bereaksi membentuk HI: H<sub>2</sub>(g) + I<sub>2</sub>(g) ⇌ 2HI(g). Jika pada keadaan setimbang terbentuk 1 mol gas HI, tentukan K<sub>c</sub>!</p>
                <div className="m2-example-steps">
                  <div><span>Diketahui</span><p>Mol awal H<sub>2</sub> = 2 mol; I<sub>2</sub> = 2 mol; HI = 0 mol; mol HI setimbang = 1 mol; volume = 2 liter.</p></div>
                  <div><span>Langkah 1 — Tabel MRS</span>
                    <StaticMRSTable species={['H₂', 'I₂', 'HI']} rows={[
                      ['Mula-mula', '2 mol', '2 mol', '0 mol'], ['Reaksi', '−0,5 mol', '−0,5 mol', '+1 mol'], ['Setimbang', '1,5 mol', '1,5 mol', '1 mol'],
                    ]} />
                  </div>
                  <div><span>Langkah 2 — Konsentrasi Setimbang</span><p>[H<sub>2</sub>] = 1,5/2 = 0,75 M; [I<sub>2</sub>] = 1,5/2 = 0,75 M; [HI] = 1/2 = 0,5 M.</p></div>
                  <div><span>Langkah 3 — Menghitung K<sub>c</sub></span>
                    <div className="m2-formula"><span>K<sub>c</sub> = </span><span className="m2-fraction"><span>[HI]<sup>2</sup></span><span>[H<sub>2</sub>][I<sub>2</sub>]</span></span><span> = </span><span className="m2-fraction"><span>(0,5)<sup>2</sup></span><span>(0,75)(0,75)</span></span><span> = </span><span className="m2-fraction"><span>0,25</span><span>0,5625</span></span><span> = 0,444</span></div>
                  </div>
                </div>
              </div>
              <div className="m2-example">
                <b>B. Contoh Soal 4B — Menghitung Nilai K<sub>p</sub></b>
                <p>Sebanyak 2 mol gas PCl<sub>5</sub> dimasukkan ke wadah tertutup bertekanan total 4 atm: PCl<sub>5</sub>(g) ⇌ PCl<sub>3</sub>(g) + Cl<sub>2</sub>(g). Pada setimbang terdapat 0,5 mol Cl<sub>2</sub>, tentukan K<sub>p</sub>!</p>
                <div className="m2-example-steps">
                  <div><span>Diketahui</span><p>Mol awal PCl<sub>5</sub> = 2 mol; PCl<sub>3</sub> = 0 mol; Cl<sub>2</sub> = 0 mol; mol Cl<sub>2</sub> setimbang = 0,5 mol; P<sub>total</sub> = 4 atm.</p></div>
                  <div><span>Langkah 1 — Tabel MRS</span>
                    <StaticMRSTable species={['PCl₅', 'PCl₃', 'Cl₂']} rows={[
                      ['Mula-mula', '2 mol', '0 mol', '0 mol'], ['Reaksi', '−0,5 mol', '+0,5 mol', '+0,5 mol'], ['Setimbang', '1,5 mol', '0,5 mol', '0,5 mol'],
                    ]} />
                  </div>
                  <div><span>Langkah 2 — Tekanan Parsial</span><p>n<sub>total</sub> = 1,5 + 0,5 + 0,5 = 2,5 mol.</p><p>P<sub>i</sub> = (n<sub>i</sub>/n<sub>total</sub>) × P<sub>total</sub>.</p><p>P<sub>PCl₅</sub> = 2,4 atm; P<sub>PCl₃</sub> = 0,8 atm; P<sub>Cl₂</sub> = 0,8 atm.</p></div>
                  <div><span>Langkah 3 — Menghitung K<sub>p</sub></span><div className="m2-formula"><span>K<sub>p</sub> = </span><span className="m2-fraction"><span>P<sub>PCl₃</sub> × P<sub>Cl₂</sub></span><span>P<sub>PCl₅</sub></span></span><span> = </span><span className="m2-fraction"><span>(0,8)(0,8)</span><span>2,4</span></span><span> = 0,267</span></div></div>
                </div>
              </div>
            </LessonCard>

            <LessonCard number="05" title="Hubungan antara Kc dan Kp">
              <p>K<sub>p</sub> dan K<sub>c</sub> tidak selalu sama, tetapi saling berhubungan melalui persamaan gas ideal PV = nRT:</p>
              <p>P<sub>A</sub>V = n<sub>A</sub>RT ⇒ P<sub>A</sub> = [A]RT, dan berlaku pula untuk zat gas lainnya.</p>
              <p>Setelah disubstitusikan ke rumus K<sub>p</sub> untuk reaksi aA(g) + bB(g) ⇌ cC(g) + dD(g), diperoleh:</p>
              <div className="m2-formula"><span>K<sub>p</sub> = K<sub>c</sub>(RT)<sup>Δn<sub>g</sub></sup></span></div>
              <div className="m2-callout">
                <b>Keterangan</b>
                <ul>
                  <li>Δn<sub>g</sub> = (c + d) − (a + b), yaitu koefisien gas kanan dikurangi koefisien gas kiri.</li>
                  <li>R = 0,082 L·atm·mol<sup>−1</sup>·K<sup>−1</sup>.</li>
                  <li>T = suhu mutlak dalam Kelvin (°C + 273).</li>
                </ul>
              </div>
              <div className="m2-example">
                <b>Contoh Soal 5A</b>
                <p>N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g) pada suhu 25°C memiliki K<sub>p</sub> = 6,02 × 10<sup>5</sup>. Tentukan K<sub>c</sub>!</p>
                <div className="m2-example-steps">
                  <div><span>Diketahui</span><p>K<sub>p</sub> = 6,02 × 10<sup>5</sup>; Δn<sub>g</sub> = 2 − (1 + 3) = −2; T = 25 + 273 = 298 K.</p></div>
                  <div><span>Ditanyakan</span><p>Harga K<sub>c</sub>.</p></div>
                  <div><span>Jawab</span><div className="m2-formula"><span>K<sub>c</sub> = </span><span className="m2-fraction"><span>K<sub>p</sub></span><span>(RT)<sup>Δn<sub>g</sub></sup></span></span><span> = </span><span className="m2-fraction"><span>6,02 × 10<sup>5</sup></span><span>(0,082 × 298)<sup>−2</sup></span></span><span> = 3,6 × 10<sup>8</sup></span></div><p>Jadi, harga K<sub>c</sub> adalah <b>3,6 × 10<sup>8</sup></b>.</p></div>
                </div>
              </div>
              <div className="m2-example">
                <b>Contoh Soal 5B</b>
                <p>Dalam ruangan bertekanan 2 atm terdapat 0,1 mol gas A, 0,15 mol gas B, dan 0,25 mol gas C. Reaksi kesetimbangan gas: A(g) + B(g) ⇌ C(g). Tentukan K<sub>p</sub>!</p>
                <div className="m2-example-steps">
                  <div><span>Diketahui</span><p>n<sub>total</sub> = 0,1 + 0,15 + 0,25 = 0,5 mol; P<sub>total</sub> = 2 atm.</p></div>
                  <div><span>Ditanyakan</span><p>Tetapan kesetimbangan tekanan (K<sub>p</sub>).</p></div>
                  <div><span>Jawab</span><p>P<sub>A</sub> = (0,1/0,5) × 2 = 0,4 atm; P<sub>B</sub> = (0,15/0,5) × 2 = 0,6 atm; P<sub>C</sub> = (0,25/0,5) × 2 = 1 atm.</p><div className="m2-formula"><span>K<sub>p</sub> = </span><span className="m2-fraction"><span>P<sub>C</sub></span><span>P<sub>A</sub>P<sub>B</sub></span></span><span> = </span><span className="m2-fraction"><span>1</span><span>(0,4)(0,6)</span></span><span> = </span><span className="m2-fraction"><span>1</span><span>0,24</span></span><span> = 4,17</span></div></div>
                </div>
              </div>
            </LessonCard>

            <LessonCard number="06" title="Derajat Disosiasi (α)">
              <p><b>Disosiasi</b> adalah peristiwa penguraian suatu zat menjadi zat lain yang lebih sederhana dalam reaksi kesetimbangan. Contoh: 2HI(g) ⇌ H<sub>2</sub>(g) + I<sub>2</sub>(g), 2NH<sub>3</sub>(g) ⇌ N<sub>2</sub>(g) + 3H<sub>2</sub>(g), dan 2NO(g) ⇌ N<sub>2</sub>(g) + O<sub>2</sub>(g).</p>
              <p>Derajat disosiasi (α) adalah perbandingan jumlah mol zat yang terurai dengan jumlah mol zat mula-mula:</p>
              <div className="m2-formula"><span>α = </span><span className="m2-fraction"><span>Jumlah mol zat yang terurai</span><span>Jumlah mol zat mula-mula</span></span></div>
              <div className="m2-callout">
                <b>Makna Nilai α</b>
                <ul>
                  <li><b>α = 0:</b> reaksi tidak berlangsung.</li>
                  <li><b>α = 1:</b> reaksi berlangsung sempurna.</li>
                  <li><b>0 &lt; α &lt; 1:</b> disosiasi sebagian pada reaksi kesetimbangan.</li>
                </ul>
              </div>
              <div className="m2-example">
                <b>Contoh Soal 6A</b>
                <p>Dalam wadah 1 liter dimasukkan 2 mol HI yang terurai menurut 2HI(g) ⇌ H<sub>2</sub>(g) + I<sub>2</sub>(g). Jumlah mol HI yang terurai adalah 0,5 mol (tersisa 1,5 mol saat setimbang). Berapakah α?</p>
                <div className="m2-example-steps">
                  <div><span>Penyelesaian</span><div className="m2-formula"><span>α = </span><span className="m2-fraction"><span>mol HI terurai</span><span>mol HI mula-mula</span></span><span> = </span><span className="m2-fraction"><span>0,5</span><span>2</span></span><span> = 0,25</span></div></div>
                </div>
              </div>
              <div className="m2-example">
                <b>Contoh Soal 6B</b>
                <p>Pada kesetimbangan PCl<sub>5</sub>(g) ⇌ PCl<sub>3</sub>(g) + Cl<sub>2</sub>(g), sebanyak 8 mol PCl<sub>5</sub> dalam ruang 2 liter berdisosiasi 75% (α = 0,75). Tentukan K<sub>c</sub>!</p>
                <div className="m2-example-steps">
                  <div><span>Menghitung mol terurai</span><div className="m2-formula"><span>0,75 = </span><span className="m2-fraction"><span>mol PCl<sub>5</sub> terurai</span><span>8</span></span></div><p>Mol PCl<sub>5</sub> terurai = 0,75 × 8 = 6 mol.</p></div>
                  <div><span>Tabel MRS</span><StaticMRSTable species={['PCl₅', 'PCl₃', 'Cl₂']} rows={[
                    ['Mula-mula', '8 mol', '0 mol', '0 mol'], ['Terurai/Reaksi', '−6 mol', '+6 mol', '+6 mol'], ['Setimbang', '2 mol', '6 mol', '6 mol'],
                  ]} /></div>
                  <div><span>Konsentrasi Setimbang</span><p>Volume = 2 L, sehingga [PCl<sub>5</sub>] = 2/2 = 1 M; [PCl<sub>3</sub>] = 6/2 = 3 M; [Cl<sub>2</sub>] = 6/2 = 3 M.</p></div>
                  <div><span>Menghitung K<sub>c</sub></span><div className="m2-formula"><span>K<sub>c</sub> = </span><span className="m2-fraction"><span>[PCl<sub>3</sub>][Cl<sub>2</sub>]</span><span>[PCl<sub>5</sub>]</span></span><span> = </span><span className="m2-fraction"><span>3 × 3</span><span>1</span></span><span> = 9</span></div></div>
                </div>
              </div>
            </LessonCard>
          </div>
          <div className="m2-reading-end-marker" ref={readingEndRef} aria-hidden="true" />
          <section className="m2-reading-confirm" aria-labelledby="reading-confirm-title">
            <div>
              <span className="m2-eyebrow">KONFIRMASI BAHAN BACAAN</span>
              <h2 id="reading-confirm-title">{progress.isBacaanSelesai ? 'Selesai Dibaca ✓' : 'Sudah selesai membaca?'}</h2>
              <p>{progress.isBacaanSelesai ? 'Status membaca materi Modul 2 tersimpan.' : 'Gulir sampai akhir bahan bacaan, lalu konfirmasikan bahwa kamu sudah memahami materi.'}</p>
            </div>
            <button className="button button-primary" type="button" onClick={markReadingComplete} disabled={(!readingEndReached && !isTeacher) || progress.isBacaanSelesai}>
              Saya Sudah Membaca &amp; Memahami Materi
            </button>
          </section>
        </div>
      ) : (
        <div className="m2-practice" id="module2-practice" ref={practiceStartRef}>
          <section className="m2-stimulus">
            <span className="m2-eyebrow">STIMULUS & PERTANYAAN PEMANTIK</span>
            <p>Perhatikan reaksi N₂(g) + 3H₂(g) ⇌ 2NH₃(g) dan CaCO₃(s) ⇌ CaO(s) + CO₂(g).</p>
            <p><b>Bagaimana menentukan rumus tetapan kesetimbangan jika zat-zat dalam reaksi memiliki wujud berbeda?</b></p>
          </section>

          <PracticeActivity number="1" title="Rumus Kc, Kp & Makna Nilai K" isOpen={Boolean(openSolutions.activity1)} onToggle={() => toggleSolution('activity1')} solution={
            <>
              <h4>Kunci dan pembahasan</h4>
              <ol>
                <li>H₂ + Cl₂ ⇌ 2HCl: homogen. K<sub>c</sub> = [HCl]²/([H₂][Cl₂]); K<sub>p</sub> = P(HCl)²/(P(H₂)P(Cl₂)).</li>
                <li>CaCO₃(s) ⇌ CaO(s) + CO₂(g): heterogen. K<sub>c</sub> = [CO₂]; K<sub>p</sub> = P(CO₂).</li>
                <li>Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺: homogen (fase aq). K<sub>c</sub> = [FeSCN²⁺]/([Fe³⁺][SCN⁻]); K<sub>p</sub> tidak berlaku karena tidak ada gas.</li>
              </ol>
              <p>Pilih Tahap I (K = 10¹²): nilai K sangat besar menandakan produk NO₂ lebih dominan. Tahap II (K = 10⁻¹⁸) sangat berpihak pada reaktan, sehingga hasil NO₂ sangat sedikit.</p>
            </>
          }>
            {reactions.map((reaction) => (
              <div className="m2-reaction-fields" key={reaction.id} style={{ order: questionOrder.indexOf(reaction.id) }}>
                <h4>{reaction.label} <QuestionResult questionId={reaction.id} results={answerResults} /></h4>
                {choiceField(`${reaction.id}-type`, 'Jenis kesetimbangan', [
                  { value: 'homogeneous', label: 'Homogen' },
                  { value: 'heterogeneous', label: 'Heterogen' },
                ])}
                {choiceField(`${reaction.id}-kc`, 'Rumus Kc', reaction.id === 'rx1' ? [
                  { value: 'rx1-kc', label: '[HCl]² / ([H₂][Cl₂])' },
                  { value: 'other', label: '[HCl] / ([H₂][Cl₂])' },
                  { value: 'other-reverse', label: '[H₂][Cl₂] / [HCl]²' },
                ] : reaction.id === 'rx2' ? [
                  { value: 'rx2-kc', label: '[CO₂]' },
                  { value: 'other', label: '[CaO][CO₂] / [CaCO₃]' },
                  { value: 'other-solid', label: '[CaO][CO₂]' },
                ] : [
                  { value: 'rx3-kc', label: '[Fe(SCN)²⁺] / ([Fe³⁺][SCN⁻])' },
                  { value: 'other', label: '[Fe³⁺][SCN⁻] / [Fe(SCN)²⁺]' },
                  { value: 'other-exponent', label: '[Fe(SCN)²⁺]² / ([Fe³⁺][SCN⁻])' },
                ])}
                {choiceField(`${reaction.id}-kp`, 'Rumus Kp', reaction.id === 'rx1' ? [
                  { value: 'rx1-kp', label: 'P(HCl)² / (P(H₂)P(Cl₂))' },
                  { value: 'other', label: 'P(HCl) / (P(H₂)P(Cl₂))' },
                ] : reaction.id === 'rx2' ? [
                  { value: 'rx2-kp', label: 'P(CO₂)' },
                  { value: 'other', label: 'P(CaO)P(CO₂)' },
                ] : [
                  { value: 'no-gas', label: 'Tidak berlaku (tidak ada zat gas)' },
                  { value: 'other', label: 'P(Fe(SCN)²⁺) / (P(Fe³⁺)P(SCN⁻))' },
                ])}
              </div>
            ))}
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity1-industry') }}>
              <h4>Studi kasus industri asam nitrat <QuestionResult questionId="activity1-industry" results={answerResults} /></h4>
              <p>Pilih tahap yang lebih efisien untuk menghasilkan NO₂, lalu tentukan makna nilai K-nya.</p>
              {choiceField('activity1-industry-stage', 'Tahap yang dipilih', [
                { value: 'stage-one', label: 'Tahap I (K = 10¹²)' },
                { value: 'stage-two', label: 'Tahap II (K = 10⁻¹⁸)' },
              ])}
              {choiceField('activity1-industry-reason', 'Alasan', [
                { value: 'products-favored', label: 'K sangat besar: produk NO₂ lebih dominan' },
                { value: 'reactants-favored', label: 'K sangat kecil: reaktan lebih dominan' },
                { value: 'same', label: 'K tidak memengaruhi komposisi kesetimbangan' },
              ])}
            </div>
          </PracticeActivity>

          <PracticeActivity number="2" title="Menghitung Kc dan Kp" isOpen={Boolean(openSolutions.activity2)} onToggle={() => toggleSolution('activity2')} solution={
            <>
              <h4>Kunci dan langkah penyelesaian</h4>
              <ol>
                <li><b>2NO₂ ⇌ 2NO + O₂:</b> MRS (mol) NO₂: 2, −1, 1; NO: 0, +1, 1; O₂: 0, +0,5, 0,5. Dalam 2 L, konsentrasi masing-masing 0,5; 0,5; 0,25 M. K<sub>c</sub> = (0,5² × 0,25)/(0,5²) = <b>0,25</b>.</li>
                <li><b>H₂ + Br₂ ⇌ 2HBr:</b> HBr terbentuk 1 mol berarti ξ = 0,5; mol setimbang H₂ = Br₂ = 1,5 dan HBr = 1; total 4 mol (Δn = 0). Tekanan parsial H₂ = Br₂ = 1,5/4 × 4 = 1,5 atm; HBr = 1/4 × 4 = 1 atm. K<sub>p</sub> = 1²/(1,5×1,5) = <b>4/9 ≈ 0,444</b>.</li>
                <li><b>PCl₅ ⇌ PCl₃ + Cl₂:</b> K<sub>p</sub> = (0,2 × 0,5)/0,5 = <b>0,2</b>.</li>
              </ol>
            </>
          }>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity2-q1') }}><h4>1. 2NO₂(g) ⇌ 2NO(g) + O₂(g) <QuestionResult questionId="activity2-q1" results={answerResults} /></h4><p>2 mol NO₂ dalam 2 L; pada setimbang terbentuk 0,5 mol O₂. Tentukan K<sub>c</sub>.</p>{field('activity2-q1', 'Jawaban akhir Kc')}</div>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity2-q2') }}><h4>2. H₂(g) + Br₂(g) ⇌ 2HBr(g) <QuestionResult questionId="activity2-q2" results={answerResults} /></h4><p>2 mol H₂ dan 2 mol Br₂; setimbang terbentuk 1 mol HBr dan tekanan total 4 atm. Tentukan K<sub>p</sub>.</p>{field('activity2-q2', 'Jawaban akhir Kp')}</div>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity2-q3') }}><h4>3. PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) <QuestionResult questionId="activity2-q3" results={answerResults} /></h4><p>P<sub>PCl₅</sub> = 0,5 atm; P<sub>PCl₃</sub> = 0,2 atm; P<sub>Cl₂</sub> = 0,5 atm. Tentukan K<sub>p</sub>.</p>{field('activity2-q3', 'Jawaban akhir Kp')}</div>
          </PracticeActivity>

          <PracticeActivity number="3" title="Variasi Nilai K" isOpen={Boolean(openSolutions.activity3)} onToggle={() => toggleSolution('activity3')} solution={
            <>
              <h4>Kunci dan langkah penyelesaian</h4>
              <ol>
                <li>Untuk NO₂ ⇌ ½N₂ + O₂: balik reaksi kedua lalu bagi 2, K′₂ = 1/√(10⁴) = 0,01. Balik reaksi pertama lalu bagi 2, K′₁ = 1/√(4×10⁻²) = 5. K = K′₁K′₂ = <b>0,05</b>.</li>
                <li>Balik dan bagi 2 reaksi N₂ + 3H₂ ⇌ 2NH₃: K′₁ = 1/√16 = 0,25. Bagi 2 reaksi H₂ + Cl₂ ⇌ 2HCl: K′₂ = √4 = 2. Setelah H₂ saling menghapus, K = 0,25×2 = <b>0,5</b>.</li>
              </ol>
            </>
          }>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity3-q1') }}><h4>1. Cari K untuk NO₂(g) ⇌ ½N₂(g) + O₂(g) <QuestionResult questionId="activity3-q1" results={answerResults} /></h4><p>N₂ + O₂ ⇌ 2NO (K₁ = 4×10⁻²); 2NO + O₂ ⇌ 2NO₂ (K₂ = 1×10⁴).</p>{choiceField('activity3-equation1', 'Persamaan reaksi hasil modifikasi', [
              { value: 'target-one', label: 'NO₂ ⇌ ½N₂ + O₂' },
              { value: 'wrong-one', label: 'NO₂ ⇌ ½N₂ + ½O₂' },
              { value: 'wrong-one-reverse', label: '½N₂ + O₂ ⇌ NO₂' },
            ])}{field('activity3-k1', 'Nilai K akhir')}</div>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity3-q2') }}><h4>2. Cari K untuk NH₃(g) + ½Cl₂(g) ⇌ ½N₂(g) + 3/2H₂(g) + HCl(g) <QuestionResult questionId="activity3-q2" results={answerResults} /></h4><p>H₂ + Cl₂ ⇌ 2HCl (K₂ = 4); N₂ + 3H₂ ⇌ 2NH₃ (K₁ = 16).</p>{choiceField('activity3-equation2', 'Persamaan reaksi hasil modifikasi', [
              { value: 'target-two', label: 'NH₃ + ½Cl₂ ⇌ ½N₂ + 3/2H₂ + HCl (sesuai target soal)' },
              { value: 'wrong-two', label: 'NH₃ + ½Cl₂ ⇌ ½N₂ + H₂ + HCl' },
              { value: 'wrong-two-reverse', label: '½N₂ + H₂ + HCl ⇌ NH₃ + ½Cl₂' },
            ])}{field('activity3-k2', 'Nilai K akhir')}</div>
          </PracticeActivity>

          <PracticeActivity number="4" title="Menghubungkan Kc dan Kp" isOpen={Boolean(openSolutions.activity4)} onToggle={() => toggleSolution('activity4')} solution={
            <>
              <h4>Kunci jawaban dan perhitungan MRS</h4>
              <p><b>1. CO + H₂O ⇌ CO₂ + H₂:</b> ξ = 1 mol karena CO₂ terbentuk 1 mol.</p>
              <StaticMRSTable species={['CO', 'H₂O', 'CO₂', 'H₂']} rows={[
                ['Mula-mula', '2', '2', '0', '0'], ['Reaksi', '−1', '−1', '+1', '+1'], ['Setimbang', '1', '1', '1', '1'],
              ]} />
              <p>Dalam 2 L, semua konsentrasi setimbang = 0,5 M. K<sub>c</sub> = (0,5×0,5)/(0,5×0,5) = 1; Δn = 2−2 = 0; K<sub>p</sub> = 1×(RT)⁰ = <b>1</b>.</p>
              <p><b>2. N₂O + 2H₂ ⇌ N₂ + 2H₂O:</b> ξ = 1 mol karena N₂ terbentuk 1 mol.</p>
              <StaticMRSTable species={['N₂O', 'H₂', 'N₂', 'H₂O']} rows={[
                ['Mula-mula', '2', '4', '0', '0'], ['Reaksi', '−1', '−2', '+1', '+2'], ['Setimbang', '1', '2', '1', '2'],
              ]} />
              <p>Konsentrasi (2 L): [N₂O] = 0,5 M; [H₂] = 1 M; [N₂] = 0,5 M; [H₂O] = 1 M. K<sub>c</sub> = (0,5×1²)/(0,5×1²) = 1; Δn = 3−3 = 0; K<sub>p</sub> = <b>1</b>.</p>
              <p><b>3. N₂O₄ ⇌ 2NO₂:</b> anggap 19,8% menyatakan persen mol/volume NO₂ pada campuran setimbang. P(NO₂) = 0,198 atm dan P(N₂O₄) = 0,802 atm. K<sub>p</sub> = 0,198²/0,802 = <b>0,0489</b>. T = 27+273 = 300 K; Δn = 1, sehingga K<sub>c</sub> = K<sub>p</sub>/(RT) = 0,0489/(0,082×300) = <b>1,99×10⁻³</b>.</p>
            </>
          }>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity4-q1') }}>
              <h4>1. CO(g) + H₂O(g) ⇌ CO₂(g) + H₂(g) <QuestionResult questionId="activity4-q1" results={answerResults} /></h4>
              <p>V = 2 L; mula-mula 2 mol CO dan 2 mol H₂O; terbentuk 1 mol CO₂; T = 300 K; R = 0,082.</p>
              {mrsTable('activity4-q1', ['CO', 'H₂O', 'CO₂', 'H₂'])}
              <div className="m2-fields-grid">{['CO', 'H₂O', 'CO₂', 'H₂'].map((species) => field(`activity4-q1-conc-${species}`, `[${species}] setimbang`))}{field('activity4-q1-kc', 'Nilai Kc')}{field('activity4-q1-dn', 'Nilai Δn')}{field('activity4-q1-kp', 'Nilai Kp')}</div>
            </div>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity4-q2') }}>
              <h4>2. N₂O(g) + 2H₂(g) ⇌ N₂(g) + 2H₂O(g) <QuestionResult questionId="activity4-q2" results={answerResults} /></h4>
              <p>V = 2 L; mula-mula 2 mol N₂O dan 4 mol H₂; terbentuk 1 mol N₂; T = 400 K; R = 0,082.</p>
              {mrsTable('activity4-q2', ['N₂O', 'H₂', 'N₂', 'H₂O'])}
              <div className="m2-fields-grid">{['N₂O', 'H₂', 'N₂', 'H₂O'].map((species) => field(`activity4-q2-conc-${species}`, `[${species}] setimbang`))}{field('activity4-q2-kc', 'Nilai Kc')}{field('activity4-q2-dn', 'Nilai Δn')}{field('activity4-q2-kp', 'Nilai Kp')}</div>
            </div>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity4-q3') }}><h4>3. Disosiasi N₂O₄(g) ⇌ 2NO₂(g) <QuestionResult questionId="activity4-q3" results={answerResults} /></h4><p>Pada 27°C dan tekanan total 1 atm, terdapat 19,8% NO₂ di keadaan setimbang. Hitung K<sub>p</sub> dan K<sub>c</sub>.</p><div className="m2-fields-grid">{field('activity4-q3-kp', 'Nilai Kp')}{field('activity4-q3-kc', 'Nilai Kc')}</div></div>
          </PracticeActivity>

          <PracticeActivity number="5" title="Derajat Disosiasi" isOpen={Boolean(openSolutions.activity5)} onToggle={() => toggleSolution('activity5')} solution={
            <>
              <h4>Kunci jawaban dan langkah MRS</h4>
              <p><b>1. 2N₂O₅ ⇌ 4NO₂ + O₂:</b> O₂ terbentuk 0,4 mol, jadi ξ = 0,4. MRS: N₂O₅ (2, −0,8, 1,2), NO₂ (0, +1,6, 1,6), O₂ (0, +0,4, 0,4). Mol N₂O₅ terurai = 0,8; α = 0,8/2 = <b>0,4</b>.</p>
              <p><b>2. 2N₂O ⇌ 2N₂ + O₂:</b> ξ = 0,5. MRS: N₂O (4, −1, 3), N₂ (0, +1, 1), O₂ (0, +0,5, 0,5). Mol N₂O terurai = 1; α = 1/4 = <b>0,25</b>.</p>
              <p><b>3. 2SO₃ ⇌ 2SO₂ + O₂:</b> O₂ terbentuk 0,1 mol, berarti SO₃ terurai 2×0,1 = 0,2 mol. α = 0,2/0,5 = <b>0,4</b>.</p>
            </>
          }>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity5-q1') }}><h4>1. 2N₂O₅(g) ⇌ 4NO₂(g) + O₂(g) <QuestionResult questionId="activity5-q1" results={answerResults} /></h4><p>Mula-mula 2 mol N₂O₅; pada setimbang terbentuk 0,4 mol O₂.</p>{mrsTable('activity5-q1', ['N₂O₅', 'NO₂', 'O₂'])}<div className="m2-fields-grid">{field('activity5-q1-decomp', 'Mol N₂O₅ terurai')}{field('activity5-q1-alpha', 'Derajat disosiasi α')}</div></div>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity5-q2') }}><h4>2. 2N₂O(g) ⇌ 2N₂(g) + O₂(g) <QuestionResult questionId="activity5-q2" results={answerResults} /></h4><p>Mula-mula 4 mol N₂O; pada setimbang terbentuk 0,5 mol O₂.</p>{mrsTable('activity5-q2', ['N₂O', 'N₂', 'O₂'])}<div className="m2-fields-grid">{field('activity5-q2-decomp', 'Mol N₂O terurai')}{field('activity5-q2-alpha', 'Derajat disosiasi α')}</div></div>
            <div className="m2-question-card" style={{ order: questionOrder.indexOf('activity5-q3') }}><h4>3. 2SO₃(g) ⇌ 2SO₂(g) + O₂(g) <QuestionResult questionId="activity5-q3" results={answerResults} /></h4><p>0,5 mol SO₃ dipanaskan dalam volume 2 L; pada setimbang terdapat 0,1 mol O₂.</p>{mrsTable('activity5-q3', ['SO₃', 'SO₂', 'O₂'])}<div className="m2-fields-grid">{field('activity5-q3-decomp', 'Mol SO₃ terurai')}{field('activity5-q3-alpha', 'Derajat disosiasi α')}</div></div>
          </PracticeActivity>

          <PracticeActivity number="generalization" label="GENERALIZATION" title="Kesimpulan" isOpen={Boolean(openSolutions.generalization)} onToggle={() => toggleSolution('generalization')} solution={
            <>
              <h4>Contoh kesimpulan</h4>
              <ol>
                <li>K<sub>c</sub> merupakan tetapan kesetimbangan berdasarkan konsentrasi molar zat.</li>
                <li>K<sub>p</sub> merupakan tetapan kesetimbangan berdasarkan tekanan parsial gas.</li>
                <li>Δn diperoleh dari jumlah koefisien gas produk dikurangi jumlah koefisien gas reaktan.</li>
                <li>Derajat disosiasi adalah perbandingan mol zat yang terurai dengan mol zat mula-mula.</li>
                <li>Jika α semakin besar, semakin besar bagian zat mula-mula yang terdisosiasi.</li>
              </ol>
            </>
          }>
            <div className="m2-completion" style={{ order: questionOrder.indexOf('generalization-1') }}><span>K<sub>c</sub> merupakan tetapan kesetimbangan berdasarkan</span>{choiceField('generalization-1', 'Lengkapi kalimat 1', [{ value: 'concentration', label: 'Konsentrasi molar zat' }, { value: 'partial-pressure', label: 'Tekanan parsial gas' }])}</div>
            <div className="m2-completion" style={{ order: questionOrder.indexOf('generalization-2') }}><span>K<sub>p</sub> merupakan tetapan kesetimbangan berdasarkan</span>{choiceField('generalization-2', 'Lengkapi kalimat 2', [{ value: 'partial-pressure', label: 'Tekanan parsial gas' }, { value: 'concentration', label: 'Konsentrasi molar' }])}</div>
            <div className="m2-completion" style={{ order: questionOrder.indexOf('generalization-3') }}><span>Nilai Δn diperoleh dari</span>{choiceField('generalization-3', 'Lengkapi kalimat 3', [{ value: 'product-minus-reactant', label: 'Jumlah koefisien gas produk dikurangi reaktan' }, { value: 'reactant-minus-product', label: 'Jumlah koefisien gas reaktan dikurangi produk' }])}</div>
            <div className="m2-completion" style={{ order: questionOrder.indexOf('generalization-4') }}><span>Derajat disosiasi (α) merupakan perbandingan antara</span>{choiceField('generalization-4', 'Lengkapi kalimat 4', [{ value: 'decomposed-vs-initial', label: 'Mol zat yang terurai dan mol zat mula-mula' }, { value: 'initial-vs-decomposed', label: 'Mol zat mula-mula dan mol zat yang terurai' }])}</div>
            <div className="m2-completion" style={{ order: questionOrder.indexOf('generalization-5') }}><span>Jika nilai α semakin besar, maka bagian zat mula-mula yang terdisosiasi</span>{choiceField('generalization-5', 'Lengkapi kalimat 5', [{ value: 'larger-part', label: 'Semakin besar' }, { value: 'smaller-part', label: 'Semakin kecil' }])}</div>
          </PracticeActivity>
          <button className="button button-primary m2-check-answers" type="button" onClick={checkAnswers}>
            {answersChecked ? 'Periksa Ulang Jawaban' : 'Periksa Jawaban'}
          </button>
          {answersChecked && progress.skorLatihan !== null && (
            <section className={`m2-score-panel${progress.isLatihanLulus ? ' is-passed' : ' is-failed'}`} aria-live="polite">
              <span className="m2-eyebrow">HASIL LATIHAN</span>
              <h2>{progress.isLatihanLulus
                ? `Skor Anda: ${progress.skorLatihan}% — Lulus Syarat Minimal ${MODULE2_PASS_MARK}% ✓`
                : `Skor Anda: ${progress.skorLatihan}% — Minimal ${MODULE2_PASS_MARK}% untuk membuka Modul 3`}</h2>
              <p>{Object.values(answerResults ?? {}).filter(Boolean).length} dari {assessmentItems.length} butir jawaban benar. Status tiap nomor dan isian ditandai pada soal.</p>
            </section>
          )}
        </div>
      )}
      <section className="m2-module-progress" aria-labelledby="module2-progress-title">
        <div>
          <span className="m2-eyebrow">PROGRES MODUL 2</span>
          <h2 id="module2-progress-title">{isTeacher ? 'Akses guru: Modul 3 tersedia' : 'Syarat untuk membuka Modul 3'}</h2>
          <ul>
            <li className={progress.isBacaanSelesai ? 'is-complete' : ''}>{progress.isBacaanSelesai ? '✓' : '○'} Bagian 1: Bahan Bacaan selesai</li>
            <li className={progress.isLatihanLulus ? 'is-complete' : ''}>{progress.isLatihanLulus ? '✓' : '○'} Bagian 2: skor minimal {MODULE2_PASS_MARK}%{progress.skorLatihan !== null ? ` (skor ${progress.skorLatihan}%)` : ''}</li>
          </ul>
          {progressError && <p className="m2-progress-error" role="alert">{progressError}</p>}
        </div>
        {progress.isModul2Lulus || isTeacher ? (
          <a className="button button-primary" href="#modul-3">Lanjut ke Modul 3 <span aria-hidden="true">→</span></a>
        ) : (
          <button className="button button-primary m2-locked-button" type="button" disabled title="Selesaikan kedua syarat Modul 2 terlebih dahulu">
            <span aria-hidden="true">🔒</span> Lanjut ke Modul 3
          </button>
        )}
      </section>
    </main>
  )
}

export default Module2Page
