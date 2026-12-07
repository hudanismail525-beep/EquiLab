import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { signOut } from 'firebase/auth'
import { useAuth } from './useAuth'
import AuthPage from './AuthPage'
import { firebaseAuth, firebaseConfigError } from './firebase.js'
import Module1Page from './Module1Page'
import Module2Page from './Module2Page'
import Module3Page from './Module3Page'
import { readModule3Progress } from './module3Progress'
import UHPage from './UHPage'
import { emptyModule2Progress, isModule2Passed, readModule2Progress, saveModule2Progress, type Module2Progress } from './module2Progress'
import { emptyUHPrerequisites, MODULE1_PASS_MARK, readUHPrerequisites, saveUHPrerequisites, type UHPrerequisites } from './uhProgress'
import { isTeacherEmail } from './config/teacherAccess'
import { syncStudentProgress, type StudentProgressUpdate } from './studentProgress'
import { clearRandomizedExercise, createRandomizedExerciseLayout, isPermutation, readRandomizedExercise, saveRandomizedExercise, type RandomizedExerciseAttempt } from './randomizedExercise'
import TeacherPanelPage from './TeacherPanelPage'
import './App.css'

const learningSections = [
  {
    number: '1.1',
    slug: '1-1',
    title: 'Reaksi searah dan bolak-balik',
    description:
      'Kenali perbedaan reaksi yang berakhir setelah reaktan habis dan reaksi yang dapat berlangsung ke dua arah.',
    formula: 'A → B  /  A ⇌ B',
    label: 'Mengenali jenis reaksi',
    introduction:
      'Reaksi kimia tidak semuanya berjalan dengan cara yang sama. Ada reaksi yang berlangsung menuju produk, dan ada reaksi yang dapat berlangsung maju maupun balik.',
    points: [
      {
        title: 'Reaksi searah',
        text: 'Reaktan berubah menjadi produk dan dalam kondisi pembelajaran dasar tidak kembali membentuk reaktan. Persamaan reaksinya ditulis dengan satu panah.',
        formula: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)',
      },
      {
        title: 'Reaksi bolak-balik',
        text: 'Produk dapat bereaksi kembali membentuk reaktan. Panah dua arah menunjukkan bahwa reaksi maju dan reaksi balik dapat berlangsung.',
        formula: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)',
      },
    ],
    takeaway:
      'Perhatikan simbol panah pada persamaan: satu arah (→) berbeda makna dengan panah bolak-balik (⇌).',
  },
  {
    number: '1.2',
    slug: '1-2',
    title: 'Kesetimbangan dinamis',
    description:
      'Pada keadaan setimbang, reaksi maju dan balik tetap berlangsung dengan laju yang sama.',
    formula: 'v maju = v balik',
    label: 'Mengamati proses',
    introduction:
      'Dalam sistem tertutup, reaksi bolak-balik dapat mencapai keadaan ketika perubahan yang berlangsung ke dua arah seimbang. Keadaan ini disebut kesetimbangan dinamis.',
    points: [
      {
        title: 'Reaksi tetap berlangsung',
        text: 'Partikel reaktan masih membentuk produk dan partikel produk masih membentuk reaktan. Kesetimbangan bukan berarti semua reaksi berhenti.',
        formula: 'reaksi maju ⇌ reaksi balik',
      },
      {
        title: 'Laju sama, konsentrasi tetap',
        text: 'Pada kesetimbangan, laju reaksi maju sama dengan laju reaksi balik. Konsentrasi setiap zat menjadi relatif tetap, tetapi konsentrasi reaktan dan produk tidak harus sama.',
        formula: 'v maju = v balik',
      },
    ],
    takeaway:
      'Yang sama saat setimbang adalah laju reaksi maju dan balik—bukan jumlah atau konsentrasi semua zat.',
  },
  {
    number: '1.3',
    slug: '1-3',
    title: 'Syarat dan ciri kesetimbangan',
    description:
      'Periksa sistem tertutup, reaksi bolak-balik, serta konsentrasi yang tetap meskipun partikel terus bereaksi.',
    formula: 'konsentrasi tetap ≠ reaksi berhenti',
    label: 'Menguji pemahaman',
    introduction:
      'Tidak setiap campuran reaksi dapat mencapai kesetimbangan kimia. Kenali kondisi sistem dan perubahan yang dapat diamati.',
    points: [
      {
        title: 'Sistem tertutup',
        text: 'Zat-zat dalam sistem tidak keluar atau masuk selama pengamatan. Kondisi ini memungkinkan reaktan dan produk tetap berinteraksi.',
        formula: 'zat tidak meninggalkan sistem',
      },
      {
        title: 'Reaksi bolak-balik dan dinamis',
        text: 'Reaksi berlangsung ke arah produk dan ke arah reaktan. Saat setimbang, kedua laju sama sehingga konsentrasi masing-masing zat relatif tetap.',
        formula: 'v maju = v balik  →  konsentrasi tetap',
      },
    ],
    takeaway:
      'Keadaan setimbang ditandai oleh laju maju dan balik yang sama serta konsentrasi yang tetap, bukan oleh berhentinya reaksi.',
  },
  {
    number: '1.4',
    slug: '1-4',
    title: 'Homogen dan heterogen',
    description:
      'Kelompokkan kesetimbangan berdasarkan kesamaan atau perbedaan wujud zat-zat yang terlibat.',
    formula: '(g) · (aq) · (l) · (s)',
    label: 'Membaca fasa zat',
    introduction:
      'Fasa atau wujud zat membantu kita mengenali jenis kesetimbangan. Lihat simbol fasa yang ditulis setelah rumus kimia setiap zat.',
    points: [
      {
        title: 'Kesetimbangan homogen',
        text: 'Semua zat yang terlibat berada pada fasa yang sama. Pada contoh berikut, seluruh zat berwujud gas.',
        formula: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)',
      },
      {
        title: 'Kesetimbangan heterogen',
        text: 'Zat-zat yang terlibat berada pada lebih dari satu fasa. Contoh berikut melibatkan padatan dan gas.',
        formula: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)',
      },
    ],
    takeaway:
      'Bandingkan label fasa (s), (l), (g), dan (aq) pada setiap zat untuk menentukan apakah fasanya sama atau berbeda.',
  },
]

const futureModules = [
  {
    number: '01',
    title: 'Konsep Kesetimbangan',
    detail: 'Kenali reaksi bolak-balik, kesetimbangan dinamis, dan ciri-ciri sistem yang setimbang.',
    href: '#modul-1',
  },
  {
    number: '02',
    title: 'Hukum Kesetimbangan',
    detail: 'Pelajari hukum aksi massa, tetapan Kc dan Kp, serta makna nilai tetapan kesetimbangan.',
    href: '#modul-2',
  },
  {
    number: '03',
    title: 'Pergeseran Kesetimbangan',
    detail: 'Asas Le Chatelier, faktor yang menggeser kesetimbangan, dan penerapannya.',
    href: '#modul-3',
  },
]

const module2LockedMessage = `Jawab benar minimal ${MODULE1_PASS_MARK}% pada latihan Modul 1 untuk membuka Modul 2.`
const module3LockedMessage = 'Selesaikan seluruh bacaan dan raih nilai latihan minimal 85% pada Modul 2 untuk membuka Modul 3.'
const module1LockedMessage = 'Kerjakan dan selesaikan Pretest Kesetimbangan Kimia untuk membuka Modul 1.'

const pretestQuestions = [
  {
    id: 'pretest-01',
    questionVersion: 'v1',
    question: 'Berikut ini adalah ciri-ciri terjadinya reaksi kesetimbangan, kecuali ... .',
    options: [
      'reaksi reversibel',
      'terjadi dalam ruang tertutup',
      'laju reaksi ke kiri sama dengan laju reaksi ke kanan',
      'reaksinya tidak dapat balik',
      'tidak terjadi perubahan makroskopis',
    ],
    answer: 3,
    explanation:
      'Kesetimbangan terjadi pada reaksi reversibel (bolak-balik), bukan reaksi yang tidak dapat balik.',
  },
  {
    id: 'pretest-02',
    questionVersion: 'v1',
    question: 'Di bawah ini adalah contoh peristiwa alam yang menggunakan prinsip kesetimbangan, kecuali ... .',
    options: [
      'siklus air',
      'siklus oksigen',
      'siklus nitrogen',
      'siklus karbon',
      'siklus peredaran darah',
    ],
    answer: 4,
    explanation:
      'Siklus air, oksigen, nitrogen, dan karbon merupakan siklus alam. Peredaran darah adalah sistem biologis, bukan siklus kesetimbangan kimia yang dimaksud.',
  },
  {
    id: 'pretest-03',
    questionVersion: 'v1',
    question: 'Berikut ini faktor-faktor yang memengaruhi pergeseran kesetimbangan, kecuali ... .',
    options: ['konsentrasi', 'katalisator', 'suhu', 'tekanan', 'volume'],
    answer: 1,
    explanation:
      'Katalis mempercepat tercapainya kesetimbangan, tetapi tidak menggeser posisi kesetimbangan.',
  },
  {
    id: 'pretest-04',
    questionVersion: 'v1',
    question:
      'Bila dalam kesetimbangan dilakukan aksi, sistem akan mengadakan reaksi dengan mengurangi pengaruh aksi tersebut. Pernyataan tersebut dikemukakan oleh ... .',
    options: [
      'Fritz Haber',
      'Carl Bosch',
      'Wilhelm Ostwald',
      'Henri Louis Le Chatelier',
      'Lavoisier',
    ],
    answer: 3,
    explanation:
      'Pernyataan tersebut dikenal sebagai asas Le Chatelier, yang menjelaskan respons sistem kesetimbangan terhadap gangguan.',
  },
  {
    id: 'pretest-05',
    questionVersion: 'v1',
    question:
      'Suatu reaksi kesetimbangan 2CO(g) + O₂(g) ⇌ 2CO₂(g), ΔH = −x kJ/mol. Agar kesetimbangan bergeser ke kanan, hal-hal berikut dapat dilakukan, kecuali ... .',
    options: [
      'pada suhu tetap, konsentrasi gas CO ditambah',
      'pada suhu tetap, tekanan sistem diturunkan',
      'pada suhu tetap, volume diturunkan',
      'pada suhu tetap, konsentrasi gas oksigen ditambah',
      'suhu diturunkan',
    ],
    answer: 1,
    explanation:
      'Tekanan diturunkan menggeser kesetimbangan ke sisi dengan jumlah mol gas lebih banyak, yaitu ke kiri (3 mol gas dibanding 2 mol gas).',
  },
]

const pretestQuestionIds = pretestQuestions.map((question) => question.id)
const pretestOptionIds = Object.fromEntries(pretestQuestions.map((question) => [
  question.id,
  question.options.map((_, index) => String(index)),
]))

function makePretestAttempt(saved: RandomizedExerciseAttempt | null): RandomizedExerciseAttempt {
  const generated = createRandomizedExerciseLayout(pretestQuestionIds, pretestOptionIds)
  const answers = Object.fromEntries(Object.entries(saved?.answers ?? {}).flatMap(([questionId, value]) => {
    const question = pretestQuestions.find((item) => item.id === questionId)
    if (!question || typeof value !== 'object' || value === null) return []
    const answer = (value as { answer?: unknown }).answer
    if (typeof answer !== 'number' || !Number.isInteger(answer) || answer < 0 || answer >= question.options.length) return []
    return [[questionId, { answer, questionVersion: question.questionVersion }]]
  }))
  const savedOptions = saved?.optionOrders ?? {}
  const optionOrders = Object.fromEntries(Object.entries(pretestOptionIds).map(([questionId, ids]) => [
    questionId,
    isPermutation(savedOptions[questionId], ids) ? savedOptions[questionId] : generated.optionOrders[questionId],
  ]))
  return {
    questionOrder: isPermutation(saved?.questionOrder, pretestQuestionIds) ? saved.questionOrder : generated.questionOrder,
    optionOrders,
    answers,
    activeIndex: typeof saved?.activeIndex === 'number' ? Math.min(Math.max(0, saved.activeIndex), pretestQuestions.length - 1) : 0,
    answerChecked: saved?.answerChecked === true,
    submitted: saved?.submitted === true,
  }
}

function App() {
  const { user: authUser, loading: authLoading, error: authStatusError } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [module2Progress, setModule2Progress] = useState<Module2Progress>(emptyModule2Progress)
  const [module2ProgressError, setModule2ProgressError] = useState('')
  const [studentProgressSyncError, setStudentProgressSyncError] = useState('')
  const [navigationMessage, setNavigationMessage] = useState('')
  const [progressLoadedUid, setProgressLoadedUid] = useState<string | null>(null)
  const [uhPrerequisites, setUHPrerequisites] = useState<UHPrerequisites>(emptyUHPrerequisites)
  const [uhProgressError, setUHProgressError] = useState('')
  const [currentSlideIndex, setCurrentSlideIndex] = useState(() =>
    getSlideIndex(window.location.hash),
  )
  const [currentPage, setCurrentPage] = useState(() =>
    getPageType(window.location.pathname, window.location.hash),
  )
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [pretestAnswers, setPretestAnswers] = useState<
    Record<string, { answer: number; questionVersion: string }>
  >({})
  const [activePretestIndex, setActivePretestIndex] = useState(0)
  const [isPretestAnswerChecked, setIsPretestAnswerChecked] = useState(false)
  const [pretestSubmitted, setPretestSubmitted] = useState(false)
  const [pretestQuestionOrder, setPretestQuestionOrder] = useState<string[]>([])
  const [pretestOptionOrders, setPretestOptionOrders] = useState<Record<string, string[]>>({})
  const [pretestLoadedUid, setPretestLoadedUid] = useState<string | null>(null)
  const [pretestCompletedUid, setPretestCompletedUid] = useState<string | null>(null)
  const isTeacher = isTeacherEmail(authUser?.email)
  const module1Unlocked = isTeacher || (authUser !== null && pretestCompletedUid === authUser.uid)
  const lastModule3SyncRef = useRef<string | null>(null)

  const pushStudentProgress = useCallback((update: StudentProgressUpdate) => {
    if (!authUser) return
    void syncStudentProgress(authUser.uid, authUser.email ?? '', authUser.displayName, update)
      .then((error) => setStudentProgressSyncError(error ?? ''))
  }, [authUser])

  function navigateMainNav(event: ReactMouseEvent<HTMLElement>) {
    if (!(event.target instanceof Element)) return
    const link = event.target.closest('a')
    if (!link || !event.currentTarget.contains(link) || link.origin !== window.location.origin || !link.hash) return

    const destination = getPageType('/', link.hash)
    if ((destination === 'module1' || destination === 'sections') && !module1Unlocked) {
      event.preventDefault()
      setMobileNavOpen(false)
      setNavigationMessage(module1LockedMessage)
      return
    }
    if (destination === 'module2' && !module2Unlocked) {
      event.preventDefault()
      setMobileNavOpen(false)
      setNavigationMessage(module2LockedMessage)
      return
    }
    if (destination === 'module3' && !module3Unlocked) {
      event.preventDefault()
      setMobileNavOpen(false)
      setNavigationMessage(module3LockedMessage)
      return
    }

    event.preventDefault()
    setMobileNavOpen(false)
    const pathname = window.location.pathname === '/panel-guru' ? '/' : window.location.pathname
    window.history.pushState(null, '', `${pathname}${link.hash}`)
    setCurrentSlideIndex(getSlideIndex(link.hash))
    setCurrentPage(getPageType(pathname, link.hash))
    setNavigationMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (authLoading || currentPage !== 'teacher' || isTeacher) return

    window.location.replace('/')
  }, [authLoading, currentPage, isTeacher])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (!authUser) {
        setModule2Progress(emptyModule2Progress)
        setModule2ProgressError('')
        setProgressLoadedUid(null)
        setPretestCompletedUid(null)
        setPretestLoadedUid(null)
        setPretestAnswers({})
        setPretestQuestionOrder([])
        setPretestOptionOrders({})
        setActivePretestIndex(0)
        setIsPretestAnswerChecked(false)
        setPretestSubmitted(false)
        setUHPrerequisites(emptyUHPrerequisites)
        setUHProgressError('')
        return
      }

      const pretestCompletion = readPretestCompletion(authUser.uid)
      setPretestCompletedUid(pretestCompletion.completed ? authUser.uid : null)
      setNavigationMessage(pretestCompletion.error ?? '')
      const pretestAttempt = makePretestAttempt(readRandomizedExercise(authUser.uid, 'pretest'))
      setPretestAnswers(pretestAttempt.answers as Record<string, { answer: number; questionVersion: string }>)
      setPretestQuestionOrder(pretestAttempt.questionOrder)
      setPretestOptionOrders(pretestAttempt.optionOrders)
      setActivePretestIndex(pretestAttempt.activeIndex ?? 0)
      setIsPretestAnswerChecked(pretestAttempt.answerChecked === true)
      setPretestSubmitted(pretestAttempt.submitted === true)
      setPretestLoadedUid(authUser.uid)
      const storedProgress = readModule2Progress(authUser.uid)
      setModule2Progress(storedProgress.progress)
      setModule2ProgressError(storedProgress.error ?? '')
      const storedUHProgress = readUHPrerequisites(authUser.uid)
      const savedModule3 = readModule3Progress(authUser.uid)
      const module1Complete = storedUHProgress.value.module1Score !== null
        && storedUHProgress.value.module1Score >= MODULE1_PASS_MARK
      const module2Complete = isModule2Passed(storedProgress.progress)
      const module3Complete = savedModule3.complete
      const nextPrerequisites = {
        ...storedUHProgress.value,
        module1Complete,
        module2Complete,
        module3Complete,
        module3ReadComplete: savedModule3.readConfirmed,
        module3Score: savedModule3.score,
      }
      setUHPrerequisites(nextPrerequisites)
      setUHProgressError(saveUHPrerequisites(authUser.uid, nextPrerequisites) ?? storedUHProgress.error ?? '')
      pushStudentProgress({
        module1Complete,
        module2ReadingComplete: storedProgress.progress.isBacaanSelesai,
        module2Score: storedProgress.progress.skorLatihan,
        module2Passed: module2Complete,
        module3Score: savedModule3.score,
        module3Passed: module3Complete,
      })
      setProgressLoadedUid(authUser.uid)
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [authUser, pushStudentProgress])

  useEffect(() => {
    if (!authUser || pretestLoadedUid !== authUser.uid || pretestQuestionOrder.length === 0) return
    saveRandomizedExercise(authUser.uid, 'pretest', {
      questionOrder: pretestQuestionOrder,
      optionOrders: pretestOptionOrders,
      answers: pretestAnswers,
      activeIndex: activePretestIndex,
      answerChecked: isPretestAnswerChecked,
      submitted: pretestSubmitted,
    })
  }, [authUser, pretestAnswers, pretestLoadedUid, pretestQuestionOrder, pretestOptionOrders, activePretestIndex, isPretestAnswerChecked, pretestSubmitted])

  useEffect(() => {
    if (!authUser || progressLoadedUid !== authUser.uid || currentSlideIndex < 0 || uhPrerequisites.visitedSlides.includes(currentSlideIndex)) return
    const timeoutId = window.setTimeout(() => {
      const visitedSlides = [...uhPrerequisites.visitedSlides, currentSlideIndex]
      const next = {
        ...uhPrerequisites,
        visitedSlides,
      }
      setUHPrerequisites(next)
      setUHProgressError(saveUHPrerequisites(authUser.uid, next) ?? '')
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [authUser, currentSlideIndex, uhPrerequisites, progressLoadedUid])

  useEffect(() => {
    function syncPageWithHash() {
      setCurrentSlideIndex(getSlideIndex(window.location.hash))
      setCurrentPage(getPageType(window.location.pathname, window.location.hash))
      setNavigationMessage('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    window.addEventListener('hashchange', syncPageWithHash)
    window.addEventListener('popstate', syncPageWithHash)
    return () => {
      window.removeEventListener('hashchange', syncPageWithHash)
      window.removeEventListener('popstate', syncPageWithHash)
    }
  }, [])

  const slides = learningSections.flatMap((section) =>
    section.points.map((point, pointIndex) => ({
      section,
      point,
      pointIndex,
    })),
  )
  const currentSlide = currentSlideIndex >= 0 ? slides[currentSlideIndex] : null
  const module2Unlocked = isTeacher || uhPrerequisites.module1Complete
  const module2Passed = isModule2Passed(module2Progress)
  const module3Unlocked = isTeacher || (module2Unlocked && module2Passed)
  const module3Passed = uhPrerequisites.module3Score !== null
    && uhPrerequisites.module3Score >= 85
  const uhAccessAllowed = isTeacher || (module2Unlocked
    && module2Passed
    && uhPrerequisites.module3Complete
    && uhPrerequisites.module3ReadComplete
    && module3Passed)

  function handleModule2ProgressChange(progress: Module2Progress) {
    const nextProgress = { ...progress, isModul2Lulus: isModule2Passed(progress) }
    setModule2Progress(nextProgress)
    const nextPrerequisites = { ...uhPrerequisites, module2Complete: nextProgress.isModul2Lulus }
    setUHPrerequisites(nextPrerequisites)
    if (authUser) {
      setModule2ProgressError(saveModule2Progress(authUser.uid, nextProgress) ?? '')
      setUHProgressError(saveUHPrerequisites(authUser.uid, nextPrerequisites) ?? '')
    }
    pushStudentProgress({
      module2ReadingComplete: nextProgress.isBacaanSelesai,
      module2Score: nextProgress.skorLatihan,
      module2Passed: nextProgress.isModul2Lulus,
    })
  }

  function handleModule1Complete(score: number) {
    if (score < MODULE1_PASS_MARK || uhPrerequisites.module1Complete) return

    const nextPrerequisites = { ...uhPrerequisites, module1Complete: true, module1Score: score }
    setUHPrerequisites(nextPrerequisites)
    if (authUser) setUHProgressError(saveUHPrerequisites(authUser.uid, nextPrerequisites) ?? '')
    pushStudentProgress({ module1Complete: true })
  }

  const updateModule3Progress = useCallback((progress: { score: number | null; readConfirmed: boolean; complete: boolean }) => {
    const passed = progress.score !== null && progress.score >= 85
    const complete = progress.readConfirmed && passed && progress.complete
    const syncKey = `${authUser?.uid ?? ''}:${progress.score ?? 'none'}:${progress.readConfirmed}:${complete}`
    if (lastModule3SyncRef.current === syncKey) return
    lastModule3SyncRef.current = syncKey

    const next = {
      ...uhPrerequisites,
      module3Complete: complete,
      module3ReadComplete: progress.readConfirmed,
      module3Score: progress.score,
    }
    setUHPrerequisites(next)
    if (authUser) setUHProgressError(saveUHPrerequisites(authUser.uid, next) ?? '')
    pushStudentProgress({
      module3Score: progress.score,
      module3Passed: complete,
    })
  }, [authUser, pushStudentProgress, uhPrerequisites])

  async function handleSignOut() {
    if (!firebaseAuth) {
      setLogoutError(firebaseConfigError ?? 'Firebase belum siap dikonfigurasi.')
      return
    }

    setLogoutLoading(true)
    setLogoutError('')
    try {
      await signOut(firebaseAuth)
      window.location.hash = '#login'
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? `Tidak dapat keluar dari akun: ${error.message}`
          : 'Tidak dapat keluar dari akun. Silakan coba lagi.',
      )
    } finally {
      setLogoutLoading(false)
    }
  }

  if (authLoading) {
    return (
      <main className="auth-loading" role="status">
        <span className="auth-loading-mark" aria-hidden="true">⇌</span>
        <p>Memeriksa sesi belajar...</p>
      </main>
    )
  }

  if (authStatusError) {
    return (
      <main className="auth-loading" role="alert">
        <span className="auth-loading-mark" aria-hidden="true">!</span>
        <p>{authStatusError}</p>
      </main>
    )
  }

  if (authUser && progressLoadedUid !== authUser.uid) {
    return (
      <main className="auth-loading" role="status">
        <span className="auth-loading-mark" aria-hidden="true">⇌</span>
        <p>Memuat progres belajar...</p>
      </main>
    )
  }

  if (!authUser) {
    return (
      <AuthPage
        mode={getAuthPageMode(window.location.hash) ?? 'login'}
        onAuthenticated={() => {
          if (getAuthPageMode(window.location.hash)) {
            window.location.hash = isTeacherEmail(firebaseAuth?.currentUser?.email)
              ? '#beranda'
              : '#pretest'
          }
        }}
      />
    )
  }

  return (
    <div className="app-shell" id="beranda">
      <header className="topbar">
        <a className="brand" href={currentPage === 'teacher' ? '/#beranda' : '#beranda'} aria-label="EquiLab 11, beranda">
          <span className="brand-mark" aria-hidden="true">⇌</span>
          <span className="brand-name">EquiLab <b>11</b></span>
        </a>
        <button
          className={`nav-toggle${mobileNavOpen ? ' is-open' : ''}`}
          type="button"
          aria-label={mobileNavOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={mobileNavOpen}
          aria-controls="main-nav"
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav id="main-nav" className={`main-nav${mobileNavOpen ? ' is-open' : ''}`} aria-label="Navigasi utama" onClick={navigateMainNav}>
          <a className={`nav-link${!currentSlide && currentPage === 'home' ? ' active' : ''}`} href="#beranda">Beranda</a>
          <a className={`nav-link${currentPage === 'pretest' ? ' active' : ''}`} href="#pretest">Pretest</a>
          <a className={`nav-link${currentPage === 'roadmap' ? ' active' : ''}`} href="#rencana-belajar">Rencana Belajar</a>
          <a
            className={`nav-link${currentPage === 'module1' || currentPage === 'sections' || currentSlide ? ' active' : ''}${module1Unlocked ? '' : ' nav-link-locked'}`}
            href="#modul-1"
            aria-disabled={!module1Unlocked}
            title={module1Unlocked ? 'Modul 1' : module1LockedMessage}
          >
            Modul 1{module1Unlocked ? '' : ' 🔒'}
          </a>
          <a
            className={`nav-link${currentPage === 'module2' ? ' active' : ''}${module2Unlocked ? '' : ' nav-link-locked'}`}
            href="#modul-2"
            aria-disabled={!module2Unlocked}
            title={module2Unlocked ? 'Modul 2' : module2LockedMessage}
          >
            Modul 2{module2Unlocked ? '' : ' 🔒'}
          </a>
          <a
            className={`nav-link${currentPage === 'module3' ? ' active' : ''}${module3Unlocked ? '' : ' nav-link-locked'}`}
            href="#modul-3"
            aria-disabled={!module3Unlocked}
            title={module3Unlocked ? 'Modul 3' : module3LockedMessage}
          >
            Modul 3{module3Unlocked ? '' : ' 🔒'}
          </a>
          <a className={`nav-link${currentPage === 'uh' ? ' active' : ''}${uhAccessAllowed ? '' : ' nav-link-locked'}`} href="#uh" aria-label={uhAccessAllowed ? 'Ulangan Harian' : 'Ulangan Harian, terkunci'} title={uhAccessAllowed ? 'Ulangan Harian' : 'Selesaikan seluruh bacaan Modul 1–3 dan raih minimal 85% pada latihan Modul 2 dan 3'}>
            UH{uhAccessAllowed ? '' : ' 🔒'}
          </a>
          {isTeacher && (
            <a className={`nav-link${currentPage === 'teacher' ? ' active' : ''}`} href="/panel-guru">Panel Guru</a>
          )}
        </nav>
        <div className="auth-user-actions">
          <span className="auth-user-email" title={authUser.email ?? undefined}>{authUser.email}</span>
          <button className="auth-logout" type="button" onClick={handleSignOut} disabled={logoutLoading}>
            {logoutLoading ? 'Keluar...' : 'Keluar'}
          </button>
        </div>
      </header>
      {logoutError && <p className="auth-message auth-message-error auth-session-error" role="alert">{logoutError}</p>}
      {uhProgressError && <p className="auth-message auth-message-error" role="alert">{uhProgressError}</p>}
      {studentProgressSyncError && <p className="auth-message auth-message-error" role="alert">{studentProgressSyncError}</p>}
      {navigationMessage && <p className="auth-message auth-message-error" role="alert">{navigationMessage}</p>}

      {!module1Unlocked && (currentSlide !== null || currentPage === 'module1' || currentPage === 'sections') ? (
        <main className="module-access-locked" role="alert">
          <span aria-hidden="true">🔒</span><h1>Modul 1 terkunci</h1><p>{module1LockedMessage}</p>
          <a className="button button-primary" href="#pretest">Kerjakan Pretest</a>
        </main>
      ) : currentSlide ? (
        <main className="lesson-page" aria-labelledby="lesson-title">
          <div className="lesson-breadcrumb">
            <a href="#modul-1">Modul 1</a><span aria-hidden="true">/</span><span>{currentSlide.section.number}</span><span aria-hidden="true">/</span><span>Slide {currentSlide.pointIndex + 1}</span>
          </div>
          <div className="lesson-progress-row">
            <span>FENOMENA REAKSI KESETIMBANGAN</span>
            <span>Slide {currentSlideIndex + 1} dari {slides.length}</span>
          </div>
          <div className="lesson-progress" role="progressbar" aria-label="Progres materi Modul 1" aria-valuemin={0} aria-valuemax={slides.length} aria-valuenow={currentSlideIndex + 1}>
            <span style={{ width: `${((currentSlideIndex + 1) / slides.length) * 100}%` }} />
          </div>
          <section className="lesson-content" aria-live="polite">
            <div className="slide-heading">
              <span className="lesson-number">{currentSlide.section.number}</span>
              <p className="section-kicker">BAGIAN {currentSlide.section.number} <span className="kicker-line" /></p>
              <h1 id="lesson-title">{currentSlide.section.title}</h1>
              <p className="lesson-introduction">{currentSlide.section.introduction}</p>
            </div>
            <article className="lesson-point">
              <div className="lesson-point-heading"><span>{String(currentSlide.pointIndex + 1).padStart(2, '0')}</span><h2>{currentSlide.point.title}</h2></div>
              <p>{currentSlide.point.text}</p>
              <div className="lesson-formula">{currentSlide.point.formula}</div>
            </article>
            <aside className="lesson-takeaway">
              <span className="takeaway-mark" aria-hidden="true">!</span>
              <div><b>INTI BAGIAN INI</b><p>{currentSlide.section.takeaway}</p></div>
            </aside>
          </section>
          <nav className="lesson-pagination" aria-label="Navigasi slide materi">
            {currentSlideIndex > 0 ? (
              <a className="page-nav-button page-nav-previous" href={getSlideHref(slides[currentSlideIndex - 1])}>
                <span aria-hidden="true">←</span><span><small>SLIDE SEBELUMNYA</small><b>{slides[currentSlideIndex - 1].point.title}</b></span>
              </a>
            ) : (
              <a className="page-nav-button page-nav-previous" href="#modul-1">
                <span aria-hidden="true">←</span><span><small>KEMBALI KE</small><b>Beranda Modul 1</b></span>
              </a>
            )}
            {currentSlideIndex < slides.length - 1 ? (
              <a className="page-nav-button page-nav-next" href={getSlideHref(slides[currentSlideIndex + 1])}>
                <span><small>SLIDE BERIKUTNYA</small><b>{slides[currentSlideIndex + 1].point.title}</b></span><span aria-hidden="true">→</span>
              </a>
            ) : (
              <a className="page-nav-button page-nav-next" href="#modul-1">
                <span><small>SELESAI MEMBACA</small><b>Kembali ke beranda Modul 1</b></span><span aria-hidden="true">→</span>
              </a>
            )}
          </nav>
        </main>
      ) : currentPage === 'module1' ? (
        <Module1Page key={authUser.uid} uid={authUser.uid} isTeacher={isTeacher} onComplete={handleModule1Complete} />
      ) : currentPage === 'module2' ? (
        module2Unlocked ? (
          <Module2Page key={authUser.uid} uid={authUser.uid} isTeacher={isTeacher} progress={module2Progress} progressError={module2ProgressError} onProgressChange={handleModule2ProgressChange} />
        ) : (
          <main className="module-access-locked" role="alert">
            <span aria-hidden="true">🔒</span><h1>Modul 2 terkunci</h1><p>{module2LockedMessage}</p>
            <a className="button button-primary" href="#modul-1">Buka Modul 1</a>
          </main>
        )
      ) : currentPage === 'uh' ? (
        <UHPage
          uid={authUser.uid}
          email={authUser.email ?? ''}
          isTeacher={isTeacher}
          accessAllowed={uhAccessAllowed}
          prerequisites={{
            module1: uhPrerequisites.module1Complete,
            module2Reading: module2Progress.isBacaanSelesai,
            module2Passed,
            module2Score: module2Progress.skorLatihan,
            module3Reading: uhPrerequisites.module3ReadComplete,
            module3Passed,
            module3Score: uhPrerequisites.module3Score,
          }}
        />
      ) : currentPage === 'module3' ? (
        module3Unlocked ? (
          <Module3Page isTeacher={isTeacher} userId={authUser.uid} onProgressChange={updateModule3Progress} />
        ) : (
          <main className="module-access-locked" role="alert">
            <span aria-hidden="true">🔒</span><h1>Modul 3 terkunci</h1><p>{module3LockedMessage}</p>
            <a className="button button-primary" href="#modul-2">Buka Modul 2</a>
          </main>
        )
      ) : currentPage === 'teacher' ? (
        <TeacherPanelPage />
      ) : currentPage === 'sections' ? (
        <main className="section-menu-page" id="bagian-belajar">
          <div className="page-heading">
            <a className="back-link" href="#beranda"><span aria-hidden="true">←</span> Beranda</a>
            <div className="section-kicker">PERTEMUAN 1 <span className="kicker-line" /></div>
            <h1>Bagian belajar <span>Modul 1</span></h1>
            <p>Pilih satu bagian untuk membukanya sebagai halaman belajar. Gunakan tombol slide untuk melanjutkan materi.</p>
          </div>
          <div className="learning-grid">
            {learningSections.map((section) => (
              <a className="learning-card" key={section.number} href={`#materi/${section.slug}/1`} aria-label={`Buka bagian ${section.number}: ${section.title}`}>
                <div className="learning-card-top"><span className="learning-number">{section.number}</span><span className="learning-label">{section.label}</span></div>
                <h2>{section.title}</h2>
                <p>{section.description}</p>
                <div className="learning-formula">{section.formula}</div>
                <span className="learning-card-link">Buka bagian <span aria-hidden="true">→</span></span>
              </a>
            ))}
          </div>
        </main>
      ) : currentPage === 'roadmap' ? (
        <main className="roadmap-page" id="rencana-belajar">
          <div className="page-heading">
            <a className="back-link" href="#beranda"><span aria-hidden="true">←</span> Beranda</a>
            <div className="section-kicker">PETA BELAJAR <span className="kicker-line" /></div>
            <h1>Tiga topik <span>kesetimbangan.</span></h1>
            <p>Mulai dari konsep kesetimbangan, lanjutkan ke hukumnya, lalu pelajari bagaimana posisinya dapat bergeser.</p>
          </div>
          <div className="roadmap-grid">
            {futureModules.map((module) => {
              const isModule1Locked = module.number === '01' && !module1Unlocked
              const isModule2Locked = module.number === '02' && !module2Unlocked
              const isModule3Locked = module.number === '03' && !module3Unlocked
              const isLocked = isModule1Locked || isModule2Locked || isModule3Locked
              const lockMessage = isModule1Locked
                ? module1LockedMessage
                : isModule2Locked ? module2LockedMessage : module3LockedMessage
              const href = isLocked ? undefined : module.href
              return href ? (
                <a className="roadmap-card roadmap-card-link" href={href} key={module.number}>
                  <div className="roadmap-card-top"><span className="roadmap-number">{module.number}</span><span className="availability available"><i aria-hidden="true" /> SIAP DIPELAJARI</span></div>
                  <h2>{module.title}</h2>
                  <p>{module.detail}</p>
                </a>
              ) : isLocked ? (
                <article className="roadmap-card roadmap-card-locked" key={module.number}>
                  <div className="roadmap-card-top"><span className="roadmap-number">{module.number}</span><span className="availability unavailable">TERKUNCI 🔒</span></div>
                  <h2>{module.title}</h2>
                  <p>{lockMessage}</p>
                  <button
                    className="roadmap-locked-action"
                    type="button"
                    onClick={() => {
                      if (isModule1Locked) {
                        window.location.hash = '#pretest'
                        return
                      }
                      setNavigationMessage(lockMessage)
                    }}
                  >
                    {isModule1Locked ? 'Kerjakan Pretest' : 'Lihat syarat'}
                  </button>
                </article>
              ) : (
                <article className="roadmap-card" key={module.number} aria-label={`${module.title}, belum tersedia`}>
                  <div className="roadmap-card-top"><span className="roadmap-number">{module.number}</span><span className="availability unavailable">BELUM TERSEDIA</span></div>
                  <h2>{module.title}</h2>
                  <p>{module.detail}</p>
                </article>
              )
            })}
          </div>
        </main>
      ) : currentPage === 'pretest' ? (
        <main className="pretest-page" id="pretest">
          <div className="page-heading pretest-heading">
            <a className="back-link" href="#beranda"><span aria-hidden="true">←</span> Beranda</a>
            <div className="section-kicker">CEK PEMAHAMAN AWAL <span className="kicker-line" /></div>
            <h1>Pretest <span>Kesetimbangan Kimia</span></h1>
            <p>Jawab satu per satu untuk memetakan pemahaman awalmu.</p>
          </div>

          {pretestSubmitted && (
            <section className="pretest-result" aria-labelledby="pretest-result-title">
              <div className="pretest-result-summary" role="status">
                <b id="pretest-result-title">Hasil pretest</b>
                <span>
                  {pretestQuestions.filter((question) => pretestAnswers[question.id]?.answer === question.answer).length}
                  {' '}dari {pretestQuestions.length} jawaban benar
                </span>
              </div>
              <button
                type="button"
                className="button button-primary reset-pretest"
                onClick={() => {
                  clearRandomizedExercise(authUser.uid, 'pretest')
                  const newAttempt = makePretestAttempt(null)
                  setPretestAnswers(newAttempt.answers as Record<string, { answer: number; questionVersion: string }>)
                  setPretestQuestionOrder(newAttempt.questionOrder)
                  setPretestOptionOrders(newAttempt.optionOrders)
                  setActivePretestIndex(0)
                  setIsPretestAnswerChecked(false)
                  setPretestSubmitted(false)
                }}
              >
                Ulangi
              </button>
            </section>
          )}

          {pretestSubmitted ? (
            <section className="pretest-review" aria-label="Rangkuman jawaban dan pembahasan">
              {pretestQuestionOrder.map((questionId, questionIndex) => {
                const question = pretestQuestions.find((item) => item.id === questionId)
                if (!question) return null
                const studentAnswer = pretestAnswers[question.id]?.answer
                const isCorrect = studentAnswer === question.answer
                const studentAnswerText = studentAnswer === undefined
                  ? 'Belum dijawab'
                  : `${String.fromCharCode(65 + (pretestOptionOrders[question.id]?.indexOf(String(studentAnswer)) ?? studentAnswer))}. ${question.options[studentAnswer]}`

                return (
                  <article
                    className="pretest-review-question"
                    data-question-version={question.questionVersion}
                    key={question.id}
                  >
                    <div className="pretest-review-heading">
                      <span className="question-number">{questionIndex + 1}</span>
                      <span className={`pretest-status ${isCorrect ? 'pretest-status-correct' : 'pretest-status-incorrect'}`}>
                        {isCorrect ? 'Benar' : 'Belum tepat'}
                      </span>
                    </div>
                    <h2>{question.question}</h2>
                    <dl className="pretest-review-answers">
                      <div>
                        <dt>Jawabanmu</dt>
                        <dd>{studentAnswerText}</dd>
                      </div>
                      <div>
                        <dt>Jawaban benar</dt>
                        <dd>
                          {String.fromCharCode(65 + (pretestOptionOrders[question.id]?.indexOf(String(question.answer)) ?? question.answer))}. {question.options[question.answer]}
                          {isTeacher && <span className="teacher-option-mark"> ✓ Kunci Jawaban</span>}
                        </dd>
                      </div>
                    </dl>
                    {isTeacher && (
                      <aside className="teacher-answer-key">
                        <b>Kunci Jawaban Guru</b>
                        <p><strong>{String.fromCharCode(65 + (pretestOptionOrders[question.id]?.indexOf(String(question.answer)) ?? question.answer))}.</strong> {question.options[question.answer]}</p>
                        <p><strong>Pembahasan:</strong> {question.explanation}</p>
                      </aside>
                    )}
                    <p className="answer-explanation"><b>Pembahasan</b>{question.explanation}</p>
                  </article>
                )
              })}
            </section>
          ) : (
            <section className="pretest-questions" aria-label="Soal pretest">
              {pretestQuestions.find((item) => item.id === pretestQuestionOrder[activePretestIndex]) && (() => {
                const question = pretestQuestions.find((item) => item.id === pretestQuestionOrder[activePretestIndex])!
                const selectedAnswer = pretestAnswers[question.id]?.answer
                const isCorrect = selectedAnswer === question.answer
                const optionOrder = pretestOptionOrders[question.id] ?? question.options.map((_, index) => String(index))

                return (
                  <fieldset
                    className="pretest-question"
                    data-question-version={question.questionVersion}
                    disabled={isPretestAnswerChecked}
                    key={question.id}
                  >
                    <legend>
                      <span className="question-progress">Soal {activePretestIndex + 1} dari {pretestQuestions.length}</span>
                      <span>{question.question}</span>
                    </legend>
                    <div className="answer-options">
                      {optionOrder.map((optionId, position) => {
                        const optionIndex = Number(optionId)
                        const option = question.options[optionIndex]
                        return <label className={`answer-option${isTeacher && optionIndex === question.answer ? ' teacher-correct-option' : ''}`} key={optionId}>
                          <input
                            className="answer-radio"
                            type="radio"
                            name={`answer-${question.id}`}
                            value={optionIndex}
                            checked={selectedAnswer === optionIndex}
                            onChange={() => setPretestAnswers((answers) => ({
                              ...answers,
                              [question.id]: {
                                answer: optionIndex,
                                questionVersion: question.questionVersion,
                              },
                            }))}
                          />
                          <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + position)}</span>
                          <span className="answer-option-text">{option}</span>
                          {isTeacher && optionIndex === question.answer && <span className="teacher-option-mark">✓ Kunci Jawaban</span>}
                        </label>
                      })}
                    </div>

                    {isTeacher && (
                      <aside className="teacher-answer-key">
                        <b>Kunci Jawaban Guru</b>
                        <p><strong>{String.fromCharCode(65 + optionOrder.indexOf(String(question.answer)))}.</strong> {question.options[question.answer]}</p>
                        <p><strong>Pembahasan:</strong> {question.explanation}</p>
                      </aside>
                    )}

                    {isPretestAnswerChecked && selectedAnswer !== undefined && (
                      <div className={`pretest-feedback ${isCorrect ? 'pretest-feedback-correct' : 'pretest-feedback-incorrect'}`} role="status" aria-live="polite">
                        <b>{isCorrect ? 'Benar' : 'Belum tepat'}</b>
                        <p><strong>Jawabanmu:</strong> {String.fromCharCode(65 + optionOrder.indexOf(String(selectedAnswer)))}. {question.options[selectedAnswer]}</p>
                        <p><strong>Jawaban benar:</strong> {String.fromCharCode(65 + optionOrder.indexOf(String(question.answer)))}. {question.options[question.answer]}</p>
                        <p className="answer-explanation"><strong>Pembahasan:</strong> {question.explanation}</p>
                      </div>
                    )}
                  </fieldset>
                )
              })()}

              {!isPretestAnswerChecked ? (
                <button
                  className="button button-primary submit-pretest"
                  type="button"
                  disabled={pretestAnswers[pretestQuestionOrder[activePretestIndex]] === undefined}
                  onClick={() => setIsPretestAnswerChecked(true)}
                >
                  Periksa jawaban <span aria-hidden="true">→</span>
                </button>
              ) : (
                <button
                  className="button button-primary submit-pretest"
                  type="button"
                  onClick={() => {
                    if (activePretestIndex === pretestQuestions.length - 1) {
                      setPretestSubmitted(true)
                      const saveError = savePretestCompletion(authUser.uid)
                      setPretestCompletedUid(authUser.uid)
                      if (saveError) setNavigationMessage(saveError)
                      if (!isTeacher) window.location.hash = '#beranda'
                    } else {
                      setActivePretestIndex((index) => index + 1)
                      setIsPretestAnswerChecked(false)
                    }
                  }}
                >
                  {activePretestIndex === pretestQuestions.length - 1 ? 'Lihat hasil' : 'Soal berikutnya'}
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </section>
          )}
        </main>
      ) : (
      <main>
        <section className="hero-section" aria-labelledby="hero-title">
          <svg className="molecular-background" viewBox="0 0 1200 520" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <g className="molecule molecule-drift-one">
              <path d="M72 99 111 75 153 94 174 133 145 167 103 155 72 99Z M111 75 119 39 M174 133 209 148" />
              <circle className="atom" cx="72" cy="99" r="4" /><circle className="atom atom-gold" cx="111" cy="75" r="5" />
              <circle className="atom" cx="153" cy="94" r="3.5" /><circle className="atom" cx="174" cy="133" r="4.5" />
              <circle className="atom atom-gold" cx="145" cy="167" r="3" /><circle className="atom" cx="103" cy="155" r="4" />
              <circle className="atom" cx="119" cy="39" r="2.5" /><circle className="atom atom-gold" cx="209" cy="148" r="2.5" />
            </g>
            <g className="molecule molecule-drift-two">
              <path d="M958 73 1000 91 1022 130 1066 139 1080 179 1044 204 1000 188 977 151 1022 130 M1066 139 1103 113" />
              <circle className="atom atom-gold" cx="958" cy="73" r="4" /><circle className="atom" cx="1000" cy="91" r="3" />
              <circle className="atom" cx="1022" cy="130" r="5" /><circle className="atom atom-gold" cx="1066" cy="139" r="3.5" />
              <circle className="atom" cx="1080" cy="179" r="4" /><circle className="atom" cx="1044" cy="204" r="2.5" />
              <circle className="atom atom-gold" cx="1000" cy="188" r="4" /><circle className="atom" cx="977" cy="151" r="3" />
              <circle className="atom" cx="1103" cy="113" r="2.5" />
            </g>
            <g className="molecule molecule-drift-three mobile-sparse">
              <path d="M104 373 143 351 181 370 196 408 168 439 127 429 104 373Z M143 351 152 318 M196 408 232 423" />
              <circle className="atom" cx="104" cy="373" r="3.5" /><circle className="atom atom-gold" cx="143" cy="351" r="4.5" />
              <circle className="atom" cx="181" cy="370" r="3" /><circle className="atom" cx="196" cy="408" r="4" />
              <circle className="atom atom-gold" cx="168" cy="439" r="3" /><circle className="atom" cx="127" cy="429" r="3.5" />
              <circle className="atom" cx="152" cy="318" r="2.5" /><circle className="atom atom-gold" cx="232" cy="423" r="2.5" />
            </g>
            <g className="molecule molecule-drift-four mobile-sparse">
              <path d="M952 364 990 344 1028 365 1044 402 1016 434 976 425 952 364Z M990 344 1000 311 M1044 402 1080 415" />
              <circle className="atom atom-gold" cx="952" cy="364" r="4" /><circle className="atom" cx="990" cy="344" r="3" />
              <circle className="atom" cx="1028" cy="365" r="4.5" /><circle className="atom atom-gold" cx="1044" cy="402" r="3" />
              <circle className="atom" cx="1016" cy="434" r="3.5" /><circle className="atom" cx="976" cy="425" r="2.5" />
              <circle className="atom" cx="1000" cy="311" r="2.5" /><circle className="atom atom-gold" cx="1080" cy="415" r="2.5" />
            </g>
            <circle className="background-particle particle-one" cx="280" cy="91" r="2" />
            <circle className="background-particle particle-two" cx="865" cy="262" r="2.5" />
            <circle className="background-particle particle-three" cx="325" cy="455" r="1.8" />
            <circle className="background-particle particle-four mobile-sparse" cx="830" cy="448" r="2" />
          </svg>
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> LEMBAR BELAJAR KIMIA <span className="eyebrow-line" /> KELAS XI</div>
            <h1 id="hero-title">KESETIMBANGAN:<br /><span>DIAM TERLIHAT,</span><br />TERUS BEREAKSI.</h1>
            <p className="hero-audience">Untuk siswa kelas XI SMA yang sedang mempelajari kesetimbangan kimia.</p>
            <p className="hero-description">
              Amati bagaimana reaksi maju dan balik berlangsung bersamaan. Mulai dari mengenali jenis reaksi hingga memahami mengapa konsentrasi tetap bukan berarti reaksi berhenti.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#modul-1">Mulai Belajar <span aria-hidden="true">→</span></a>
              <a className="text-link" href="#pretest">Kerjakan pretest <span aria-hidden="true">↗</span></a>
              <a className="text-link" href="#bagian-belajar">Lihat bagian belajar <span aria-hidden="true">↓</span></a>
            </div>
          </div>

          <div className="hero-artwork">
            <span className="hero-floating-label hero-label-forward"><i aria-hidden="true" /> Reaksi maju</span>
            <aside className="formula-sheet" aria-label="Catatan konsep mol pada persamaan reaksi">
              <div className="sheet-heading">
                <span className="sheet-icon" aria-hidden="true">⇌</span>
                <span><b>CATATAN LAB</b><small>Reaksi pembentukan amonia</small></span>
                <span className="sheet-index">01 / 04</span>
              </div>
              <div className="sheet-equation" aria-label="N dua gas ditambah tiga H dua gas setimbang dengan dua NH tiga gas">
                <span>
                  N<sub>2</sub>(g) + 3H<sub>2</sub>(g) <span className="equation-arrow">⇌</span> 2NH<sub>3</sub>(g)
                </span>
              </div>
              <div className="sheet-divider" />
              <div className="mol-note">
                <span className="mol-mark">mol</span>
                <div>
                  <b>Koefisien menunjukkan perbandingan mol</b>
                  <p>1 mol N<sub>2</sub> bereaksi dengan 3 mol H<sub>2</sub> membentuk 2 mol NH<sub>3</sub>.</p>
                </div>
              </div>
            </aside>
            <span className="hero-floating-label hero-label-reverse"><i aria-hidden="true" /> Reaksi balik</span>
          </div>
        </section>

        <section className="feature-section" aria-labelledby="feature-title">
          <div className="feature-intro">
            <p className="section-kicker">BELAJAR KIMIA LEBIH TERARAH <span className="kicker-line" /></p>
            <h2 id="feature-title">Konsep sulit, dijelaskan <span>selangkah demi selangkah.</span></h2>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-icon feature-icon-violet" aria-hidden="true">▤</span>
              <h3>Materi terstruktur</h3>
              <p>Pelajari konsep dari dasar hingga penerapan, dengan urutan yang mudah diikuti.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon feature-icon-yellow" aria-hidden="true">⇌</span>
              <h3>Visual konsep kimia</h3>
              <p>Gunakan persamaan dan ilustrasi untuk memahami apa yang terjadi di dalam reaksi.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon feature-icon-coral" aria-hidden="true">✓</span>
              <h3>Latihan dengan umpan balik</h3>
              <p>Uji pemahaman, lihat pembahasan, dan kenali bagian yang perlu dipelajari lagi.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon feature-icon-blue" aria-hidden="true">↗</span>
              <h3>Progres yang jelas</h3>
              <p>Pantau penyelesaian materi dan ketahui langkah belajar yang bisa diambil berikutnya.</p>
            </article>
          </div>
        </section>

        <section className="module-section" id="modul-1" aria-labelledby="module-title">
          <div className="section-heading">
            <div>
              <div className="section-kicker">MATERI YANG TERSEDIA <span className="kicker-line" /></div>
              <h2 id="module-title">Jelajahi <span>materi belajar.</span></h2>
              <p>Pilih materi sesuai progresmu. Setiap modul membantumu memahami satu bagian kesetimbangan kimia.</p>
            </div>
            <span className="availability available"><i aria-hidden="true" /> SIAP DIPELAJARI</span>
          </div>

          <div className="module-catalog-grid">
          <article className={`module-card module1-home-card${module1Unlocked ? '' : ' is-locked'}`}>
            <div className="module-number" aria-hidden="true">01{module1Unlocked ? '' : ' 🔒'}</div>
            <div className="module-content">
              <div className="module-meta"><span>MODUL 1</span><span className="meta-separator">·</span><span>KONSEP KESETIMBANGAN</span></div>
              <h3>Konsep Kesetimbangan</h3>
              <p>
                Kenali reaksi bolak-balik dan keadaan dinamisnya. Perhatikan bahwa pada kesetimbangan, laju reaksi sama sementara konsentrasi tiap zat relatif tetap—nilainya tidak harus sama.
              </p>
              {module1Unlocked ? (
                <>
                  <a className="button button-module" href="#modul-1">Mulai Belajar <span aria-hidden="true">→</span></a>
                  <a className="module-sections-link" href="#bagian-belajar">Lihat semua bagian <span aria-hidden="true">→</span></a>
                </>
              ) : (
                <a className="button button-module" href="#pretest">🔒 Kerjakan Pretest untuk membuka</a>
              )}
            </div>
            <div className="module-equation" aria-label="A gas setimbang dengan B gas">
              <span>A<sub>(g)</sub></span><b>⇌</b><span>B<sub>(g)</sub></span>
              <small>REAKSI BOLAK-BALIK</small>
            </div>
          </article>

          <article className={`module-card module2-home-card${module2Unlocked ? '' : ' is-locked'}`}>
            <div className="module-number" aria-hidden="true">02{module2Unlocked ? '' : ' 🔒'}</div>
            <div className="module-content">
              <div className="module-meta"><span>MODUL 2</span><span className="meta-separator">·</span><span>HUKUM KESETIMBANGAN</span></div>
              <h3>Hukum Kesetimbangan</h3>
              <p>
                Menuliskan dan menghitung Kc dan Kp, menghubungkan Kc dan Kp, serta menafsirkan nilai K.
              </p>
              {module2Unlocked ? (
                <a className="button button-module" href="#modul-2">Mulai Belajar <span aria-hidden="true">→</span></a>
              ) : (
                <button className="button button-module home-module-locked" type="button" onClick={() => setNavigationMessage(module2LockedMessage)} title={module2LockedMessage}>
                  🔒 Modul 2 terkunci
                </button>
              )}
            </div>
            <div className="module-equation" aria-label="Kp sama dengan Kc dikali RT pangkat delta n">
              <span>Kp = Kc (RT)<sup>Δn</sup></span>
              <small>{module2Unlocked ? 'TETAPAN KESETIMBANGAN' : 'SELESAIKAN MODUL 1'}</small>
            </div>
          </article>

          <article className={`module-card module3-home-card${module3Unlocked ? '' : ' is-locked'}`}>
            <div className="module-number" aria-hidden="true">03{module3Unlocked ? '' : ' 🔒'}</div>
            <div className="module-content">
              <div className="module-meta"><span>MODUL 3</span><span className="meta-separator">·</span><span>PERGESERAN KESETIMBANGAN</span></div>
              <h3>Pergeseran Kesetimbangan</h3>
              <p>Pelajari asas Le Chatelier melalui bacaan, simulasi interaktif, dan kegiatan LKPD.</p>
              {module3Unlocked ? (
                <a className="button button-module" href="#modul-3">Mulai Belajar <span aria-hidden="true">→</span></a>
              ) : (
                <button className="button button-module home-module-locked" type="button" onClick={() => setNavigationMessage(module3LockedMessage)} title={module3LockedMessage}>
                  <span aria-hidden="true">🔒</span> Modul 3 terkunci
                </button>
              )}
            </div>
            <div className="module-equation" aria-label={module3Unlocked ? 'Modul 3 siap dipelajari' : 'Modul 3 terkunci hingga syarat Modul 2 terpenuhi'}>
              <span>{module3Unlocked ? 'N₂ + 3H₂ ⇌ 2NH₃' : '🔒 Modul 3'}</span>
              <small>{module3Unlocked ? 'SIAP DIPELAJARI' : 'SELESAIKAN MODUL 2 ≥85%'}</small>
            </div>
          </article>

          <article className={`module-card uh-home-card${uhAccessAllowed ? '' : ' is-locked'}`}>
            <div className="module-number" aria-hidden="true">UH</div>
            <div className="module-content">
              <div className="module-meta"><span>ULANGAN HARIAN</span><span className="meta-separator">·</span><span>KESETIMBANGAN KIMIA</span></div>
              <h3>Ulangan Harian (UH)</h3>
              <p>Ujian teracak 60 menit tentang kesetimbangan kimia, tetapan, data konsentrasi, dan perhitungan MRS.</p>
              <a className="button button-module" href="#uh">{uhAccessAllowed ? 'Mulai Ulangan' : 'Lihat syarat UH 🔒'} <span aria-hidden="true">→</span></a>
            </div>
            <div className="module-equation" aria-label={uhAccessAllowed ? 'Ulangan Harian siap dikerjakan' : 'Ulangan Harian terkunci sampai tiga modul lulus'}>
              <span>{uhAccessAllowed ? 'A · B · C · D' : '🔒 Modul 1–3'}</span>
              <small>{uhAccessAllowed ? 'SIAP DIKERJAKAN' : 'WAJIB LULUS'}</small>
            </div>
          </article>
          </div>
        </section>

        <section className="learning-journey" aria-labelledby="journey-title">
          <div className="journey-copy">
            <p className="section-kicker">ALUR BELAJAR <span className="kicker-line" /></p>
            <h2 id="journey-title">Dari memahami konsep hingga siap <span>mengerjakan soal.</span></h2>
            <p>Belajar dengan urutan yang jelas membuat setiap tahap terasa lebih ringan. Kamu bisa kembali ke materi kapan saja untuk menguatkan pemahaman.</p>
            <a className="button button-primary" href="#bagian-belajar">Lihat bagian Modul 1 <span aria-hidden="true">→</span></a>
          </div>
          <ol className="journey-steps">
            <li><span className="journey-step-number">01</span><div><h3>Kenali konsepnya</h3><p>Mulai dari bacaan ringkas dan contoh persamaan reaksi.</p></div></li>
            <li><span className="journey-step-number">02</span><div><h3>Coba latihan</h3><p>Terapkan pemahaman melalui pertanyaan dan aktivitas.</p></div></li>
            <li><span className="journey-step-number">03</span><div><h3>Lihat progresmu</h3><p>Selesaikan tahap belajar berikutnya sesuai hasil latihan.</p></div></li>
          </ol>
        </section>

        <section className="home-cta" aria-labelledby="home-cta-title">
          <span className="cta-decoration cta-decoration-one" aria-hidden="true">✳</span>
          <span className="cta-decoration cta-decoration-two" aria-hidden="true">✦</span>
          <div>
            <p className="section-kicker">SIAP MULAI? <span className="kicker-line" /></p>
            <h2 id="home-cta-title">Satu konsep hari ini, lebih dekat ke paham.</h2>
            <p>Pilih langkah berikutnya dan lanjutkan perjalanan belajarmu di EquiLab.</p>
          </div>
          <a className="button button-primary" href="#pretest">Lanjutkan belajar <span aria-hidden="true">→</span></a>
        </section>
      </main>
      )}

      {!currentSlide && <footer className="footer">
        <a className="brand footer-brand" href="#beranda"><span className="brand-mark" aria-hidden="true">⇌</span><span className="brand-name">EquiLab <b>11</b></span></a>
        <span>Belajar kesetimbangan kimia, satu konsep dalam satu waktu.</span>
        <span>© 2026 EquiLab</span>
      </footer>}
    </div>
  )
}

function getSlideIndex(hash: string) {
  const match = hash.match(/^#materi\/(1-[1-4])(?:\/(\d+))?$/)
  if (!match) return -1
  const sectionIndex = learningSections.findIndex((section) => section.slug === match[1])
  const pointIndex = Number(match[2] ?? '1') - 1
  const section = learningSections[sectionIndex]
  if (!section || pointIndex < 0 || pointIndex >= section.points.length) return -1
  return learningSections
    .slice(0, sectionIndex)
    .reduce((slideCount, previousSection) => slideCount + previousSection.points.length, 0) +
    pointIndex
}

function getSlideHref(slide: { section: (typeof learningSections)[number]; pointIndex: number }) {
  return `#materi/${slide.section.slug}/${slide.pointIndex + 1}`
}

function getPageType(pathname: string, hash: string): 'home' | 'sections' | 'roadmap' | 'pretest' | 'module1' | 'module2' | 'module3' | 'uh' | 'teacher' {
  if (pathname === '/panel-guru' || hash === '#panel-guru' || hash === '#/panel-guru') return 'teacher'
  if (hash === '#modul-1' || /^#modul1-bagian-(?:[1-5]|1-[1-5])$/.test(hash)) return 'module1'
  if (hash === '#bagian-belajar') return 'sections'
  if (hash === '#rencana-belajar') return 'roadmap'
  if (hash === '#pretest') return 'pretest'
  if (hash === '#modul-2') return 'module2'
  if (hash === '#modul-3') return 'module3'
  if (hash === '#ulangan-harian') return 'uh'
  if (hash === '#uh') return 'uh'
  return 'home'
}

function getAuthPageMode(hash: string) {
  if (hash === '#register') return 'register'
  if (hash === '#forgot-password') return 'forgot-password'
  if (hash === '#login' || !hash) return 'login'
  return null
}

function pretestStorageKey(userId: string) {
  return `equilab:pretest-complete:${encodeURIComponent(userId)}`
}

function readPretestCompletion(userId: string): { completed: boolean; error: string | null } {
  try {
    return {
      completed: localStorage.getItem(pretestStorageKey(userId)) === 'true',
      error: null,
    }
  } catch (error) {
    return {
      completed: false,
      error: error instanceof Error
        ? `Status Pretest tidak dapat dibaca: ${error.message}`
        : 'Status Pretest tidak dapat dibaca.',
    }
  }
}

function savePretestCompletion(userId: string): string | null {
  try {
    localStorage.setItem(pretestStorageKey(userId), 'true')
    return null
  } catch (error) {
    return error instanceof Error
      ? `Status Pretest tidak dapat disimpan: ${error.message}`
      : 'Status Pretest tidak dapat disimpan.'
  }
}

export default App
