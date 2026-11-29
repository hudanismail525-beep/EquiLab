export type Module1Question = {
  id: string
  questionVersion: 'v1'
  question: string
  options: { id: string; text: string }[]
  answer: string
  explanation: string
}

export type LegacyLearningSection = {
  number: string
  slug: string
  title: string
  description: string
  formula: string
  label: string
  introduction: string
  points: { title: string; text: string; formula: string }[]
  takeaway: string
}

export const legacyLearningSections: LegacyLearningSection[] = [
  {
    number: '1.1',
    slug: '1-1',
    title: 'Reaksi reversibel dan irreversibel',
    description:
      'Kenali apakah hasil reaksi dapat kembali menjadi zat semula dengan membandingkan arah panah dan contoh peristiwanya.',
    formula: 'A → B  /  A ⇌ B',
    label: 'Mengenali jenis reaksi',
    introduction:
      'Reaksi irreversibel berlangsung satu arah, sedangkan reaksi reversibel dapat berlangsung maju dan balik pada kondisi tertentu.',
    points: [
      {
        title: 'Reaksi irreversibel',
        text: 'Reaktan berubah menjadi produk dan produk tidak kembali menjadi reaktan dalam kondisi yang diamati. Pembakaran kertas dan perkaratan besi merupakan contoh reaksi searah.',
        formula: '2Mg(s) + O₂(g) → 2MgO(s)',
      },
      {
        title: 'Reaksi reversibel',
        text: 'Produk dapat bereaksi kembali membentuk reaktan. Tanda panah dua arah menunjukkan bahwa reaksi maju dan reaksi balik dapat berlangsung.',
        formula: 'N₂O₄(g) ⇌ 2NO₂(g)',
      },
    ],
    takeaway:
      'Panah satu arah (→) menandai reaksi irreversibel, sedangkan panah dua arah (⇌) menandai reaksi reversibel.',
  },
  {
    number: '1.2',
    slug: '1-2',
    title: 'Kesetimbangan dinamis',
    description:
      'Kesetimbangan dinamis tercapai ketika laju reaksi maju sama dengan laju reaksi balik.',
    formula: 'v maju = v balik',
    label: 'Mengamati proses',
    introduction:
      'Dalam reaksi reversibel, produk dapat terbentuk kembali menjadi reaktan. Di dalam sistem tertutup, proses dua arah itu dapat mencapai kesetimbangan.',
    points: [
      {
        title: 'Kedua arah tetap berlangsung',
        text: 'Partikel reaktan terus membentuk produk dan partikel produk terus membentuk reaktan. Kesetimbangan tidak berarti reaksi berhenti.',
        formula: 'reaksi maju ⇌ reaksi balik',
      },
      {
        title: 'Laju sama dan konsentrasi tetap',
        text: 'Pada keadaan setimbang, laju maju sama dengan laju balik sehingga konsentrasi setiap zat relatif tetap. Konsentrasi reaktan dan produk tidak harus sama.',
        formula: 'v maju = v balik  →  konsentrasi tetap',
      },
    ],
    takeaway:
      'Yang sama saat setimbang adalah laju reaksi maju dan balik, bukan konsentrasi reaktan dan produk.',
  },
  {
    number: '1.3',
    slug: '1-3',
    title: 'Sistem tertutup',
    description:
      'Sistem tertutup menjaga zat tetap berada di dalam sistem sehingga reaksi maju dan balik dapat berlangsung.',
    formula: 'tidak ada materi masuk atau keluar',
    label: 'Mengenali sistem',
    introduction:
      'Kesetimbangan dapat dipertahankan jika zat-zat yang bereaksi tidak meninggalkan sistem. Bandingkan air di dalam botol tertutup dengan air yang dipanaskan di wadah terbuka.',
    points: [
      {
        title: 'Materi tidak bertukar dengan lingkungan',
        text: 'Dalam sistem tertutup, tidak ada zat yang masuk atau keluar. Uap air tetap berada di dalam botol dan dapat mengembun kembali menjadi cairan.',
        formula: 'H₂O(l) ⇌ H₂O(g)  (botol tertutup)',
      },
      {
        title: 'Sistem terbuka tidak mempertahankan keadaan yang sama',
        text: 'Pada wadah terbuka, uap air menyebar ke lingkungan. Jumlah air di dalam wadah berkurang sehingga kondisi untuk kesetimbangan tidak terjaga.',
        formula: 'materi dapat berpindah ke lingkungan',
      },
    ],
    takeaway:
      'Sistem tertutup adalah syarat penting: zat tidak boleh keluar atau masuk selama kesetimbangan diamati.',
  },
  {
    number: '1.4',
    slug: '1-4',
    title: 'Kesetimbangan pada tingkat mikroskopis',
    description:
      'Keadaan yang tampak tetap dari luar tetap melibatkan perubahan partikel yang berlangsung terus-menerus.',
    formula: 'makroskopis tetap  ·  mikroskopis dinamis',
    label: 'Melihat tingkat partikel',
    introduction:
      'Warna campuran yang tetap menandakan tidak ada perubahan makroskopis yang terlihat. Namun, pada tingkat partikel, reaksi maju dan balik tetap terjadi.',
    points: [
      {
        title: 'Pengamatan makroskopis',
        text: 'Sifat yang dapat diamati, seperti warna atau konsentrasi campuran, tampak tetap ketika sistem telah mencapai kesetimbangan.',
        formula: 'warna dan konsentrasi relatif tetap',
      },
      {
        title: 'Proses mikroskopis',
        text: 'Molekul tetap bertumbukan dan berubah menjadi zat lain. Pada kesetimbangan, perubahan maju dan balik berlangsung dengan laju yang sama.',
        formula: 'N₂O₄ ⇌ 2NO₂  ·  v maju = v balik',
      },
    ],
    takeaway:
      'Secara makroskopis sistem tampak tetap, tetapi secara mikroskopis partikel terus bereaksi.',
  },
  {
    number: '1.5',
    slug: '1-5',
    title: 'Jenis kesetimbangan',
    description:
      'Kesetimbangan dapat dikelompokkan berdasarkan fase zat dan berdasarkan apakah terjadi perubahan kimia atau fisika.',
    formula: 'homogen / heterogen  ·  kimia / fisika',
    label: 'Mengelompokkan kesetimbangan',
    introduction:
      'Perhatikan fase zat yang terlibat dan apakah terbentuk zat baru. Kedua cara pengelompokan ini menjelaskan sisi yang berbeda dari suatu kesetimbangan.',
    points: [
      {
        title: 'Homogen dan heterogen',
        text: 'Kesetimbangan homogen memiliki semua zat dalam fase yang sama. Kesetimbangan heterogen melibatkan lebih dari satu fase.',
        formula: 'N₂O₄(g) ⇌ 2NO₂(g)  (homogen)\nCaCO₃(s) ⇌ CaO(s) + CO₂(g)  (heterogen)',
      },
      {
        title: 'Kimia dan fisika',
        text: 'Kesetimbangan kimia melibatkan perubahan zat menjadi zat baru, misalnya N₂O₄ dan NO₂. Kesetimbangan fisika hanya melibatkan perpindahan fase; zatnya tetap sama.',
        formula: 'N₂O₄(g) ⇌ 2NO₂(g)  (kimia)\nH₂O(l) ⇌ H₂O(g)  (fisika)',
      },
    ],
    takeaway:
      'Gunakan fase untuk membedakan homogen dan heterogen; periksa perubahan identitas zat untuk membedakan kimia dan fisika.',
  },
]

export const module1Simulation = {
  reaction: 'N₂O₄(g) ⇌ 2NO₂(g)',
  initialN2O4: 8,
  equilibriumN2O4: 2,
  durationSeconds: 6,
}

export const module1Questions: Module1Question[] = [
  {
    id: 'modul1-latihan-01',
    questionVersion: 'v1',
    question: 'Persamaan reaksi yang menunjukkan reaksi reversibel adalah ...',
    options: [
      { id: 'A', text: 'C(s) + O₂(g) → CO₂(g)' },
      { id: 'B', text: 'N₂O₄(g) ⇌ 2NO₂(g)' },
      { id: 'C', text: 'Kertas terbakar menjadi abu' },
      { id: 'D', text: '4Fe(s) + 3O₂(g) → 2Fe₂O₃(s)' },
    ],
    answer: 'B',
    explanation:
      'Tanda ⇌ menunjukkan reaksi dapat berlangsung maju dan balik. Contoh lain dalam LKPD adalah perubahan CuSO₄·5H₂O yang dapat kembali setelah ditetesi air.',
  },
  {
    id: 'modul1-latihan-02',
    questionVersion: 'v1',
    question:
      'Warna campuran N₂O₄(g) ⇌ 2NO₂(g) telah tetap. Apa yang dapat disimpulkan tentang laju reaksi saat itu?',
    options: [
      { id: 'A', text: 'Reaksi maju dan balik sudah berhenti' },
      { id: 'B', text: 'Laju reaksi maju lebih besar daripada laju balik' },
      { id: 'C', text: 'Laju reaksi maju sama dengan laju reaksi balik' },
      { id: 'D', text: 'Seluruh N₂O₄ telah berubah menjadi NO₂' },
    ],
    answer: 'C',
    explanation:
      'Warna yang tetap menandakan keadaan setimbang. Pada kesetimbangan dinamis, laju reaksi maju sama dengan laju reaksi balik.',
  },
  {
    id: 'modul1-latihan-03',
    questionVersion: 'v1',
    question: 'Apa yang terjadi pada tingkat mikroskopis ketika kesetimbangan tercapai?',
    options: [
      { id: 'A', text: 'Partikel terus bereaksi ke dua arah dengan laju yang sama' },
      { id: 'B', text: 'Semua partikel berhenti bergerak' },
      { id: 'C', text: 'Hanya reaksi maju yang berlangsung' },
      { id: 'D', text: 'Reaktan habis seluruhnya' },
    ],
    answer: 'A',
    explanation:
      'Kesetimbangan bersifat dinamis: partikel terus berubah, meskipun pengamatan makroskopis seperti warna campuran tampak tetap.',
  },
  {
    id: 'modul1-latihan-04',
    questionVersion: 'v1',
    question: 'Mengapa kesetimbangan perlu berlangsung dalam sistem tertutup?',
    options: [
      { id: 'A', text: 'Agar suhu selalu meningkat' },
      { id: 'B', text: 'Agar tidak ada materi yang masuk atau keluar selama pengamatan' },
      { id: 'C', text: 'Agar produk selalu lebih banyak daripada reaktan' },
      { id: 'D', text: 'Agar reaksi balik dapat dihentikan' },
    ],
    answer: 'B',
    explanation:
      'Dalam sistem tertutup, materi tidak masuk atau keluar. Karena itu reaktan dan produk tetap berada di dalam sistem untuk bereaksi.',
  },
  {
    id: 'modul1-latihan-05',
    questionVersion: 'v1',
    question: 'Pernyataan yang tepat tentang konsentrasi pada keadaan setimbang adalah ...',
    options: [
      { id: 'A', text: 'Konsentrasi semua zat harus sama besar' },
      { id: 'B', text: 'Konsentrasi reaktan dan produk relatif tetap, tetapi tidak harus sama' },
      { id: 'C', text: 'Konsentrasi semua zat menjadi nol' },
      { id: 'D', text: 'Konsentrasi terus berubah karena reaksi tetap berlangsung' },
    ],
    answer: 'B',
    explanation:
      'Laju maju yang sama dengan laju balik membuat konsentrasi relatif tetap. Kesamaan laju tidak berarti konsentrasi reaktan dan produk sama besar.',
  },
  {
    id: 'modul1-latihan-06',
    questionVersion: 'v1',
    question: 'N₂O₄(g) ⇌ 2NO₂(g) termasuk kesetimbangan ...',
    options: [
      { id: 'A', text: 'homogen, karena semua zat berfase gas' },
      { id: 'B', text: 'heterogen, karena terdapat fase gas' },
      { id: 'C', text: 'fisika, karena tidak terbentuk zat baru' },
      { id: 'D', text: 'irreversibel, karena hanya memiliki satu arah' },
    ],
    answer: 'A',
    explanation:
      'N₂O₄ dan NO₂ sama-sama berfase gas, sehingga kesetimbangannya homogen. Karena identitas zat berubah, kesetimbangan ini juga merupakan kesetimbangan kimia.',
  },
  {
    id: 'modul1-latihan-07',
    questionVersion: 'v1',
    question: 'Contoh kesetimbangan heterogen adalah ...',
    options: [
      { id: 'A', text: 'N₂O₄(g) ⇌ 2NO₂(g)' },
      { id: 'B', text: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)' },
      { id: 'C', text: 'H₂(g) + I₂(g) ⇌ 2HI(g)' },
      { id: 'D', text: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)' },
    ],
    answer: 'D',
    explanation:
      'Pada reaksi D terdapat padatan dan gas, sehingga zat-zat yang terlibat berada dalam lebih dari satu fase.',
  },
  {
    id: 'modul1-latihan-08',
    questionVersion: 'v1',
    question: 'H₂O(l) ⇌ H₂O(g) dalam botol tertutup merupakan contoh kesetimbangan ...',
    options: [
      { id: 'A', text: 'kimia, karena terbentuk dua zat baru' },
      { id: 'B', text: 'irreversibel, karena air menguap' },
      { id: 'C', text: 'fisika, karena identitas H₂O tetap saat berubah fase' },
      { id: 'D', text: 'heterogen saja, bukan kesetimbangan fisika' },
    ],
    answer: 'C',
    explanation:
      'Air cair dan uap air memiliki identitas zat yang sama, yaitu H₂O. Peristiwanya hanya perubahan fase sehingga termasuk kesetimbangan fisika.',
  },
  {
    id: 'modul1-latihan-09',
    questionVersion: 'v1',
    question:
      'Pemanasan CuSO₄·5H₂O menghasilkan CuSO₄ dan H₂O, lalu warna biru kembali setelah serbuk ditetesi air. Kesimpulan yang tepat tentang perubahan tersebut adalah ...',
    options: [
      { id: 'A', text: 'Perubahan itu tidak dapat balik' },
      { id: 'B', text: 'Peristiwa tersebut menunjukkan reaksi kimia yang dapat berlangsung balik' },
      { id: 'C', text: 'Semua zat selalu berada dalam satu fase' },
      { id: 'D', text: 'Tidak ada perubahan identitas zat' },
    ],
    answer: 'B',
    explanation:
      'Pemanasan membentuk zat dengan sifat berbeda, dan penambahan air dapat mengembalikan hidratnya. Perubahan ini menunjukkan reaksi kimia reversibel; pengamatan tersebut sendiri belum membuktikan bahwa sistem telah mencapai kesetimbangan.',
  },
  {
    id: 'modul1-latihan-10',
    questionVersion: 'v1',
    question: 'Kondisi yang diperlukan agar kesetimbangan dinamis dapat tercapai adalah ...',
    options: [
      { id: 'A', text: 'Sistem terbuka dan reaksi searah' },
      { id: 'B', text: 'Reaksi berhenti dan konsentrasi semua zat sama' },
      { id: 'C', text: 'Sistem tertutup, reaksi reversibel, dan laju maju sama dengan laju balik' },
      { id: 'D', text: 'Produk dikeluarkan dari sistem secara terus-menerus' },
    ],
    answer: 'C',
    explanation:
      'LKPD menekankan sistem tertutup, reaksi bolak-balik, dan proses dinamis sebagai syarat/ciri kesetimbangan.',
  },
]

export const module1Summary = [
  'Reaksi irreversibel berlangsung satu arah, sedangkan reaksi reversibel dapat berlangsung maju dan balik.',
  'Kesetimbangan dinamis tercapai ketika laju maju sama dengan laju balik; konsentrasi tetap tidak berarti sama.',
  'Sistem tertutup menjaga materi tetap berada di dalam sistem selama kesetimbangan diamati.',
  'Secara makroskopis keadaan tampak tetap, tetapi pada tingkat mikroskopis partikel terus bereaksi.',
  'Kesetimbangan dapat dikelompokkan sebagai homogen atau heterogen, serta kimia atau fisika.',
]
