import { useEffect, useState } from 'react'
import {
  legacyLearningSections,
  module1Questions,
  module1Simulation,
  module1Summary,
} from './data/module1'
import { MODULE1_PASS_MARK } from './uhProgress'

type PracticeAnswer = {
  answer: string
  checked: boolean
}

type Module1PageProps = {
  isTeacher: boolean
  onComplete: (score: number) => void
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
  const elapsedSteps = Math.min(elapsedSeconds, module1Simulation.durationSeconds)
  const transformedN2O4 = Math.round(
    ((module1Simulation.initialN2O4 - module1Simulation.equilibriumN2O4) *
      elapsedSteps) /
      module1Simulation.durationSeconds,
  )
  const n2o4Count = module1Simulation.initialN2O4 - transformedN2O4
  const no2Count = transformedN2O4 * 2
  const hasReachedEquilibrium = elapsedSteps === module1Simulation.durationSeconds

  useEffect(() => {
    if (!isRunning || elapsedSeconds >= module1Simulation.durationSeconds) return

    const timer = window.setTimeout(() => {
      const nextTime = elapsedSeconds + 1
      setElapsedSeconds(nextTime)
      if (nextTime >= module1Simulation.durationSeconds) setIsRunning(false)
    }, 800)
    return () => window.clearTimeout(timer)
  }, [elapsedSeconds, isRunning])

  function startSimulation() {
    if (hasReachedEquilibrium) setElapsedSeconds(0)
    setIsRunning(true)
  }

  function resetSimulation() {
    setIsRunning(false)
    setElapsedSeconds(0)
  }

  return (
    <div className="module1-simulation">
      <p className="module1-paragraph">
        Amati perubahan jumlah partikel pada model reaksi bolak-balik berikut. Model ini
        menggambarkan perubahan secara konseptual, bukan data eksperimen.
      </p>
      <div className="module1-simulation-reaction" aria-label={module1Simulation.reaction}>
        {module1Simulation.reaction}
      </div>

      <div className="module1-simulation-particles" aria-live="polite">
        <article className="module1-particle-group">
          <h4>N₂O₄ · tidak berwarna</h4>
          <div
            className="module1-particle-cloud"
            data-equilibrium={hasReachedEquilibrium}
            aria-label={`${n2o4Count} partikel N₂O₄`}
          >
            {Array.from({ length: n2o4Count }, (_, index) => (
              <span className="module1-particle module1-particle-reactant" key={`n2o4-${index}`}>
                N₂O₄
              </span>
            ))}
          </div>
          <p>{n2o4Count} molekul</p>
        </article>
        <span className="module1-simulation-arrow" aria-hidden="true">⇌</span>
        <article className="module1-particle-group">
          <h4>NO₂ · cokelat kekuningan</h4>
          <div
            className="module1-particle-cloud"
            data-equilibrium={hasReachedEquilibrium}
            aria-label={`${no2Count} partikel NO₂`}
          >
            {Array.from({ length: no2Count }, (_, index) => (
              <span className="module1-particle module1-particle-product" key={`no2-${index}`}>
                NO₂
              </span>
            ))}
          </div>
          <p>{no2Count} molekul</p>
        </article>
      </div>

      <div className="module1-simulation-readout">
        <span>Waktu: {elapsedSteps} dari {module1Simulation.durationSeconds} langkah</span>
        <span>
          Laju reaksi:{' '}
          {hasReachedEquilibrium ? 'maju = balik' : 'maju dan balik belum sama'}
        </span>
        <span>
          Konsentrasi:{' '}
          {hasReachedEquilibrium ? 'relatif tetap' : 'masih berubah'}
        </span>
      </div>

      <div className="module1-simulation-actions">
        <button
          className="button button-primary"
          type="button"
          onClick={isRunning ? () => setIsRunning(false) : startSimulation}
        >
          {isRunning
            ? 'Jeda simulasi'
            : hasReachedEquilibrium
              ? 'Ulangi simulasi'
              : 'Mulai simulasi'}
        </button>
        <button
          className="button module1-reset-simulation"
          type="button"
          onClick={resetSimulation}
          disabled={elapsedSeconds === 0 && !isRunning}
        >
          Atur ulang
        </button>
      </div>

      <p className="module1-simulation-status" role="status" aria-live="polite">
        {hasReachedEquilibrium
          ? 'Kesetimbangan dinamis tercapai: jumlah partikel tampak tetap, sementara reaksi maju dan balik tetap berlangsung dengan laju sama.'
          : 'Tekan “Mulai simulasi” untuk mengamati pembentukan NO₂ dan tercapainya kesetimbangan.'}
      </p>
    </div>
  )
}

function Module1Page({ isTeacher, onComplete }: Module1PageProps) {
  const [answers, setAnswers] = useState<Record<string, PracticeAnswer>>({})
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0)
  const activeQuestion = module1Questions[activeQuestionIndex]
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
    const sectionId = window.location.hash.slice(1)
    if (module1Navigation.some((section) => section.id === sectionId)) {
      document.getElementById(sectionId)?.scrollIntoView()
    }
  }, [])

  function recordAnswer(questionId: string, answer: string) {
    setAnswers((current) => ({
      ...current,
      [questionId]: { answer, checked: false },
    }))
  }

  function checkAnswer(questionId: string) {
    setAnswers((current) => {
      const currentAnswer = current[questionId]
      if (!currentAnswer) return current
      return {
        ...current,
        [questionId]: { ...currentAnswer, checked: true },
      }
    })
  }

  function resetPractice() {
    setAnswers({})
    setActiveQuestionIndex(0)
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
                    {activeQuestion.options.map((option) => (
                      <label className={`module1-option${isTeacher && option.id === activeQuestion.answer ? ' teacher-correct-option' : ''}`} key={option.id}>
                        <input
                          type="radio"
                          name={activeQuestion.id}
                          value={option.id}
                          checked={selectedAnswer === option.id}
                          onChange={() => recordAnswer(activeQuestion.id, option.id)}
                        />
                        <span className="module1-option-id">{option.id}</span>
                        <span className="module1-option-text">{option.text}</span>
                        {isTeacher && option.id === activeQuestion.answer && <span className="teacher-option-mark">✓ Kunci Jawaban</span>}
                      </label>
                    ))}
                  </div>

                  {isTeacher && (
                    <aside className="teacher-answer-key">
                      <b>Kunci Jawaban Guru</b>
                      <p><strong>{activeQuestion.answer}.</strong> {activeQuestion.options.find((option) => option.id === activeQuestion.answer)?.text}</p>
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
                        {selectedAnswer}.{' '}
                        {activeQuestion.options.find((option) => option.id === selectedAnswer)?.text}
                      </p>
                      <p>
                        <strong>Jawaban benar:</strong>{' '}
                        {activeQuestion.answer}.{' '}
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
                    setActiveQuestionIndex((index) => index + 1)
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
