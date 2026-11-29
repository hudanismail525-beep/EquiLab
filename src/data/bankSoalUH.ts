export type PaketSoalUH = 'A' | 'B' | 'C' | 'D'

export type SoalPilihan = {
  stem: string
  options: string[]
  answer: number
  reasonPrompt: string
}

export type SoalBenarSalah = {
  stem: string
  statements: string[]
  answers: boolean[]
}

export type SoalKompleks = {
  stem: string
  options: string[]
  answers: number[]
}

export type SoalGrafik = {
  stem: string
  reaction: string
  time: number[]
  species: { formula: string; values: number[] }[]
  prompts: string[]
}

export type SoalMRS = {
  stem: string
  reaction: string
  species: string[]
  initial: number[]
  reactionChange: number[]
  equilibrium: number[]
  kc: number
  kp: number
  prompts: string[]
}

export type PaketUH = {
  q1: SoalPilihan
  q2: SoalPilihan
  q3: SoalBenarSalah
  q4: SoalKompleks
  q5: SoalGrafik
  q6: SoalMRS
}

export const bankSoalUH: Record<PaketSoalUH, PaketUH> = {
  A: {
    q1: {
      stem: 'Seorang siswa mengamati empat sistem dalam wadah tertutup pada suhu tetap yang telah setimbang: I. H<sub>2</sub>O(l) ⇌ H<sub>2</sub>O(g); II. CaCO<sub>3</sub>(s) ⇌ CaO(s) + CO<sub>2</sub>(g); III. N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g); IV. Fe<sup>3+</sup>(aq) + SCN<sup>−</sup>(aq) ⇌ [Fe(SCN)]<sup>2+</sup>(aq). Pilih pernyataan yang paling tepat.',
      options: [
        'Sistem I merupakan kesetimbangan kimia homogen karena hanya melibatkan satu jenis zat.',
        'Sistem II merupakan kesetimbangan kimia heterogen karena terdiri atas fase padat dan fase gas.',
        'Sistem III merupakan kesetimbangan heterogen karena N₂ dan H₂ merupakan dua zat yang berbeda.',
        'Sistem IV merupakan kesetimbangan fisika karena disertai perubahan warna larutan.',
        'Sistem II dan Sistem III sama-sama homogen karena berlangsung dalam wadah tertutup.',
      ],
      answer: 1,
      reasonPrompt: 'Jelaskan alasan pilihanmu.',
    },
    q2: {
      stem: 'Pada suhu tertentu: (1) 2NO(g) + O<sub>2</sub>(g) ⇌ 2NO<sub>2</sub>(g), K<sub>1</sub> = 1 × 10<sup>4</sup>; (2) N<sub>2</sub>(g) + 2O<sub>2</sub>(g) ⇌ 2NO<sub>2</sub>(g), K<sub>2</sub> = 1 × 10<sup>−2</sup>. Nilai tetapan reaksi ½N<sub>2</sub>(g) + ½O<sub>2</sub>(g) ⇌ NO(g) adalah ...',
      options: ['1 × 10⁻⁶', '1 × 10⁻³', '1 × 10¹', '1 × 10³', '1 × 10⁶'],
      answer: 1,
      reasonPrompt: 'Jelaskan langkah penentuan nilai tetapan.',
    },
    q3: {
      stem: 'Tabung tertutup berisi N<sub>2</sub>O<sub>4</sub> (tidak berwarna) dan NO<sub>2</sub> (cokelat kemerahan) setimbang: N<sub>2</sub>O<sub>4</sub>(g) ⇌ 2NO<sub>2</sub>(g), ΔH = +57 kJ. Perlakuan dilakukan terpisah.',
      statements: [
        'Tabung dicelupkan ke air panas; warna menjadi lebih cokelat karena kesetimbangan bergeser ke arah NO₂.',
        'Nilai Kc pada suhu tinggi lebih besar daripada nilai Kc pada suhu rendah.',
        'Volume diperkecil; warna sesaat lebih pekat lalu memudar sebagian karena kesetimbangan bergeser ke arah N₂O₄.',
        'Tabung didinginkan; kesetimbangan bergeser ke arah reaksi eksoterm sehingga nilai Kc membesar.',
        'Penambahan NO₂ pada suhu tetap menggeser kesetimbangan ke arah N₂O₄ sehingga nilai Kc ikut membesar.',
      ],
      answers: [true, true, true, false, false],
    },
    q4: {
      stem: 'Pada pembuatan asam sulfat, 2SO<sub>2</sub>(g) + O<sub>2</sub>(g) ⇌ 2SO<sub>3</sub>(g), ΔH = −198 kJ, berada setimbang pada suhu tetap. Volume reaktor diperkecil dan katalis V<sub>2</sub>O<sub>5</sub> ditambah secara terpisah. Pilih tepat 3 pernyataan benar.',
      options: [
        'Volume lebih kecil menggeser kesetimbangan ke SO₃ karena jumlah koefisien gas di kanan lebih kecil.',
        'Penambahan katalis menggeser kesetimbangan ke kanan sehingga SO₃ bertambah.',
        'Katalis menurunkan energi aktivasi reaksi maju dan balik sama besar sehingga kesetimbangan lebih cepat tercapai.',
        'Selama suhu tidak berubah, Kc tidak berubah meskipun volume diperkecil.',
        'Pengecilan volume menyebabkan Kc membesar karena tekanan meningkat.',
      ],
      answers: [0, 2, 3],
    },
    q5: {
      stem: 'Sintesis amonia dalam wadah tertutup pada suhu tetap: N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔH = −92 kJ. Pada menit ke-12 suhu dinaikkan tiba-tiba.',
      reaction: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)',
      time: [0, 2, 4, 6, 8, 10, 12],
      species: [
        { formula: '[N₂] (M)', values: [0.5, 0.4, 0.33, 0.31, 0.3, 0.3, 0.3] },
        { formula: '[H₂] (M)', values: [1.5, 1.2, 0.99, 0.93, 0.9, 0.9, 0.9] },
        { formula: '[NH₃] (M)', values: [0, 0.2, 0.34, 0.38, 0.4, 0.4, 0.4] },
      ],
      prompts: [
        'Pada menit ke berapa kesetimbangan mulai tercapai? Tunjukkan bukti dari data atau grafik.',
        'Jelaskan kondisi laju reaksi maju dan balik pada saat setimbang. Mengapa kesetimbangan disebut dinamis?',
        'Prediksikan perubahan [N₂], [H₂], [NH₃], dan Kc setelah suhu dinaikkan pada menit ke-12, beserta alasannya.',
      ],
    },
    q6: {
      stem: 'Sebanyak 2,0 mol PCl₅ dimasukkan ke dalam wadah 2 L pada 500 K. PCl₅(g) ⇌ PCl₃(g) + Cl₂(g), ΔH = +93 kJ. Derajat disosiasi PCl₅ saat setimbang 50%. Gunakan R = 0,082 L·atm·mol⁻¹·K⁻¹.',
      reaction: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)',
      species: ['PCl₅', 'PCl₃', 'Cl₂'],
      initial: [2, 0, 0],
      reactionChange: [-1, 1, 1],
      equilibrium: [1, 1, 1],
      kc: 0.5,
      kp: 20.5,
      prompts: [
        'Susun tabel MRS dan tentukan mol masing-masing zat saat setimbang.',
        'Hitung nilai Kc pada suhu tersebut.',
        'Hitung nilai Kp menggunakan Kp = Kc(RT)Δng.',
        'Setelah setimbang, suhu dinaikkan. Analisis arah pergeseran, perubahan Kc, dan perubahan jumlah mol PCl₃.',
      ],
    },
  },
  B: {
    q1: {
      stem: 'Empat sistem tertutup pada suhu tetap telah setimbang: I. NH₄Cl(s) ⇌ NH₃(g) + HCl(g); II. 2SO₂(g) + O₂(g) ⇌ 2SO₃(g); III. Br₂(l) ⇌ Br₂(g); IV. CH₃COOH(aq) ⇌ CH₃COO⁻(aq) + H⁺(aq). Pilih pernyataan paling tepat.',
      options: [
        'Sistem I homogen karena semua zat hasil reaksinya berwujud gas.',
        'Sistem II heterogen karena melibatkan tiga zat berbeda.',
        'Sistem III merupakan kesetimbangan kimia karena terjadi perubahan wujud zat.',
        'Sistem IV merupakan kesetimbangan kimia homogen karena seluruh zat berada dalam satu fase larutan.',
        'Sistem I dan II sama-sama heterogen karena berlangsung dalam wadah tertutup.',
      ],
      answer: 3,
      reasonPrompt: 'Jelaskan alasan pilihanmu.',
    },
    q2: {
      stem: 'Pada suhu tertentu: (1) S(s) + O₂(g) ⇌ SO₂(g), K₁ = 1 × 10⁸; (2) 2SO₂(g) + O₂(g) ⇌ 2SO₃(g), K₂ = 1 × 10⁴. Nilai tetapan S(s) + 3/2O₂(g) ⇌ SO₃(g) adalah ...',
      options: ['1 × 10⁶', '1 × 10⁸', '1 × 10¹⁰', '1 × 10¹²', '1 × 10¹⁶'],
      answer: 2,
      reasonPrompt: 'Jelaskan langkah penentuan nilai tetapan.',
    },
    q3: {
      stem: 'Larutan kobalt(II) klorida setimbang: Co(H₂O)₆²⁺(aq) + 4Cl⁻(aq) ⇌ CoCl₄²⁻(aq) + 6H₂O(l), ΔH = +50 kJ. Perlakuan dilakukan terpisah.',
      statements: [
        'Penambahan HCl pekat membuat larutan lebih biru karena bergeser ke arah CoCl₄²⁻.',
        'Nilai Kc pada suhu tinggi lebih besar daripada Kc pada suhu rendah.',
        'Pengenceran menggeser ke kanan karena konsentrasi semua zat berkurang sehingga warna lebih biru.',
        'Pendinginan menggeser ke arah reaksi eksoterm, larutan lebih merah muda, dan Kc mengecil.',
        'AgNO₃ mengendapkan Cl⁻ sebagai AgCl sehingga kesetimbangan bergeser ke kiri dan Kc ikut mengecil.',
      ],
      answers: [true, true, false, true, false],
    },
    q4: {
      stem: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g), ΔH = +178 kJ, setimbang pada suhu tinggi. Perlakuan terpisah: volume diperkecil, suhu dinaikkan, CaCO₃(s) ditambah, dan katalis ditambahkan. Pilih tepat 3 pernyataan benar.',
      options: [
        'Penambahan CaCO₃ padat menggeser ke kanan sehingga CO₂ bertambah.',
        'Volume diperkecil menggeser ke kiri karena hanya ruas kanan mengandung gas.',
        'Suhu dinaikkan menggeser ke kanan dan Kc membesar karena reaksi ke kanan endoterm.',
        'Kc = [CO₂] karena zat padat tidak dimasukkan.',
        'Katalis menggeser ke kanan sehingga Kc membesar.',
      ],
      answers: [1, 2, 3],
    },
    q5: {
      stem: 'Oksidasi NO dalam wadah tertutup pada suhu tetap: 2NO(g) + O₂(g) ⇌ 2NO₂(g), ΔH = −114 kJ. Pada menit ke-12 suhu dinaikkan tiba-tiba.',
      reaction: '2NO(g) + O₂(g) ⇌ 2NO₂(g)',
      time: [0, 2, 4, 6, 8, 10, 12],
      species: [
        { formula: '[NO] (M)', values: [1, 0.7, 0.5, 0.38, 0.32, 0.3, 0.3] },
        { formula: '[O₂] (M)', values: [0.6, 0.45, 0.35, 0.29, 0.26, 0.25, 0.25] },
        { formula: '[NO₂] (M)', values: [0, 0.3, 0.5, 0.62, 0.68, 0.7, 0.7] },
      ],
      prompts: [
        'Pada menit ke berapa kesetimbangan mulai tercapai? Tunjukkan bukti dari data atau grafik.',
        'Jelaskan kondisi laju reaksi maju dan balik pada saat setimbang. Mengapa kesetimbangan disebut dinamis?',
        'Prediksikan perubahan [NO], [O₂], [NO₂], dan Kc setelah suhu dinaikkan pada menit ke-12, beserta alasannya.',
      ],
    },
    q6: {
      stem: 'Sebanyak 5,0 mol COCl₂ dimasukkan ke dalam wadah 5 L pada 600 K. COCl₂(g) ⇌ CO(g) + Cl₂(g), ΔH = +108 kJ. Derajat disosiasi COCl₂ saat setimbang 20%. Gunakan R = 0,082 L·atm·mol⁻¹·K⁻¹.',
      reaction: 'COCl₂(g) ⇌ CO(g) + Cl₂(g)',
      species: ['COCl₂', 'CO', 'Cl₂'],
      initial: [5, 0, 0],
      reactionChange: [-1, 1, 1],
      equilibrium: [4, 1, 1],
      kc: 0.05,
      kp: 2.46,
      prompts: [
        'Susun tabel MRS dan tentukan mol masing-masing zat saat setimbang.',
        'Hitung nilai Kc pada suhu tersebut.',
        'Hitung nilai Kp menggunakan Kp = Kc(RT)Δng.',
        'Setelah setimbang, suhu dinaikkan. Analisis arah pergeseran, perubahan Kc, dan perubahan jumlah mol CO.',
      ],
    },
  },
  C: {
    q1: {
      stem: 'Empat sistem tertutup pada suhu tetap telah setimbang: I. C(s) + CO₂(g) ⇌ 2CO(g); II. H₂(g) + I₂(g) ⇌ 2HI(g); III. AgCl(s) ⇌ Ag⁺(aq) + Cl⁻(aq); IV. I₂(s) ⇌ I₂(g). Pilih pernyataan paling tepat.',
      options: [
        'Sistem I homogen karena zat-zatnya sama-sama mengandung karbon.',
        'Sistem II heterogen karena melibatkan dua jenis zat pereaksi.',
        'Sistem III heterogen karena terdiri atas fase padat dan fase larutan.',
        'Sistem II dan III homogen karena berlangsung pada suhu tetap.',
        'Sistem IV merupakan kesetimbangan kimia karena terjadi perubahan wujud.',
      ],
      answer: 2,
      reasonPrompt: 'Jelaskan alasan pilihanmu.',
    },
    q2: {
      stem: 'Pada suhu tertentu: (1) 2H₂(g) + O₂(g) ⇌ 2H₂O(g), K₁ = 1 × 10⁸; (2) 2CO(g) + O₂(g) ⇌ 2CO₂(g), K₂ = 1 × 10¹². Nilai tetapan CO(g) + H₂O(g) ⇌ CO₂(g) + H₂(g) adalah ...',
      options: ['1 × 10⁻⁴', '1 × 10⁻²', '1 × 10²', '1 × 10⁴', '1 × 10¹⁰'],
      answer: 2,
      reasonPrompt: 'Jelaskan langkah penentuan nilai tetapan.',
    },
    q3: {
      stem: 'Karbon padat berlebih dan CO₂ dalam wadah tertutup setimbang pada suhu tinggi: C(s) + CO₂(g) ⇌ 2CO(g), ΔH = +172 kJ. Perlakuan dilakukan terpisah.',
      statements: [
        'Penambahan karbon padat pada suhu tetap menggeser ke kanan sehingga CO bertambah.',
        'Volume diperkecil menggeser ke CO₂ karena jumlah koefisien gas di kiri lebih kecil daripada di kanan.',
        'Nilai Kc pada suhu tinggi lebih besar daripada pada suhu rendah.',
        'Sebagian CO₂ dikurangi pada suhu tetap menggeser ke kiri, sedangkan Kc tidak berubah.',
        'Pendinginan menggeser ke kanan karena reaksi ke kanan eksoterm sehingga Kc membesar.',
      ],
      answers: [false, true, true, true, false],
    },
    q4: {
      stem: 'H₂(g) + I₂(g) ⇌ 2HI(g), ΔH = −10 kJ, setimbang. Perlakuan terpisah: H₂ ditambah, volume diperkecil, suhu dinaikkan, katalis ditambah. Pilih tepat 3 pernyataan benar.',
      options: [
        'Penambahan H₂ pada suhu tetap menggeser ke HI sehingga [I₂] berkurang.',
        'Pengecilan volume menggeser ke kanan karena tekanan meningkat.',
        'Pengecilan volume tidak menggeser kesetimbangan karena koefisien gas sama, tetapi konsentrasi semua zat meningkat.',
        'Kenaikan suhu menggeser ke kiri karena reaksi ke kiri endoterm, sehingga Kc mengecil.',
        'Penambahan katalis menaikkan Kc sehingga HI yang dihasilkan lebih banyak.',
      ],
      answers: [0, 2, 3],
    },
    q5: {
      stem: 'Dinitrogen tetroksida terurai dalam wadah tertutup pada suhu tetap: N₂O₄(g) ⇌ 2NO₂(g), ΔH = +57 kJ. Pada menit ke-12 suhu dinaikkan tiba-tiba.',
      reaction: 'N₂O₄(g) ⇌ 2NO₂(g)',
      time: [0, 2, 4, 6, 8, 10, 12],
      species: [
        { formula: '[N₂O₄] (M)', values: [1, 0.75, 0.65, 0.6, 0.6, 0.6, 0.6] },
        { formula: '[NO₂] (M)', values: [0, 0.5, 0.7, 0.8, 0.8, 0.8, 0.8] },
      ],
      prompts: [
        'Pada menit ke berapa kesetimbangan mulai tercapai? Tunjukkan bukti dari data atau grafik.',
        'Jelaskan kondisi laju reaksi maju dan balik pada saat setimbang. Mengapa kesetimbangan disebut dinamis?',
        'Prediksikan perubahan [N₂O₄], [NO₂], dan Kc setelah suhu dinaikkan pada menit ke-12, beserta alasannya.',
      ],
    },
    q6: {
      stem: 'Sebanyak 2,0 mol NO dan 1,0 mol Cl₂ dimasukkan ke dalam wadah 2 L pada 500 K. 2NO(g) + Cl₂(g) ⇌ 2NOCl(g), ΔH = −77 kJ. Sebanyak 50% NO telah bereaksi saat setimbang. Gunakan R = 0,082 L·atm·mol⁻¹·K⁻¹.',
      reaction: '2NO(g) + Cl₂(g) ⇌ 2NOCl(g)',
      species: ['NO', 'Cl₂', 'NOCl'],
      initial: [2, 1, 0],
      reactionChange: [-1, -0.5, 1],
      equilibrium: [1, 0.5, 1],
      kc: 4,
      kp: 4 / 41,
      prompts: [
        'Susun tabel MRS dan tentukan mol masing-masing zat saat setimbang.',
        'Hitung nilai Kc pada suhu tersebut.',
        'Hitung nilai Kp menggunakan Kp = Kc(RT)Δng.',
        'Setelah setimbang, suhu dinaikkan. Analisis arah pergeseran, perubahan Kc, dan perubahan jumlah mol NOCl.',
      ],
    },
  },
  D: {
    q1: {
      stem: 'Empat sistem tertutup pada suhu tetap telah setimbang: I. N₂(g) + O₂(g) ⇌ 2NO(g); II. Ca(OH)₂(s) ⇌ Ca²⁺(aq) + 2OH⁻(aq); III. 3Fe(s) + 4H₂O(g) ⇌ Fe₃O₄(s) + 4H₂(g); IV. C₁₂H₂₂O₁₁(s) ⇌ C₁₂H₂₂O₁₁(aq) (larutan gula jenuh). Pilih pernyataan paling tepat.',
      options: [
        'Sistem I homogen karena seluruh zat berada dalam satu fase gas.',
        'Sistem II homogen karena seluruh zat berada dalam satu wadah.',
        'Sistem III homogen karena melibatkan gas H₂O dan H₂.',
        'Sistem IV merupakan kesetimbangan kimia karena terjadi perubahan zat padat menjadi larutan.',
        'Sistem II dan III homogen karena berlangsung dalam wadah tertutup.',
      ],
      answer: 0,
      reasonPrompt: 'Jelaskan alasan pilihanmu.',
    },
    q2: {
      stem: 'Pada suhu tertentu: (1) C(s) + O₂(g) ⇌ CO₂(g), K₁ = 1 × 10⁸; (2) 2CO(g) + O₂(g) ⇌ 2CO₂(g), K₂ = 1 × 10⁴. Nilai tetapan C(s) + ½O₂(g) ⇌ CO(g) adalah ...',
      options: ['1 × 10⁴', '1 × 10⁶', '1 × 10⁸', '1 × 10¹⁰', '1 × 10¹²'],
      answer: 1,
      reasonPrompt: 'Jelaskan langkah penentuan nilai tetapan.',
    },
    q3: {
      stem: 'Ion dikromat (jingga) dan kromat (kuning) setimbang dalam larutan: Cr₂O₇²⁻(aq) + H₂O(l) ⇌ 2CrO₄²⁻(aq) + 2H⁺(aq). Perlakuan dilakukan terpisah.',
      statements: [
        'Penambahan HCl membuat larutan lebih jingga karena bergeser ke arah Cr₂O₇²⁻.',
        'Penambahan NaOH menggeser ke kiri sehingga larutan lebih jingga.',
        'Penambahan K₂Cr₂O₇ pada suhu tetap menggeser ke kanan sehingga [CrO₄²⁻] bertambah.',
        'Penambahan K₂Cr₂O₇ membesarkan Kc karena konsentrasi pereaksi bertambah.',
        'Kc = [CrO₄²⁻]²[H⁺]²/[Cr₂O₇²⁻] karena H₂O cair tidak dimasukkan.',
      ],
      answers: [true, false, true, false, true],
    },
    q4: {
      stem: 'Pada industri klorin: 4HCl(g) + O₂(g) ⇌ 2Cl₂(g) + 2H₂O(g), ΔH = −114 kJ. Perlakuan terpisah: O₂ ditambah, uap air dipisahkan, volume diperkecil, dan suhu diubah. Pilih tepat 3 pernyataan benar.',
      options: [
        'Penambahan O₂ pada suhu tetap menggeser ke kanan sehingga Kc membesar.',
        'Pemisahan uap air pada suhu tetap menggeser ke kanan sehingga Cl₂ bertambah.',
        'Pengecilan volume menggeser ke kanan karena jumlah koefisien gas kanan (4) lebih kecil daripada kiri (5).',
        'Kenaikan suhu menggeser ke kanan karena laju reaksi bertambah.',
        'Penurunan suhu menggeser ke kanan dan Kc membesar karena reaksi ke kanan eksoterm.',
      ],
      answers: [1, 2, 4],
    },
    q5: {
      stem: 'Reformasi uap metana dalam wadah tertutup pada suhu tetap: CH₄(g) + H₂O(g) ⇌ CO(g) + 3H₂(g), ΔH = +206 kJ. Pada menit ke-12 suhu dinaikkan tiba-tiba.',
      reaction: 'CH₄(g) + H₂O(g) ⇌ CO(g) + 3H₂(g)',
      time: [0, 2, 4, 6, 8, 10, 12],
      species: [
        { formula: '[CH₄] (M)', values: [1, 0.62, 0.5, 0.5, 0.5, 0.5, 0.5] },
        { formula: '[H₂O] (M)', values: [1.2, 0.82, 0.7, 0.7, 0.7, 0.7, 0.7] },
        { formula: '[CO] (M)', values: [0, 0.38, 0.5, 0.5, 0.5, 0.5, 0.5] },
        { formula: '[H₂] (M)', values: [0, 1.14, 1.5, 1.5, 1.5, 1.5, 1.5] },
      ],
      prompts: [
        'Pada menit ke berapa kesetimbangan mulai tercapai? Tunjukkan bukti dari data atau grafik.',
        'Jelaskan kondisi laju reaksi maju dan balik pada saat setimbang. Mengapa kesetimbangan disebut dinamis?',
        'Prediksikan perubahan [CH₄], [H₂O], [CO], [H₂], dan Kc setelah suhu dinaikkan pada menit ke-12, beserta alasannya.',
      ],
    },
    q6: {
      stem: 'Sebanyak 2,0 mol CO dan 2,0 mol uap air dimasukkan ke dalam wadah 4 L pada 700 K. CO(g) + H₂O(g) ⇌ CO₂(g) + H₂(g), ΔH = −41 kJ. Sebanyak 75% CO telah bereaksi saat setimbang. Gunakan R = 0,082 L·atm·mol⁻¹·K⁻¹.',
      reaction: 'CO(g) + H₂O(g) ⇌ CO₂(g) + H₂(g)',
      species: ['CO', 'H₂O', 'CO₂', 'H₂'],
      initial: [2, 2, 0, 0],
      reactionChange: [-1.5, -1.5, 1.5, 1.5],
      equilibrium: [0.5, 0.5, 1.5, 1.5],
      kc: 9,
      kp: 9,
      prompts: [
        'Susun tabel MRS dan tentukan mol masing-masing zat saat setimbang.',
        'Hitung nilai Kc pada suhu tersebut.',
        'Hitung nilai Kp menggunakan Kp = Kc(RT)Δng.',
        'Setelah setimbang, suhu dinaikkan. Analisis arah pergeseran, perubahan Kc, dan perubahan jumlah mol H₂.',
      ],
    },
  },
}
