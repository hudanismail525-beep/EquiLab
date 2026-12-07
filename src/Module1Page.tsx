import { useEffect, useState } from 'react'
import {
  legacyLearningSections,
  module1Questions,
  module1Simulation,
  module1Summary,
} from './data/module1'
import { MODULE1_PASS_MARK } from './uhProgress'
import { clearRandomizedExercise, createRandomizedExerciseLayout, isPermutation, readRandomizedExercise, saveRandomizedExercise, type RandomizedExerciseAttempt } from './randomizedExercise'

type PracticeAnswer = {
  answer: string
  checked: boolean
}

type Module1PageProps = {
  uid: string
  isTeacher: boolean
  onComplete: (score: number) => void
}

type Module1PracticeAnswer = { answer: string; checked: boolean }

function makeModule1Attempt(saved: RandomizedExerciseAttempt | null): RandomizedExerciseAttempt {
  const questionIds = module1Questions.map((question) => question.id)
  const optionIds = Object.fromEntries(module1Questions.map((question) => [question.id, question.options.map((option) => option.id)]))
  const generated = createRandomizedExerciseLayout(questionIds, optionIds)
  const savedAnswers = saved?.answers ?? {}
  const answers = Object.fromEntries(Object.entries(savedAnswers).flatMap(([questionId, value]) => {
    const question = module1Questions.find((item) => item.id === questionId)
    if (!question || typeof value !== 'object' || value === null) return []
    const answer = (value as Module1PracticeAnswer).answer
    const checked = (value as Module1PracticeAnswer).checked
    if (!question.options.some((option) => option.id === answer) || typeof checked !== 'boolean') return []
    return [[questionId, { answer, checked }]]
  }))
  const savedOptions = saved?.optionOrders ?? {}
  const normalizedOptions = Object.fromEntries(Object.entries(optionIds).map(([questionId, ids]) => [
    questionId,
    isPermutation(savedOptions[questionId], ids) ? savedOptions[questionId] : generated.optionOrders[questionId],
  ]))
  return {
    questionOrder: isPermutation(saved?.questionOrder, questionIds) ? saved.questionOrder : generated.questionOrder,
    optionOrders: normalizedOptions,
    answers,
    activeIndex: typeof saved?.activeIndex === 'number' ? Math.min(Math.max(0, saved.activeIndex), module1Questions.length) : 0,
  }
}

const module1Navigation = [
  ...legacyLearningSections.map((section) => ({
    id: `modul1-bagian-${section.slug}`,
    label: `Bagian ${section.number}`,
  })),
  { id: 'modul1-bagian-2', label: 'Bagian 2: Simulasi' },
  { id: 'modul1-bagian-3', label: 'Bagian 3: Latihan soal' },
]

function Module1Simulation() {
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [n2o4Count, setN2o4Count] = useState(module1Simulation.initialN2O4)
  const [no2Count, setNo2Count] = useState(0)
  const [equilibriumBeat, setEquilibriumBeat] = useState(0)
  const [lastDirection, setLastDirection] = useState<'forward' | 'reverse'>('forward')
  const hasReachedEquilibrium = elapsedSeconds >= module1Simulation.durationSeconds
  const progress = Math.min(elapsedSeconds / module1Simulation.durationSeconds, 1)
  const forwardRate = hasReachedEquilibrium ? 50 : 84 - progress * 34
  const reverseRate = hasReachedEquilibrium ? 50 : 18 + progress * 32

  useEffect(() => {
    if (!isRunning) return

    const timer = window.setTimeout(() => {
      const nextTime = elapsedSeconds + 1
      setElapsedSeconds(nextTime)
      if (nextTime <= module1Simulation.durationSeconds) {
        setN2o4Count((count) => Math.max(module1Simulation.equilibriumN2O4, count - 1))
        setNo2Count((count) => Math.min(module1Simulation.initialN2O4 * 2, count + 2))
        setLastDirection('forward')
      } else {
        const direction = equilibriumBeat % 2 === 0 ? 'forward' : 'reverse'
        if (direction === 'forward') {
          setN2o4Count((count) => Math.max(0, count - 1))
          setNo2Count((count) => count + 2)
        } else {
          setN2o4Count((count) => count + 1)
          setNo2Count((count) => Math.max(0, count - 2))
        }
        setLastDirection(direction)
        setEquilibriumBeat((beat) => beat + 1)
      }
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [elapsedSeconds, equilibriumBeat, isRunning])

  function resetSimulation() {
    setIsRunning(false)
    setElapsedSeconds(0)
    setN2o4Count(module1Simulation.initialN2O4)
    setNo2Count(0)
    setEquilibriumBeat(0)
    setLastDirection('forward')
  }

  return (
    <div className="module1-simulation">
      <p className="module1-paragraph">
        Amati perubahan partikel dalam model tertutup. Setiap satu N₂O₄ yang terurai
        menghasilkan dua NO₂; model ini bersifat konseptual, bukan data eksperimen.
      </p>
      <div className="module1-simulation-reaction" aria-label={module1Simulation.reaction}>
        {module1Simulation.reaction}
      </div>

      <div className="module1-vessel-wrap">
        <div className="module1-vessel-heading">
          <strong>Wadah tertutup</strong>
          <span>{n2o4Count} N₂O₄ · {no2Count} NO₂</span>
        </div>
        <div className="module1-vessel" data-running={isRunning} data-equilibrium={hasReachedEquilibrium}>
          <div className="module1-particle-cloud" aria-label={`${n2o4Count} partikel N₂O₄ dan ${no2Count} partikel NO₂`}>
            {Array.from({ length: n2o4Count }, (_, index) => (
              <span className="module1-particle module1-particle-reactant" key={`n2o4-${index}`}>
                N₂O₄
              </span>
            ))}
            {Array.from({ length: no2Count }, (_, index) => (
              <span className="module1-particle module1-particle-product" key={`no2-${index}`}>
                NO₂
              </span>
            ))}
          </div>
        </div>
        <div className="module1-particle-legend" aria-label="Legenda partikel">
          <span><i className="module1-legend-swatch module1-legend-reactant" /> N₂O₄ · tidak berwarna</span>
          <span><i className="module1-legend-swatch module1-legend-product" /> NO₂ · cokelat kekuningan</span>
        </div>
      </div>

      <div className="module1-reaction-event" data-direction={lastDirection}>
        <span aria-hidden="true">{lastDirection === 'forward' ? '→' : '←'}</span>
        {lastDirection === 'forward' ? 'Proses maju: 1 N₂O₄ → 2 NO₂' : 'Proses balik: 2 NO₂ → 1 N₂O₄'}
      </div>

      <section className="module1-rate-panel" aria-label="Perbandingan laju reaksi konseptual">
        <div className="module1-rate-heading">
          <h4>Laju reaksi</h4>
          <span>Perbandingan relatif · ilustrasi konseptual</span>
        </div>
        <div className="module1-rate-row">
          <span>N₂O₄ → 2NO₂</span>
          <div className="module1-rate-track" role="meter" aria-label="Laju reaksi maju relatif" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(forwardRate)}>
            <i className="module1-rate-fill module1-rate-forward" style={{ width: `${forwardRate}%` }} />
          </div>
          <b>{hasReachedEquilibrium ? 'Sama' : 'Maju'}</b>
        </div>
        <div className="module1-rate-row">
          <span>2NO₂ → N₂O₄</span>
          <div className="module1-rate-track" role="meter" aria-label="Laju reaksi balik relatif" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(reverseRate)}>
            <i className="module1-rate-fill module1-rate-reverse" style={{ width: `${reverseRate}%` }} />
          </div>
          <b>{hasReachedEquilibrium ? 'Sama' : 'Balik'}</b>
        </div>
        <p className="module1-rate-stage">
          {hasReachedEquilibrium
            ? 'Saat setimbang, laju maju sama dengan laju balik.'
            : progress < 0.5
              ? 'Sebelum setimbang, laju maju lebih besar daripada laju balik.'
              : 'Mendekati setimbang, laju maju menurun dan laju balik meningkat.'}
        </p>
      </section>

      <div className="module1-simulation-readout">
        <span>Waktu: {elapsedSeconds} detik</span>
        <span>Tahap: {hasReachedEquilibrium ? 'setimbang' : progress < 0.5 ? 'belum setimbang' : 'mendekati setimbang'}</span>
        <span>Konsentrasi: {hasReachedEquilibrium ? 'makroskopis tetap' : 'masih berubah'}</span>
      </div>

      <div className="module1-simulation-actions">
        <button
          className="button button-primary"
          type="button"
          onClick={() => setIsRunning((running) => !running)}
        >
          {isRunning ? 'Jeda simulasi' : elapsedSeconds > 0 ? 'Lanjutkan simulasi' : 'Mulai simulasi'}
        </button>
        <button
          className="button module1-reset-simulation"
          type="button"
          onClick={resetSimulation}
          disabled={elapsedSeconds === 0 && !isRunning && n2o4Count === module1Simulation.initialN2O4}
        >
          Atur ulang
        </button>
      </div>

      <p className="module1-simulation-status" role="status" aria-live="polite">
        {hasReachedEquilibrium
          ? <><strong>KESETIMBANGAN DINAMIS TERCAPAI</strong><br />Reaksi maju dan balik tetap berlangsung dengan laju sama. Konsentrasi tetap secara makroskopis, tetapi jumlah molekul individual dapat berubah; jumlah N₂O₄ dan NO₂ tidak harus sama.</>
          : elapsedSeconds === 0
            ? 'Tekan “Mulai simulasi” untuk mengamati penguraian N₂O₄, pembentukan NO₂, dan perubahan laju reaksi.'
            : 'N₂O₄ terurai membentuk NO₂. Seiring bertambahnya NO₂, reaksi balik meningkat dan selisih kedua laju menyempit.'}
      </p>
    </div>
  )
}

function Module1Page({ uid, isTeacher, onComplete }: Module1PageProps) {
  const [attempt, setAttempt] = useState(() => makeModule1Attempt(readRandomizedExercise(uid, 'module1')))
  const answers = attempt.answers as Record<string, PracticeAnswer>
  const activeQuestionIndex = attempt.activeIndex ?? 0
  const activeQuestionId = attempt.questionOrder[activeQuestionIndex]
  const activeQuestion = module1Questions.find((question) => question.id === activeQuestionId)
  const isComplete = activeQuestion === undefined
  const checkedAnswerCount = module1Questions.filter(
    (question) => answers[question.id]?.checked,
  ).length
  const correctAnswerCount = module1Questions.filter(
    (question) =>
      answers[question.id]?.checked &&
      answers[question.id]?.answer === question.answer,
  ).length
  const canContinue = isTeacher || (
    isComplete
    && checkedAnswerCount === module1Questions.length
    && correctAnswerCount * 100 >= module1Questions.length * MODULE1_PASS_MARK
  )
  const currentAnswer = activeQuestion ? answers[activeQuestion.id] : undefined
  const selectedAnswer = currentAnswer?.answer ?? ''
  const answerChecked = currentAnswer?.checked ?? false

  useEffect(() => {
    if (isTeacher) return
    saveRandomizedExercise(uid, 'module1', attempt)
  }, [attempt, isTeacher, uid])

  useEffect(() => {
    const sectionId = window.location.hash.slice(1)
    if (module1Navigation.some((section) => section.id === sectionId)) {
      document.getElementById(sectionId)?.scrollIntoView()
    }
  }, [])

  function recordAnswer(questionId: string, answer: string) {
    setAttempt((current) => ({
      ...current,
      answers: { ...current.answers, [questionId]: { answer, checked: false } },
    }))
  }

  function checkAnswer(questionId: string) {
    setAttempt((current) => {
      const currentAnswer = current.answers[questionId] as PracticeAnswer | undefined
      if (!currentAnswer) return current
      return {
        ...current,
        answers: { ...current.answers, [questionId]: { ...currentAnswer, checked: true } },
      }
    })
  }

  function resetPractice() {
    clearRandomizedExercise(uid, 'module1')
    setAttempt(makeModule1Attempt(null))
  }

  return (
    <main className="module1-page" id="modul-1">
      <header className="page-heading module1-heading">
        <a className="back-link" href="#beranda"><span aria-hidden="true">←</span> Beranda</a>
        <div className="section-kicker">KONSEP KESETIMBANGAN <span className="kicker-line" /></div>
        <h1>Modul 1 <span>Konsep Kesetimbangan</span></h1>
        <p>
          Pelajari lima konsep dasar, amati simulasi, lalu kerjakan latihan yang disusun
          berdasarkan LKPD XI (5).
        </p>
      </header>

      <nav className="module1-part-nav" aria-label="Navigasi bagian Modul 1">
        {module1Navigation.map((section) => (
          <a href={`#${section.id}`} key={section.id}>{section.label}</a>
        ))}
      </nav>

      <div className="module1-sections">
        {legacyLearningSections.map((section) => (
          <section
            className="module1-section"
            id={`modul1-bagian-${section.slug}`}
            key={section.slug}
          >
            <div className="module1-section-heading">
              <span className="module1-section-number">{section.number}</span>
              <div>
                <p className="section-kicker">BAGIAN {section.number}</p>
                <h2>{section.title}</h2>
              </div>
            </div>

            <div className="module1-content">
              <h3>Materi</h3>
              <p className="module1-paragraph">{section.description}</p>
              <p className="module1-paragraph">{section.introduction}</p>
              <div className="module1-formula" tabIndex={0}>{section.formula}</div>

              {section.points.map((point) => (
                <article className="module1-preserved-point" key={point.title}>
                  <h4>{point.title}</h4>
                  <p>{point.text}</p>
                  <div className="module1-formula" tabIndex={0}>{point.formula}</div>
                </article>
              ))}

              <aside className="module1-note">
                <b>INTI BAGIAN INI</b>
                <p>{section.takeaway}</p>
              </aside>
            </div>
          </section>
        ))}

        <section className="module1-section" id="modul1-bagian-2">
          <div className="module1-section-heading">
            <span className="module1-section-number">2</span>
            <div>
              <p className="section-kicker">BAGIAN 2</p>
              <h2>Simulasi kesetimbangan</h2>
            </div>
          </div>
          <div className="module1-content">
            <h3>Mengamati reaksi N₂O₄ dan NO₂</h3>
            <Module1Simulation />
          </div>
        </section>

        <section className="module1-section" id="modul1-bagian-3">
          <div className="module1-section-heading">
            <span className="module1-section-number">3</span>
            <div>
              <p className="section-kicker">BAGIAN 3</p>
              <h2>Latihan soal</h2>
            </div>
            <p className="module1-section-progress" role="status">
              {checkedAnswerCount}/{module1Questions.length} diperiksa · {correctAnswerCount} benar
            </p>
          </div>

          <div className="module1-content">
            <p className="module1-paragraph">
              Pilih satu jawaban pada setiap soal. Soal-soal berikut diadaptasi dari
              pengamatan dan pertanyaan dalam LKPD XI (5).
            </p>

            <section className="module1-practice" aria-label="Latihan soal Modul 1">
              <div className="module1-practice-heading">
                <h3>Periksa pemahamanmu</h3>
                {!isComplete && (
                  <span>Soal {activeQuestionIndex + 1} dari {module1Questions.length}</span>
                )}
              </div>

              {activeQuestion ? (
                <fieldset
                  className="module1-question"
                  disabled={answerChecked}
                  key={activeQuestion.id}
                >
                  <legend>
                    <span className="module1-question-number">
                      Soal {activeQuestionIndex + 1}
                    </span>
                    <span>{activeQuestion.question}</span>
                  </legend>
                  <div className="module1-options">
                    {(attempt.optionOrders[activeQuestion.id] ?? activeQuestion.options.map((option) => option.id)).map((optionId, position) => {
                      const option = activeQuestion.options.find((item) => item.id === optionId)!
                      return (
                      <label className={`module1-option${isTeacher && option.id === activeQuestion.answer ? ' teacher-correct-option' : ''}`} key={option.id}>
                        <input
                          type="radio"
                          name={activeQuestion.id}
                          value={option.id}
                          checked={selectedAnswer === option.id}
                          onChange={() => recordAnswer(activeQuestion.id, option.id)}
                        />
                        <span className="module1-option-id">{String.fromCharCode(65 + position)}</span>
                        <span className="module1-option-text">{option.text}</span>
                        {isTeacher && option.id === activeQuestion.answer && <span className="teacher-option-mark">✓ Kunci Jawaban</span>}
                      </label>
                      )
                    })}
                  </div>

                  {isTeacher && (
                    <aside className="teacher-answer-key">
                      <b>Kunci Jawaban Guru</b>
                      <p><strong>{String.fromCharCode(65 + (attempt.optionOrders[activeQuestion.id]?.indexOf(activeQuestion.answer) ?? activeQuestion.options.findIndex((option) => option.id === activeQuestion.answer)))}.</strong> {activeQuestion.options.find((option) => option.id === activeQuestion.answer)?.text}</p>
                      <p><strong>Pembahasan:</strong> {activeQuestion.explanation}</p>
                    </aside>
                  )}

                  {answerChecked && (
                    <div
                      className={`module1-feedback ${selectedAnswer === activeQuestion.answer ? 'module1-feedback-correct' : 'module1-feedback-incorrect'}`}
                      role="status"
                      aria-live="polite"
                    >
                      <b>{selectedAnswer === activeQuestion.answer ? 'Benar' : 'Belum tepat'}</b>
                      <p>
                        <strong>Jawabanmu:</strong>{' '}
                        {String.fromCharCode(65 + (attempt.optionOrders[activeQuestion.id]?.indexOf(selectedAnswer) ?? activeQuestion.options.findIndex((option) => option.id === selectedAnswer)))}.{' '}
                        {activeQuestion.options.find((option) => option.id === selectedAnswer)?.text}
                      </p>
                      <p>
                        <strong>Jawaban benar:</strong>{' '}
                        {String.fromCharCode(65 + (attempt.optionOrders[activeQuestion.id]?.indexOf(activeQuestion.answer) ?? activeQuestion.options.findIndex((option) => option.id === activeQuestion.answer)))}.{' '}
                        {activeQuestion.options.find((option) => option.id === activeQuestion.answer)?.text}
                      </p>
                      <p><strong>Pembahasan:</strong> {activeQuestion.explanation}</p>
                    </div>
                  )}

                  {!answerChecked && (
                    <button
                      className="button button-primary module1-check-answer"
                      type="button"
                      disabled={!selectedAnswer}
                      onClick={() => checkAnswer(activeQuestion.id)}
                    >
                      Periksa jawaban
                    </button>
                  )}
                </fieldset>
              ) : (
                <div className="module1-practice-result" role="status">
                  <p>
                    Latihan selesai. Jawaban benar: {correctAnswerCount} dari {module1Questions.length}.
                  </p>
                  <button
                    className="button module1-reset-practice"
                    type="button"
                    onClick={resetPractice}
                  >
                    Ulangi latihan
                  </button>
                </div>
              )}

              {activeQuestion && answerChecked && (
                <button
                  className="button button-primary module1-next-question"
                  type="button"
                    onClick={() => {
                    setAttempt((current) => ({ ...current, activeIndex: (current.activeIndex ?? 0) + 1 }))
                  }}
                >
                  {activeQuestionIndex === module1Questions.length - 1
                    ? 'Lihat hasil latihan'
                    : 'Soal berikutnya'}
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </section>
          </div>
        </section>
      </div>

      <section className="module1-summary" aria-labelledby="module1-summary-title">
        <div className="section-kicker">PENUTUP MODUL <span className="kicker-line" /></div>
        <h2 id="module1-summary-title">Ringkasan Modul 1</h2>
        <ul>
          {module1Summary.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className="module1-pass-status" role="status">
          {isComplete
            ? `Nilai latihan: ${Math.round((correctAnswerCount / module1Questions.length) * 100)}%. Minimal ${MODULE1_PASS_MARK}% untuk membuka Modul 2.`
            : `Jawab dan periksa semua soal. Minimal ${MODULE1_PASS_MARK}% benar untuk membuka Modul 2.`}
        </p>
        <div className="module1-end-actions">
          <button className="button button-primary module1-posttest-disabled" type="button" disabled>
            Lanjut ke Posttest · segera hadir
          </button>
          {canContinue ? (
            <a
              className="button button-module"
              href="#modul-2"
              onClick={() => onComplete((correctAnswerCount / module1Questions.length) * 100)}
            >
              Lanjut ke Modul 2 <span aria-hidden="true">→</span>
            </a>
          ) : (
            <button className="button button-module home-module-locked" type="button" disabled>
              🔒 Lanjut ke Modul 2
            </button>
          )}
        </div>
      </section>
    </main>
  )
}

export default Module1Page
