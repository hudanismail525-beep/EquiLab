import type { PaketSoalUH } from './bankSoalUH'

export type UHEssayRubric = {
  label: string
  key: string
  criteria: string[]
}

const commonGraphRubric = {
  q5a: {
    label: 'Analisis waktu kesetimbangan',
    key: 'Kesetimbangan mulai tercapai pada menit ke-6; nilai konsentrasi setelahnya tetap pada data sebelum gangguan.',
    criteria: ['Menunjukkan data konsentrasi yang mulai konstan', 'Menyebutkan waktu mulai setimbang dengan tepat'],
  },
  q5b: {
    label: 'Kesetimbangan dinamis',
    key: 'Laju reaksi maju sama dengan laju reaksi balik, tetapi kedua reaksi tetap berlangsung.',
    criteria: ['Menyebutkan laju maju sama dengan laju balik', 'Menjelaskan bahwa reaksi tetap berlangsung'],
  },
}

export const uhEssayRubric: Record<PaketSoalUH, Record<string, UHEssayRubric>> = {
  A: {
    q1Alasan: {
      label: 'Alasan pilihan soal 1',
      key: 'Pilihan B. Sistem II heterogen karena melibatkan zat padat CaCO₃/CaO dan gas CO₂.',
      criteria: ['Memilih pernyataan B', 'Membedakan fase padat dan gas'],
    },
    q2Alasan: {
      label: 'Langkah penentuan K soal 2',
      key: 'K = 1 × 10⁻³. Balik reaksi (1), jumlahkan dengan (2), lalu bagi koefisien reaksi menjadi setengah sehingga K = √(10⁻⁶).',
      criteria: ['Membalik reaksi dengan membalik K', 'Menjumlahkan reaksi dan mengalikan K', 'Menggunakan akar saat koefisien dibagi dua'],
    },
    ...commonGraphRubric,
    q5c: {
      label: 'Pengaruh kenaikan suhu',
      key: 'Reaksi ke kanan eksoterm; kenaikan suhu menggeser ke kiri. N₂ dan H₂ bertambah, NH₃ berkurang, dan Kc mengecil.',
      criteria: ['Menentukan arah pergeseran berdasarkan sifat eksoterm', 'Memprediksi perubahan konsentrasi', 'Menyatakan Kc mengecil'],
    },
    q6d: {
      label: 'Pengaruh suhu pada reaksi PCl₅',
      key: 'Reaksi ke kanan endoterm; kenaikan suhu menggeser ke kanan, Kc membesar, dan jumlah PCl₃ bertambah.',
      criteria: ['Menentukan arah pergeseran endoterm', 'Menyatakan Kc membesar', 'Menyatakan PCl₃ bertambah'],
    },
  },
  B: {
    q1Alasan: {
      label: 'Alasan pilihan soal 1',
      key: 'Pilihan D. Sistem IV homogen karena semua zat berada dalam satu fase larutan (aq).',
      criteria: ['Memilih pernyataan D', 'Menjelaskan bahwa semua komponen berada pada fase larutan'],
    },
    q2Alasan: {
      label: 'Langkah penentuan K soal 2',
      key: 'K = 1 × 10¹⁰. Jumlahkan reaksi (1) dengan setengah reaksi (2), sehingga K = 10⁸ × √(10⁴).',
      criteria: ['Menyesuaikan koefisien reaksi (2) menjadi setengah', 'Mengalikan tetapan reaksi', 'Mendapatkan nilai 1 × 10¹⁰'],
    },
    ...commonGraphRubric,
    q5c: {
      label: 'Pengaruh kenaikan suhu',
      key: 'Reaksi ke kanan eksoterm; kenaikan suhu menggeser ke kiri. NO dan O₂ bertambah, NO₂ berkurang, dan Kc mengecil.',
      criteria: ['Menentukan arah pergeseran berdasarkan sifat eksoterm', 'Memprediksi perubahan konsentrasi', 'Menyatakan Kc mengecil'],
    },
    q6d: {
      label: 'Pengaruh suhu pada reaksi COCl₂',
      key: 'Reaksi ke kanan endoterm; kenaikan suhu menggeser ke kanan, Kc membesar, dan jumlah CO bertambah.',
      criteria: ['Menentukan arah pergeseran endoterm', 'Menyatakan Kc membesar', 'Menyatakan CO bertambah'],
    },
  },
  C: {
    q1Alasan: {
      label: 'Alasan pilihan soal 1',
      key: 'Pilihan C. Sistem III heterogen karena melibatkan fase padat AgCl dan fase larutan ion Ag⁺/Cl⁻.',
      criteria: ['Memilih pernyataan C', 'Membedakan fase padat dan larutan'],
    },
    q2Alasan: {
      label: 'Langkah penentuan K soal 2',
      key: 'K = 1 × 10². Balik setengah reaksi (1), jumlahkan dengan setengah reaksi (2), sehingga K = 10⁻⁴ × 10⁶.',
      criteria: ['Membalik dan membagi koefisien reaksi (1)', 'Membagi koefisien reaksi (2) menjadi setengah', 'Mengalikan tetapan hasil penyesuaian'],
    },
    ...commonGraphRubric,
    q5c: {
      label: 'Pengaruh kenaikan suhu',
      key: 'Reaksi ke kanan endoterm; kenaikan suhu menggeser ke kanan. N₂O₄ berkurang, NO₂ bertambah, dan Kc membesar.',
      criteria: ['Menentukan arah pergeseran berdasarkan sifat endoterm', 'Memprediksi perubahan konsentrasi', 'Menyatakan Kc membesar'],
    },
    q6d: {
      label: 'Pengaruh suhu pada reaksi NOCl',
      key: 'Reaksi ke kanan eksoterm; kenaikan suhu menggeser ke kiri, Kc mengecil, dan jumlah NOCl berkurang.',
      criteria: ['Menentukan arah pergeseran eksoterm', 'Menyatakan Kc mengecil', 'Menyatakan NOCl berkurang'],
    },
  },
  D: {
    q1Alasan: {
      label: 'Alasan pilihan soal 1',
      key: 'Pilihan A. Pada sistem I semua zat berwujud gas sehingga berada dalam satu fase dan bersifat homogen.',
      criteria: ['Memilih pernyataan A', 'Menjelaskan bahwa seluruh komponen berada pada fase gas'],
    },
    q2Alasan: {
      label: 'Langkah penentuan K soal 2',
      key: 'K = 1 × 10⁶. Jumlahkan reaksi (1) dengan setengah reaksi (2) yang dibalik, sehingga K = 10⁸ × 10⁻².',
      criteria: ['Membalik dan membagi koefisien reaksi (2)', 'Mengalikan tetapan reaksi', 'Mendapatkan nilai 1 × 10⁶'],
    },
    ...commonGraphRubric,
    q5c: {
      label: 'Pengaruh kenaikan suhu',
      key: 'Reaksi ke kanan endoterm; kenaikan suhu menggeser ke kanan. CH₄ dan H₂O berkurang, CO dan H₂ bertambah, dan Kc membesar.',
      criteria: ['Menentukan arah pergeseran berdasarkan sifat endoterm', 'Memprediksi perubahan konsentrasi', 'Menyatakan Kc membesar'],
    },
    q6d: {
      label: 'Pengaruh suhu pada reaksi CO',
      key: 'Reaksi ke kanan eksoterm; kenaikan suhu menggeser ke kiri, Kc mengecil, dan jumlah H₂ berkurang.',
      criteria: ['Menentukan arah pergeseran eksoterm', 'Menyatakan Kc mengecil', 'Menyatakan H₂ berkurang'],
    },
  },
}
