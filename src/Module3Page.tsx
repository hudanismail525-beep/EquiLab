import { useEffect, useRef, useState, type ReactNode } from 'react'

export type Module3ProgressUpdate = { score: number | null; complete: boolean }
type Props = { userId: string; onProgressChange: (progress: Module3ProgressUpdate) => void }
type AnswerItem = {
  id: string
  prompt: string
  options: string[]
  answer: string
  explanation: string
}

function getSavedModule3Flag(key: string) {
  try {
    return window.localStorage.getItem(key) === 'true'
  } catch (error) {
    console.error('Tidak dapat membaca progres Modul 3:', error)
    return false
  }
}

function module3StorageKey(userId: string, key: string) {
  return `equilab:module3:${encodeURIComponent(userId)}:${key}`
}

function saveModule3Flag(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, String(value))
  } catch (error) {
    console.error('Tidak dapat menyimpan progres Modul 3:', error)
  }
}

function getSavedModule3Score(userId: string) {
  try {
    const saved = window.localStorage.getItem(module3StorageKey(userId, 'practice-score'))
    if (saved === null) return null
    const score = Number(saved)
    return Number.isFinite(score) && score >= 0 && score <= 100 ? score : null
  } catch (error) {
    console.error('Tidak dapat membaca skor Modul 3:', error)
    return null
  }
}

function saveModule3Score(userId: string, score: number | null) {
  try {
    const key = module3StorageKey(userId, 'practice-score')
    if (score === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, String(score))
  } catch (error) {
    console.error('Tidak dapat menyimpan skor Modul 3:', error)
  }
}

const assessment: AnswerItem[] = [
  { id: 'k1a', prompt: 'Kegiatan 1 · Bandingkan kadar O₂ di paru-paru dan jaringan tubuh.', options: ['Tinggi di paru-paru, rendah di jaringan tubuh', 'Rendah di paru-paru, tinggi di jaringan tubuh'], answer: 'Tinggi di paru-paru, rendah di jaringan tubuh', explanation: 'Oksigen melimpah di paru-paru dan dilepaskan ke jaringan sehingga kadarnya lebih rendah di sana.' },
  { id: 'k1b', prompt: 'Kegiatan 1 · Penurunan O₂ di jaringan menggeser kesetimbangan ke ...', options: ['Kiri, melepaskan O₂', 'Kanan, membentuk HbO₂'], answer: 'Kiri, melepaskan O₂', explanation: 'Mengurangi O₂ mendorong sistem membentuk kembali O₂ dengan menggeser ke kiri.' },
  { id: 'k2t1', prompt: 'Kegiatan 2 · Tabel: Gas NO₂ awal — warna dan kondisi.', options: ['Cokelat pekat · belum setimbang', 'Tidak berwarna · belum setimbang', 'Hampir bening · eksoterm'], answer: 'Cokelat pekat · belum setimbang', explanation: 'NO₂ berwarna cokelat pekat.' },
  { id: 'k2t2', prompt: 'Kegiatan 2 · Tabel: Gas N₂O₄ awal — warna dan kondisi.', options: ['Tidak berwarna · belum setimbang', 'Cokelat pekat · belum setimbang'], answer: 'Tidak berwarna · belum setimbang', explanation: 'N₂O₄ tidak berwarna.' },
  { id: 'k2t3', prompt: 'Kegiatan 2 · Tabel: Setimbang pada suhu ruang — warna dan kondisi.', options: ['Cokelat muda/sedang · setimbang', 'Cokelat sangat pekat · endoterm', 'Hampir bening · eksoterm'], answer: 'Cokelat muda/sedang · setimbang', explanation: 'Campuran setimbang pada suhu ruang tampak cokelat sedang.' },
  { id: 'k2t4', prompt: 'Kegiatan 2 · Tabel: Dipanaskan 90°C — warna dan jenis reaksi.', options: ['Cokelat sangat pekat · endoterm', 'Hampir bening · eksoterm', 'Cokelat muda · setimbang'], answer: 'Cokelat sangat pekat · endoterm', explanation: 'Pemanasan menggeser reaksi endoterm ke kanan dan menambah NO₂.' },
  { id: 'k2t5', prompt: 'Kegiatan 2 · Tabel: Didinginkan 0°C — warna dan jenis reaksi.', options: ['Hampir bening · eksoterm', 'Cokelat sangat pekat · endoterm'], answer: 'Hampir bening · eksoterm', explanation: 'Pendinginan menggeser ke arah eksoterm, membentuk N₂O₄ yang tak berwarna.' },
  { id: 'k2a1', prompt: 'Kegiatan 2 · Apa yang terjadi pada warna saat dipanaskan?', options: ['Menjadi cokelat sangat pekat', 'Menjadi hampir bening', 'Tidak berubah'], answer: 'Menjadi cokelat sangat pekat', explanation: 'Konsentrasi NO₂ yang cokelat bertambah.' },
  { id: 'k2a2', prompt: 'Kegiatan 2 · Zat yang bertambah saat dipanaskan adalah ...', options: ['NO₂', 'N₂O₄'], answer: 'NO₂', explanation: 'Warna cokelat menandakan jumlah NO₂ meningkat.' },
  { id: 'k2a3', prompt: 'Kegiatan 2 · Arah pergeseran saat suhu dinaikkan?', options: ['Kanan (produk)', 'Kiri (reaktan)'], answer: 'Kanan (produk)', explanation: 'Arah endoterm menyerap kalor tambahan.' },
  { id: 'k2a4', prompt: 'Kegiatan 2 · Reaksi ke kanan bersifat ...', options: ['Endoterm (ΔH > 0)', 'Eksoterm (ΔH < 0)'], answer: 'Endoterm (ΔH > 0)', explanation: 'ΔH reaksi ke kanan adalah +56,9 kJ.' },
  { id: 'k3t1', prompt: 'Kegiatan 3 · Tabel: FeCl₃ awal.', options: ['Kuning pucat · tetap', 'Tak berwarna · tetap', 'Merah pekat · kanan'], answer: 'Kuning pucat · tetap', explanation: 'Larutan FeCl₃ berwarna kuning pucat.' },
  { id: 'k3t2', prompt: 'Kegiatan 3 · Tabel: KSCN awal.', options: ['Tak berwarna · tetap', 'Kuning pucat · tetap', 'Merah pekat · kanan'], answer: 'Tak berwarna · tetap', explanation: 'Larutan KSCN tak berwarna.' },
  { id: 'k3t3', prompt: 'Kegiatan 3 · Tabel: Tabung 1 setimbang.', options: ['Merah jingga/sedang · tetap', 'Merah lebih pekat · kanan', 'Kuning pucat · kiri'], answer: 'Merah jingga/sedang · tetap', explanation: 'Campuran awal setimbang tampak merah jingga/sedang.' },
  { id: 'k3t4', prompt: 'Kegiatan 3 · Tabel: Tabung 2 ditambah Fe³⁺.', options: ['Merah lebih pekat · kanan', 'Memudar/kuning pucat · kiri', 'Tetap tak berwarna'], answer: 'Merah lebih pekat · kanan', explanation: 'Fe³⁺ tambahan dikonsumsi dengan membentuk kompleks merah.' },
  { id: 'k3t5', prompt: 'Kegiatan 3 · Tabel: Tabung 3 ditambah SCN⁻.', options: ['Merah lebih pekat · kanan', 'Memudar/kuning pucat · kiri', 'Tetap tak berwarna'], answer: 'Merah lebih pekat · kanan', explanation: 'SCN⁻ tambahan dikonsumsi dengan membentuk kompleks merah.' },
  { id: 'k3t6', prompt: 'Kegiatan 3 · Tabel: Tabung 4 ditambah Na₂HPO₄.', options: ['Memudar/kuning pucat · kiri', 'Merah lebih pekat · kanan'], answer: 'Memudar/kuning pucat · kiri', explanation: 'Fosfat mengikat Fe³⁺ sehingga konsentrasinya turun; kesetimbangan bergeser ke kiri.' },
  { id: 'k3a1', prompt: 'Kegiatan 3 · Warna Tabung 2 dan 3 setelah penambahan reaktan?', options: ['Lebih merah pekat', 'Memudar'], answer: 'Lebih merah pekat', explanation: 'Penambahan salah satu reaktan mendorong pembentukan kompleks [Fe(SCN)]²⁺.' },
  { id: 'k3a2', prompt: 'Kegiatan 3 · Warna Tabung 4 setelah Na₂HPO₄?', options: ['Memudar / kuning pucat', 'Merah lebih pekat'], answer: 'Memudar / kuning pucat', explanation: 'Fe³⁺ terikat fosfat sehingga kompleks merah berkurang.' },
  { id: 'k3a3', prompt: 'Kegiatan 3 · Jika konsentrasi Fe³⁺ berkurang, arah pergeseran?', options: ['Kiri', 'Kanan'], answer: 'Kiri', explanation: 'Sistem bergeser mendekati zat yang konsentrasinya dikurangi.' },
  { id: 'k3a4', prompt: 'Kegiatan 3 · Faktor yang memengaruhi percobaan ini?', options: ['Konsentrasi', 'Suhu', 'Katalis'], answer: 'Konsentrasi', explanation: 'Percobaan mengubah konsentrasi pereaksi.' },
  { id: 'k3b1', prompt: 'Rumpang konsentrasi · Zat ditambah: kesetimbangan bergeser ... zat itu.', options: ['Menjauhi', 'Mendekati'], answer: 'Menjauhi', explanation: 'Zat yang ditambah dikonsumsi oleh sistem.' },
  { id: 'k3b2', prompt: 'Rumpang konsentrasi · Reaktan ditambah: bergeser ke ruas ...', options: ['Kanan / produk', 'Kiri / reaktan'], answer: 'Kanan / produk', explanation: 'Sistem mengonsumsi reaktan berlebih.' },
  { id: 'k3b3', prompt: 'Rumpang konsentrasi · Zat dikurangi: kesetimbangan bergeser ... zat itu.', options: ['Mendekati', 'Menjauhi'], answer: 'Mendekati', explanation: 'Sistem menggantikan zat yang hilang.' },
  { id: 'k3b4', prompt: 'Rumpang konsentrasi · Reaktan dikurangi: bergeser ke ruas ...', options: ['Kiri / reaktan', 'Kanan / produk'], answer: 'Kiri / reaktan', explanation: 'Sistem menghasilkan kembali reaktan yang berkurang.' },
  { id: 'k3m1', prompt: 'Latihan · Penambahan C(s) pada reaksi A menyebabkan ...', options: ['Tidak bergeser; padatan murni tidak mengubah kesetimbangan', 'Bergeser ke kanan'], answer: 'Tidak bergeser; padatan murni tidak mengubah kesetimbangan', explanation: 'Aktivitas padatan murni konstan dan tidak menggeser kesetimbangan.' },
  { id: 'k3m2', prompt: 'Latihan · Penambahan H₂O(l) murni pada reaksi B menyebabkan ...', options: ['Tidak bergeser; cairan murni diabaikan', 'Bergeser ke kiri'], answer: 'Tidak bergeser; cairan murni diabaikan', explanation: 'Cairan murni tidak dimasukkan sebagai perubahan konsentrasi efektif.' },
  { id: 'k3m3', prompt: 'Latihan SO₃ · Suhu dinaikkan, reaksi eksoterm bergeser ke ...', options: ['Kiri', 'Kanan'], answer: 'Kiri', explanation: 'Panas adalah produk; penambahan panas mendorong arah sebaliknya.' },
  { id: 'k3m4', prompt: 'Latihan SO₃ · Suhu diturunkan: nilai Kc ...', options: ['Membesar', 'Mengecil', 'Tetap'], answer: 'Membesar', explanation: 'Pendinginan menguntungkan reaksi eksoterm ke kanan; Kc meningkat.' },
  { id: 'k4t1', prompt: 'Kegiatan 4 · Tabel volume 1,0 L: koefisien kiri/kanan dan pergeseran.', options: ['4 / 2 · tetap', '4 / 2 · produk', '2 / 4 · reaktan'], answer: '4 / 2 · tetap', explanation: 'Ini kondisi setimbang awal; jumlah koefisien total kiri 4 dan kanan 2.' },
  { id: 'k4t2', prompt: 'Kegiatan 4 · Tabel volume 0,3 L (dimampatkan).', options: ['4 / 2 · produk', '4 / 2 · reaktan', '4 / 2 · tetap'], answer: '4 / 2 · produk', explanation: 'Tekanan tinggi memilih sisi dengan koefisien gas lebih kecil, yaitu produk.' },
  { id: 'k4t3', prompt: 'Kegiatan 4 · Tabel volume 1,3 L (diperbesar).', options: ['4 / 2 · reaktan', '4 / 2 · produk', '4 / 2 · tetap'], answer: '4 / 2 · reaktan', explanation: 'Volume besar menguntungkan sisi dengan koefisien gas lebih besar, yaitu reaktan.' },
  { id: 'k4a1', prompt: 'Jumlah koefisien gas kiri dan kanan untuk N₂ + 3H₂ ⇌ 2NH₃?', options: ['Kiri 4, kanan 2', 'Kiri 2, kanan 4', 'Kiri 3, kanan 2'], answer: 'Kiri 4, kanan 2', explanation: 'Kiri: 1 + 3 = 4; kanan: 2.' },
  { id: 'k4a2', prompt: 'Volume 1,3 L: partikel lebih banyak dan sisi koefisien yang dipilih?', options: ['N₂/H₂; sisi koefisien lebih besar', 'NH₃; sisi koefisien lebih kecil'], answer: 'N₂/H₂; sisi koefisien lebih besar', explanation: 'Tekanan turun menggeser ke sisi gas dengan mol lebih banyak.' },
  { id: 'k4a3', prompt: 'Saat dimampatkan, jumlah NH₃ ...', options: ['Bertambah', 'Berkurang'], answer: 'Bertambah', explanation: 'Kesetimbangan bergeser ke produk.' },
  { id: 'k4a4', prompt: 'Pemampatan menggeser ke ... karena jumlah koefisien gas ...', options: ['Kanan · lebih kecil', 'Kiri · lebih besar'], answer: 'Kanan · lebih kecil', explanation: 'Tekanan naik menggeser ke sisi dengan mol gas lebih sedikit.' },
  { id: 'k4b1', prompt: 'Rumpang tekanan naik · bergeser ke arah ruas dengan koefisien gas lebih ...', options: ['Kecil', 'Besar'], answer: 'Kecil', explanation: 'Tekanan naik memilih sisi dengan jumlah koefisien gas lebih kecil.' },
  { id: 'k4b2', prompt: 'Rumpang tekanan naik · pada reaksi ini bergeser ke ...', options: ['Kanan / produk NH₃', 'Kiri / reaktan N₂ + H₂'], answer: 'Kanan / produk NH₃', explanation: 'Produk memiliki dua mol gas, lebih sedikit dari empat mol reaktan.' },
  { id: 'k4b3', prompt: 'Rumpang tekanan turun · bergeser ke arah ruas dengan koefisien gas lebih ...', options: ['Besar', 'Kecil'], answer: 'Besar', explanation: 'Tekanan turun memilih sisi dengan jumlah koefisien gas lebih besar.' },
  { id: 'k4b4', prompt: 'Rumpang tekanan turun · pada reaksi ini bergeser ke ...', options: ['Kiri / reaktan N₂ + H₂', 'Kanan / produk NH₃'], answer: 'Kiri / reaktan N₂ + H₂', explanation: 'Reaktan memiliki jumlah koefisien gas 4.' },
  { id: 'k5t1', prompt: 'Kegiatan 5 · Tabel tanpa katalis: laju, jumlah setimbang, arah.', options: ['Lambat · tetap · tidak geser', 'Cepat · bertambah · kanan'], answer: 'Lambat · tetap · tidak geser', explanation: 'Tanpa katalis kesetimbangan dicapai lebih lambat; posisi akhirnya sama.' },
  { id: 'k5t2', prompt: 'Kegiatan 5 · Tabel dengan katalis Fe: laju, jumlah setimbang, arah.', options: ['Cepat · tetap · tidak geser', 'Lambat · bertambah · kanan'], answer: 'Cepat · tetap · tidak geser', explanation: 'Katalis mempercepat kedua arah dan tidak mengubah komposisi setimbang.' },
  { id: 'k5a1', prompt: 'Kegiatan 5 · Apakah katalis menambah jumlah NH₃ saat setimbang?', options: ['Tidak; jumlah akhir tetap', 'Ya; produk bertambah'], answer: 'Tidak; jumlah akhir tetap', explanation: 'Katalis tidak mengubah posisi kesetimbangan.' },
  { id: 'k5a2', prompt: 'Kegiatan 5 · Mengapa industri memakai katalis besi?', options: ['Agar kesetimbangan dicapai lebih cepat', 'Agar nilai Kc bertambah'], answer: 'Agar kesetimbangan dicapai lebih cepat', explanation: 'Waktu produksi berkurang karena laju maju dan balik meningkat.' },
  { id: 'k5a3', prompt: 'Kegiatan 5 · Mekanisme katalis yang benar?', options: ['Menyediakan jalur Ea lebih rendah untuk reaksi maju dan balik', 'Hanya mempercepat reaksi maju'], answer: 'Menyediakan jalur Ea lebih rendah untuk reaksi maju dan balik', explanation: 'Penurunan energi aktivasi berlaku seimbang bagi kedua arah.' },
  { id: 'k5b1', prompt: 'Rumpang katalis · Katalis dapat ... laju reaksi.', options: ['Mempercepat', 'Memperlambat'], answer: 'Mempercepat', explanation: 'Energi aktivasi yang lebih rendah mempercepat laju.' },
  { id: 'k5b2', prompt: 'Rumpang katalis · Katalis ... mengubah posisi kesetimbangan.', options: ['Tidak', 'Dapat'], answer: 'Tidak', explanation: 'Katalis tidak menggeser posisi kesetimbangan.' },
  { id: 'k5m1', prompt: 'Latihan SO₃ · Koefisien gas kiri dan kanan?', options: ['3 dan 2', '2 dan 3', '3 dan 3'], answer: '3 dan 2', explanation: 'Kiri: 2 + 1 = 3; kanan: 2.' },
  { id: 'k5m2', prompt: 'Latihan SO₃ · Volume setengah: arah pergeseran?', options: ['Kanan', 'Kiri'], answer: 'Kanan', explanation: 'Volume turun, tekanan naik, dan produk memiliki koefisien lebih kecil.' },
  { id: 'k5m3', prompt: 'Latihan SO₃ · Jumlah SO₃ setelah pergeseran ...', options: ['Bertambah', 'Berkurang'], answer: 'Bertambah', explanation: 'Pergeseran ke kanan membentuk SO₃.' },
  { id: 'k5m4', prompt: 'Latihan CH₄ · Penambahan katalis Pt menggeser kesetimbangan?', options: ['Tidak menggeser', 'Ke kanan', 'Ke kiri'], answer: 'Tidak menggeser', explanation: 'Katalis menaikkan laju maju dan balik dengan seimbang.' },
  { id: 'k5m5', prompt: 'Latihan CH₄ · Pengaruh katalis pada Kc saat suhu konstan?', options: ['Tetap', 'Membesar', 'Mengecil'], answer: 'Tetap', explanation: 'Kc hanya berubah jika suhu berubah.' },
]

function Formula({ children }: { children: ReactNode }) {
  return <span className="module3-formula">{children}</span>
}

function SectionTitle({ number, title }: { number: string; title: string }) {
  return <div className="module2-section-heading"><span className="module2-section-number">{number}</span><h2>{title}</h2></div>
}

function BottleParticles({ hot = false, cold = false }: { hot?: boolean; cold?: boolean }) {
  const no2 = hot ? 17 : cold ? 3 : 9
  const n2o4 = 10
  return (
    <svg viewBox="0 0 360 160" role="img" aria-label="Partikel N2O4 dan NO2 pada suhu berbeda">
      <rect x="7" y="12" width="166" height="135" rx="18" fill={hot ? '#9a3e21' : '#f9fafb'} stroke="#94a3b8" strokeWidth="2" />
      <rect x="187" y="12" width="166" height="135" rx="18" fill={cold ? '#fbfdff' : '#f2d9c8'} stroke="#94a3b8" strokeWidth="2" />
      {Array.from({ length: no2 }, (_, i) => <circle key={`hot-${i}`} cx={25 + (i * 37) % 135} cy={38 + (i * 29) % 90} r="5" fill="#9a3e21" opacity=".8" />)}
      {Array.from({ length: n2o4 }, (_, i) => <g key={`cold-${i}`} transform={`translate(${207 + (i * 43) % 125} ${36 + (i * 31) % 90})`}><circle r="6" fill="#dbe4e9" stroke="#64748b" /><circle cx="10" r="6" fill="#dbe4e9" stroke="#64748b" /></g>)}
      <text x="90" y="156" textAnchor="middle" fill="#334155" fontSize="11">90°C · NO₂ dominan</text>
      <text x="270" y="156" textAnchor="middle" fill="#334155" fontSize="11">0°C · N₂O₄ dominan</text>
    </svg>
  )
}

function ConcentrationDiagram() {
  return <svg viewBox="0 0 450 140" role="img" aria-label="Penambahan Fe3+ membentuk lebih banyak kompleks merah">
    <rect x="5" y="10" width="190" height="115" rx="15" fill="#fffdf3" stroke="#e2e8f0" />
    <rect x="255" y="10" width="190" height="115" rx="15" fill="#fee2e2" stroke="#fecaca" />
    {[[35,38],[83,73],[137,44],[48,96],[158,88],[97,36]].map(([x,y],i) => <circle key={i} cx={x} cy={y} r="8" fill={i%2?'#facc15':'#cbd5e1'} stroke="#64748b" />)}
    {[[290,34],[340,46],[398,31],[300,83],[365,95],[415,78],[340,83],[390,58]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="7" fill="#ef4444"/><circle cx={x+9} cy={y+2} r="5" fill="#b91c1c"/></g>)}
    <text x="100" y="120" textAnchor="middle" fontSize="10" fill="#475569">sebelum ditambah Fe³⁺</text><text x="350" y="120" textAnchor="middle" fontSize="10" fill="#7f1d1d">kompleks merah bertambah</text>
  </svg>
}

function PistonIllustration() {
  return <svg viewBox="0 0 480 205" role="img" aria-label="Tiga tabung piston pada volume berbeda">
    {[0,1,2].map((j) => {
      const x = 25 + j * 155; const top = [22,44,65][j]; const ybottom=145
      const moleculeCounts = [[2,2,5],[3,4,3],[5,5,1]][j]
      return <g key={j}><rect x={x} y={top+14} width="100" height={ybottom-top-14} rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2"/><rect x={x-5} y={top} width="110" height="12" rx="3" fill="#64748b"/><path d={`M${x+50} ${top-5}v-10`} stroke="#475569" strokeWidth="3"/>
        {moleculeCounts.flatMap((count,species)=>Array.from({length:count},(_,i)=><circle key={`${species}-${i}`} cx={x+13+((i*31+species*19)%74)} cy={top+29+((i*23+species*13)%(Math.max(28,ybottom-top-55)))} r={j===0?5:4} fill={['#2563eb','#f59e0b','#16a34a'][species]}/>))}
        <text x={x+50} y="165" textAnchor="middle" fontSize="11" fill="#334155">{['0,3 L · dimampatkan','1,0 L · awal','1,3 L · diperbesar'][j]}</text></g>
    })}
    <circle cx="142" cy="184" r="5" fill="#2563eb"/><text x="151" y="188" fontSize="10" fill="#475569">N₂</text><circle cx="196" cy="184" r="5" fill="#f59e0b"/><text x="205" y="188" fontSize="10" fill="#475569">H₂</text><circle cx="250" cy="184" r="5" fill="#16a34a"/><text x="259" y="188" fontSize="10" fill="#475569">NH₃</text>
    <text x="240" y="202" textAnchor="middle" fontSize="10" fill="#64748b">koefisien gas kiri 4 ⇌ kanan 2</text>
  </svg>
}

function EnergyDiagram() {
  return <svg viewBox="0 0 420 150" role="img" aria-label="Profil energi aktivasi lebih rendah dengan katalis">
    <path d="M45 120H390M55 130V20" fill="none" stroke="#94a3b8" strokeWidth="2"/><path d="M60 115 C105 115 108 32 190 32 S275 114 370 114" fill="none" stroke="#ef4444" strokeWidth="3"/><path d="M60 115 C105 115 115 75 190 75 S280 114 370 114" fill="none" stroke="#2563eb" strokeWidth="3"/>
    <text x="200" y="25" fill="#b91c1c" fontSize="11">tanpa katalis · Ea</text><text x="200" y="70" fill="#1d4ed8" fontSize="11">dengan Fe · Ea lebih rendah</text><text x="60" y="144" fill="#64748b" fontSize="10">reaksi</text><text x="12" y="22" fill="#64748b" fontSize="10">energi</text>
  </svg>
}

function CatalystVessels() {
  return <svg viewBox="0 0 440 150" role="img" aria-label="Perbandingan wadah reaksi tanpa katalis dan dengan katalis besi">
    {[0,1].map((index) => {
      const x = index === 0 ? 50 : 265
      return <g key={index}><path d={`M${x+48} 17h34v27l35 71q4 9-8 9H${x+20}q-12 0-8-9l35-71V17`} fill="#f8fafc" stroke="#64748b" strokeWidth="2"/><rect x={x+26} y="98" width="72" height="18" rx="8" fill={index===1?'#64748b':'#e2e8f0'}/>{[0,1,2,3,4,5].map((particle)=><circle key={particle} cx={x+39+(particle*13)%48} cy={62+(particle*11)%26} r="4" fill={particle%2?'#2563eb':'#f59e0b'}/>)}
      <text x={x+65} y="143" textAnchor="middle" fontSize="10" fill="#334155">{index===0?'Tanpa Katalis · Lama':'Fe · Cepat'}</text></g>
    })}
    <text x="220" y="12" textAnchor="middle" fontSize="10" fill="#64748b">komposisi setimbang akhir sama</text>
  </svg>
}

function MicroParticles({ species, count, tint }: { species: string; count: number; tint: string }) {
  const visible = Math.max(2, Math.min(20, count))
  const gasColors = ['#2563eb', '#f59e0b', '#16a34a']
  const isGasMixture = species.includes('N₂')
  return <svg className="module3-particle-cloud" viewBox="0 0 360 150" role="img" aria-label={`Partikel mikroskopis ${species}: ${count}`}>
    <rect x="3" y="3" width="354" height="144" rx="16" fill={tint} stroke="#cbd5e1" />
    {Array.from({ length: visible }, (_, index) => {
      const x = 22 + (index * 67) % 310; const y = 23 + (index * 41) % 105
      return <g key={index}><circle cx={x} cy={y} r="7" fill={isGasMixture?gasColors[index%gasColors.length]:(index % 2 ? '#facc15' : '#94a3b8')} stroke="#475569"/><circle cx={x+10} cy={y+2} r="5" fill={isGasMixture?gasColors[index%gasColors.length]:(index%3?'#fb7185':'#f87171')} /></g>
    })}
  </svg>
}

function GasParticles({ volume }: { volume: number }) {
  const species = [
    { name: 'N₂', color: '#2563eb', counts: [2,3,6] },
    { name: 'H₂', color: '#f59e0b', counts: [3,5,8] },
    { name: 'NH₃', color: '#16a34a', counts: [8,4,1] },
  ]
  return <svg viewBox="0 0 360 150" role="img" aria-label={`Partikel N2, H2, dan NH3 pada volume ${volume===0?'0,3 L':volume===1?'1,0 L':'1,3 L'}`}>
    {species.flatMap((item,speciesIndex)=>Array.from({length:item.counts[volume]},(_,index)=>{
      const x=22+((index*61+speciesIndex*29)%310); const y=25+((index*37+speciesIndex*23)%105)
      return <g key={`${item.name}-${index}`}><circle cx={x} cy={y} r="7" fill={item.color} stroke="#334155"/><circle cx={x+8} cy={y+2} r="4" fill={item.color}/></g>
    }))}
  </svg>
}

function ReadingTab({ onRead }: { onRead: () => void }) {
  const readRef = useRef<HTMLDivElement>(null)
  const [atEnd, setAtEnd] = useState(false)
  useEffect(() => {
    const node = readRef.current
    if (!node) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setAtEnd(true)
    }, { threshold: 0.1 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return <div className="module3-sections">
    <section className="module2-section"><SectionTitle number="01" title="Tujuan Pembelajaran" /><ul className="module2-list">
      <li>Menjelaskan Asas Le Chatelier dalam sistem kesetimbangan.</li><li>Menganalisis pengaruh perubahan konsentrasi, suhu, tekanan, dan volume terhadap pergeseran kesetimbangan.</li><li>Menjelaskan pengaruh katalis terhadap tercapainya keadaan setimbang.</li><li>Menganalisis penerapan prinsip kesetimbangan kimia dalam kehidupan sehari-hari dan proses industri.</li><li>Menyelesaikan permasalahan terkait pergeseran kesetimbangan berdasarkan persamaan reaksi kimia.</li>
    </ul></section>
    <section className="module2-section"><SectionTitle number="02" title="Petunjuk Pengerjaan" /><ol className="module2-list"><li>Kerjakan seluruh kegiatan dalam LKPD secara individu.</li><li>Bacalah petunjuk dan bahan bacaan dengan cermat.</li><li>Amati gambar, video, atau simulasi yang disajikan.</li><li>Jawablah setiap pertanyaan berdasarkan hasil pengamatan dan pemahaman materi.</li><li>Tuliskan jawaban, perhitungan, dan alasan secara jelas.</li><li>Kerjakan latihan soal dan refleksi secara mandiri.</li></ol></section>

    <section className="module2-section"><SectionTitle number="A" title="Asas Le Chatelier dan Analogi Dinamika Sistem" />
      <p className="module2-paragraph">Sistem kimia yang berada dalam keadaan setimbang dinamis secara kontinu melakukan reaksi maju (<i>forward reaction</i>) dan reaksi balik (<i>reverse reaction</i>) dengan laju yang persis sama. Apabila terhadap sistem yang sedang berada dalam keadaan setimbang ini diberikan suatu aksi, gangguan, atau perubahan kondisi lingkungan, maka sistem tersebut akan memberikan respons berupa tanggapan atau reaksi aksi balasan untuk meminimalkan pengaruh dari gangguan tersebut. Prinsip fundamental ini dirumuskan oleh ilmuwan Prancis <b>Henri Louis Le Chatelier</b> dan dikenal sebagai <b>Asas Le Chatelier</b>.</p>
      <blockquote className="module3-quote"><b>Asas Le Chatelier:</b><br/><i>“Jika suatu sistem kesetimbangan diberikan gangguan atau perubahan kondisi dari luar, sistem akan mengalami pergeseran kesetimbangan ke arah yang dapat mengurangi pengaruh gangguan tersebut hingga tercapai kesetimbangan baru.”</i></blockquote>
    </section>

    <section className="module2-section"><SectionTitle number="B" title="Faktor-Faktor yang Memengaruhi Pergeseran Kesetimbangan" /><p className="module2-paragraph">Sistem kesetimbangan merespons empat variabel utama lingkungan dengan pola pergeseran yang terukur dan konstan:</p>
      <article className="module2-example"><h3>1. Pengaruh Konsentrasi</h3><ul className="module2-list"><li>Apabila konsentrasi salah satu zat <b>ditambah</b>, sistem akan menggeser kesetimbangan <b>menjauhi</b> zat yang ditambah tersebut untuk mengonsumsi kelebihan zat.</li><li>Apabila konsentrasi salah satu zat <b>dikurangi</b>, sistem akan menggeser kesetimbangan <b>mendekati</b> zat yang dikurangi tersebut untuk menggantikan jumlah zat yang hilang.</li></ul><Formula>Fe<sup>3+</sup>(aq) + SCN<sup>−</sup>(aq) ⇌ [Fe(SCN)]<sup>2+</sup>(aq)</Formula><ConcentrationDiagram/><p className="module2-paragraph">Penambahan ion Fe<sup>3+</sup> meningkatkan frekuensi tumbukan dan membentuk lebih banyak ion kompleks merah [Fe(SCN)]<sup>2+</sup>.</p></article>
      <article className="module2-example"><h3>2. Pengaruh Suhu</h3><ul className="module2-list"><li>Apabila suhu sistem <b>dinaikkan</b> (energi kalor ditambahkan), sistem akan menggeser kesetimbangan ke arah reaksi <b>endoterm (ΔH &gt; 0)</b> yang menyerap kalor berlebih.</li><li>Apabila suhu sistem <b>diturunkan</b> (kalor dilepaskan ke lingkungan), sistem akan menggeser kesetimbangan ke arah reaksi <b>eksoterm (ΔH &lt; 0)</b> untuk menghasilkan kalor tambahan.</li></ul><Formula>N<sub>2</sub>O<sub>4</sub>(g) ⇌ 2NO<sub>2</sub>(g) · ΔH = +56,9 kJ</Formula><BottleParticles/></article>
      <article className="module2-example"><h3>3. Pengaruh Tekanan dan Volume (Khusus Sistem Gas)</h3><ul className="module2-list"><li>Perubahan tekanan berbanding terbalik dengan perubahan volume (P ∝ 1/V) berdasarkan hukum gas ideal.</li><li>Apabila <b>tekanan dinaikkan (volume diperkecil)</b>, kesetimbangan bergeser ke arah sisi reaksi yang memiliki <b>jumlah koefisien gas lebih kecil</b>.</li><li>Apabila <b>tekanan diturunkan (volume diperbesar)</b>, kesetimbangan bergeser ke arah sisi reaksi yang memiliki <b>jumlah koefisien gas lebih besar</b>.</li><li>Jika jumlah koefisien gas di ruas kiri (reaktan) sama dengan ruas kanan (produk) (Δn<sub>gas</sub> = 0), perubahan tekanan maupun volume <b>tidak memicu pergeseran kesetimbangan</b>. Zat berwujud padat murni (<i>pure solid</i>) dan cairan murni (<i>pure liquid</i>) diabaikan dalam perhitungan koefisien ini.</li></ul><Formula>N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g)</Formula><PistonIllustration/></article>
      <article className="module2-example"><h3>4. Pengaruh Katalis</h3><ul className="module2-list"><li>Penambahan katalisator <b>tidak mengubah atau menggeser posisi kesetimbangan</b>.</li><li>Katalis bekerja dengan menyediakan jalur reaksi alternatif yang memiliki <b>energi aktivasi (E<sub>a</sub>) lebih rendah</b>. Karena penurunannya sebanding baik untuk reaksi maju maupun reaksi balik, laju kedua arah reaksi meningkat dengan faktor yang sama sehingga kesetimbangan dapat dicapai jauh lebih cepat.</li></ul><Formula>N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g)</Formula><CatalystVessels/><EnergyDiagram/><p className="module2-paragraph">Tanpa katalis, kesetimbangan dicapai lebih lama; dengan katalis besi Fe, lebih cepat. Komposisi akhir tetap sama.</p></article>
    </section>

    <section className="module2-section"><SectionTitle number="C" title="Penerapan Pergeseran Kesetimbangan pada Proses Industri Haber-Bosch" />
      <p className="module2-paragraph">Sintesis amonia cair (NH<sub>3</sub>) dari gas nitrogen (N<sub>2</sub>) dan gas hidrogen (H<sub>2</sub>) merupakan salah satu proses kimia terpenting dalam industri pupuk dan bahan kimia. Reaksi termokimia proses Haber-Bosch dirumuskan sebagai berikut:</p><Formula>N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g) ΔH = −92 kJ</Formula>
      <p className="module2-paragraph">Berdasarkan tinjauan Asas Le Chatelier, pembentukan amonia bersifat eksotermik (ΔH = −92 kJ) dengan pengurangan jumlah mol gas dari 4 mol reaktan menjadi 2 mol produk. Oleh karena itu, kondisi industri dirancang melalui kompromi termodinamika dan kinetika:</p>
      <ol className="module2-list"><li><b>Tekanan Sangat Tinggi (150–300 atm):</b> Kenaikan tekanan mendorong kesetimbangan bergeser kuat ke arah kanan karena koefisien gas produk (2) lebih kecil daripada reaktan (1 + 3 = 4) sehingga memperbesar hasil rendemen NH<sub>3</sub>.</li><li><b>Pengaturan Suhu Moderat / Suhu Kompromi (400°C–500°C):</b> Secara termodinamika, suhu rendah akan menggeser kesetimbangan ke kanan (eksoterm) dan memaksimalkan nilai K. Namun, pada suhu terlalu rendah, laju reaksi berlangsung sangat lambat karena partikel kekurangan energi kinetik. Industri memilih suhu kompromi sebesar 400°C hingga 500°C agar laju pembentukan cukup cepat dengan hasil yang tetap ekonomis.</li><li><b>Penggunaan Katalis Berbasis Besi:</b> Katalis besi (Fe) yang dipromosikan dengan Al<sub>2</sub>O<sub>3</sub> dan K<sub>2</sub>O ditambahkan untuk menurunkan energi aktivasi. Katalis mempercepat pencapaian keadaan setimbang tanpa mengubah atau menggeser nilai hasil akhir.</li><li><b>Pemisahan Produk Kinetik:</b> Gas amonia yang terbentuk secara kontinu dikondensasikan (dicairkan) dan dikeluarkan dari reaktor. Pengurangan konsentrasi NH<sub>3</sub> secara terus-menerus ini memaksa kesetimbangan bergeser tanpa henti ke arah kanan. Sementara itu, sisa gas nitrogen (N<sub>2</sub>) dan gas hidrogen (H<sub>2</sub>) yang belum bereaksi didaur ulang kembali ke dalam reaktor.</li></ol>
    </section>
    <div ref={readRef} className="module3-read-end" aria-hidden="true" />
    <div className="module3-read-action"><button type="button" className="button button-primary" disabled={!atEnd} onClick={onRead}>Saya Sudah Membaca &amp; Memahami Materi</button>{!atEnd && <small>Gulir sampai akhir bahan bacaan untuk mengaktifkan tombol.</small>}</div>
  </div>
}

function StatusPanel({ direction, reason, kc }: { direction: string; reason: string; kc: string }) {
  return <div className="module3-status" aria-live="polite"><div><b>Arah Pergeseran</b><span>{direction}</span></div><div><b>Alasan Berdasarkan Asas Le Chatelier</b><span>{reason}</span></div><div><b>Status Nilai Kc</b><span>{kc}</span></div></div>
}

function SimulationTab() {
  const [factor, setFactor] = useState('concentration')
  const [conc, setConc] = useState(0)
  const [temp, setTemp] = useState(1)
  const [volume, setVolume] = useState(1)
  const [catalyst, setCatalyst] = useState(false)
  const tempNames = ['Air Es · 0°C', 'Suhu Ruang · 25°C', 'Air Panas · 90°C']
  const volNames = ['Dimampatkan · 0,3 L', 'Setimbang awal · 1,0 L', 'Diperbesar · 1,3 L']
  return <section className="module2-section module3-simulation"><SectionTitle number="LAB" title="Laboratorium Pergeseran Kesetimbangan" />
    <div className="module3-tabs" role="tablist" aria-label="Pilih faktor simulasi">{[['concentration','Konsentrasi'],['temperature','Suhu'],['volume','Volume & Tekanan'],['catalyst','Katalis']].map(([key,label])=><button type="button" role="tab" aria-selected={factor===key} className={factor===key?'active':''} key={key} onClick={()=>setFactor(key)}>{label}</button>)}</div>
    {factor==='concentration' && <div className="module3-sim-content">
      <Formula>Fe<sup>3+</sup> + SCN<sup>−</sup> ⇌ [Fe(SCN)]<sup>2+</sup></Formula>
      <div className="module3-sim-controls"><button className="button button-primary" type="button" onClick={()=>setConc((n)=>Math.min(3,n+1))}>Tambah Fe<sup>3+</sup></button><button className="button button-primary" type="button" onClick={()=>setConc((n)=>Math.min(3,n+1))}>Tambah SCN<sup>−</sup></button><button className="button button-primary" type="button" onClick={()=>setConc((n)=>Math.max(-2,n-1))}>Tambah Na<sub>2</sub>HPO<sub>4</sub></button><button type="button" className="button-module2-reset" onClick={()=>setConc(0)}>Reset</button></div>
      <div className="module3-solution" style={{background:`rgba(185, 28, 28, ${Math.max(.04, .08+conc*.13)})`}}><span>Larutan {conc>0?'merah lebih pekat':conc<0?'kuning pucat':'merah jingga'}</span><MicroParticles species="ion dan kompleks" count={10+conc*2} tint={conc>0?'#fee2e2':'#fffbeb'}/></div>
      <StatusPanel direction={conc===0?'Setimbang':conc>0?'Kanan':'Kiri'} reason={conc>0?'Reaktan ditambah, sistem mengonsumsi kelebihan reaktan membentuk kompleks.':'Fe³⁺ dikurangi karena terikat fosfat; sistem membentuk kembali Fe³⁺.'} kc="Tetap (suhu tetap)"/>
    </div>}
    {factor==='temperature' && <div className="module3-sim-content"><Formula>N<sub>2</sub>O<sub>4</sub>(g) ⇌ 2NO<sub>2</sub>(g) ΔH = +56,9 kJ</Formula><div className="module3-sim-controls">{tempNames.map((name,index)=><button type="button" className={`button ${temp===index?'button-primary':'button-module2-reset'}`} key={name} onClick={()=>setTemp(index)}>{name}</button>)}</div><div className="module3-gas-demo" style={{background:temp===2?'#a44728':temp===0?'#fbfdff':'#efd8c8'}}><BottleParticles hot={temp===2} cold={temp===0}/></div><p className="module3-particle-count">Rasio partikel: N₂O₄ {temp===0?'dominan':temp===1?'seimbang':'lebih sedikit'} · NO₂ {temp===0?'sedikit':temp===1?'sedang':'dominan'}</p><StatusPanel direction={temp===1?'Tidak ada gangguan':temp===2?'Kanan (endoterm)':'Kiri (eksoterm)'} reason={temp===2?'Kalor ditambah; sistem menyerap kalor dengan membentuk NO₂.':'Kalor diambil; sistem menghasilkan kalor dengan membentuk N₂O₄.'} kc={temp===1?'Tetap pada suhu ini':temp===2?'Membesar saat dipanaskan':'Mengecil saat didinginkan'}/></div>}
    {factor==='volume' && <div className="module3-sim-content"><Formula>N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g)</Formula><div className="module3-sim-controls">{volNames.map((name,index)=><button type="button" className={`button ${volume===index?'button-primary':'button-module2-reset'}`} key={name} onClick={()=>setVolume(index)}>{name}</button>)}</div><div className={`module3-cylinder piston-${volume}`}><div className="module3-piston-head"/><GasParticles volume={volume}/></div><div className="module3-particle-key"><span><i className="key-n2"/>N₂</span><span><i className="key-h2"/>H₂</span><span><i className="key-nh3"/>NH₃</span></div><div className="module3-coefficient-row"><span>Ruas kiri: 1 + 3 = <b>4</b></span><span>Ruas kanan: <b>2</b></span></div><StatusPanel direction={volume===1?'Setimbang awal':volume===0?'Kanan (produk NH₃)':'Kiri (N₂ + H₂)'} reason={volume===0?'Volume diperkecil/tekanan naik; bergeser ke sisi dengan koefisien gas lebih kecil.':'Volume diperbesar/tekanan turun; bergeser ke sisi dengan koefisien gas lebih besar.'} kc="Tetap (suhu tetap)"/></div>}
    {factor==='catalyst' && <div className="module3-sim-content"><Formula>N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g)</Formula><div className="module3-sim-controls"><button type="button" className={`button ${!catalyst?'button-primary':'button-module2-reset'}`} onClick={()=>setCatalyst(false)}>Tanpa Katalis</button><button type="button" className={`button ${catalyst?'button-primary':'button-module2-reset'}`} onClick={()=>setCatalyst(true)}>Dengan Katalis Besi Fe</button></div><div className={`module3-catalyst-demo ${catalyst?'catalyst-fast':''}`}><div><b>{catalyst?'Dengan Katalis Fe':'Tanpa Katalis'}</b><span>Waktu: {catalyst?'Cepat':'Lama'}</span><MicroParticles species="campuran setimbang" count={12} tint="#f8fafc"/></div><EnergyDiagram/></div><StatusPanel direction="Tidak bergeser" reason="Katalis menurunkan Ea reaksi maju dan balik secara seimbang; hanya waktu mencapai setimbang berubah." kc="Tetap; komposisi akhir sama"/></div>}
  </section>
}

function AnswerCard({ item, value, checked, onChange }: { item: AnswerItem; value: string; checked: boolean; onChange: (value: string) => void }) {
  const correct = value === item.answer
  return <label className="module3-answer"><span>{item.prompt}</span><select disabled={checked} value={value} onChange={(event)=>onChange(event.target.value)}><option value="">Pilih jawaban…</option>{item.options.map((option)=><option key={option}>{option}</option>)}</select>{checked&&<small className={correct?'is-correct':'is-incorrect'}>{correct?'✓ Benar':'✗ Salah'} — <b>Jawaban:</b> {item.answer}<br/><b>Pembahasan:</b> {item.explanation}</small>}</label>
}

function PracticeTab({ userId, onPassed, onScoreChange }: { userId: string; onPassed: (passed: boolean) => void; onScoreChange: (score: number | null) => void }) {
  const [answers, setAnswers] = useState<Record<string,string>>({})
  const [checked, setChecked] = useState(false)
  const [reflection, setReflection] = useState({ understood:'', challenge:'' })
  const score = Math.round(assessment.filter((item)=>answers[item.id]===item.answer).length/assessment.length*100)
  const setAnswer = (id:string,value:string) => setAnswers((prev)=>({...prev,[id]:value}))
  function checkAnswers() {
    setChecked(true)
    saveModule3Flag(module3StorageKey(userId, 'practice-passed'), score>=85)
    saveModule3Score(userId, score)
    onScoreChange(score)
    onPassed(score>=85)
  }
  function restart() { setAnswers({}); setChecked(false); saveModule3Flag(module3StorageKey(userId, 'practice-passed'), false); saveModule3Score(userId, null); onScoreChange(null); onPassed(false) }
  const group = (title:string, ids:string[]) => <section className="module3-activity"><h3>{title}</h3>{assessment.filter((item)=>ids.includes(item.id)).map((item)=><AnswerCard key={item.id} item={item} value={answers[item.id]??''} checked={checked} onChange={(value)=>setAnswer(item.id,value)}/>)}</section>
  return <div className="module3-sections module3-practice-content">
    <section className="module2-section"><SectionTitle number="01" title="Kegiatan 1: Stimulus Pembelajaran Kontekstual (Oksihemoglobin dalam Darah)"/><p className="module2-paragraph">Di paru-paru, kadar oksigen relatif tinggi sehingga hemoglobin mengikat oksigen dan membentuk oksihemoglobin (HbO₂):</p><Formula>Hb(aq) + O<sub>2</sub>(aq) ⇌ HbO<sub>2</sub>(aq)</Formula><p className="module2-paragraph">Sebaliknya, ketika darah mencapai jaringan tubuh, oksigen dilepaskan. Apabila kadar oksigen di sekitar hemoglobin menurun, kesetimbangan reaksi dapat bergeser ke arah pelepasan oksigen.</p>{group('Pertanyaan',[ 'k1a','k1b'])}</section>
    <section className="module2-section"><SectionTitle number="02" title="Kegiatan 2: Perubahan Suhu pada Kesetimbangan"/><Formula>N<sub>2</sub>O<sub>4</sub>(g) ⇌ 2NO<sub>2</sub>(g) ΔH = +56,9 kJ</Formula><a className="module3-video button button-module2-reset" href="https://youtu.be/oC3klPMRnwo" target="_blank" rel="noreferrer">▶ Video referensi Kegiatan 2 ↗</a><p className="module2-paragraph">Gas NO₂ berwarna cokelat pekat dan gas N₂O₄ tidak berwarna. Tabung A dicelupkan ke air panas 90°C dan warnanya menjadi cokelat sangat pekat. Tabung B dicelupkan ke air es 0°C dan warnanya hampir bening.</p><div className="module3-table-wrap"><table className="module3-table"><thead><tr><th>Perlakuan</th><th>Warna awal / akhir dan kondisi</th></tr></thead><tbody>{[['Gas NO₂ awal','k2t1'],['Gas N₂O₄ awal','k2t2'],['Setimbang (suhu ruang)','k2t3'],['Saat dipanaskan (90°C)','k2t4'],['Saat didinginkan (0°C)','k2t5']].map(([label,id])=><tr key={id}><td>{label}</td><td>{assessment.filter(x=>x.id===id).map(item=><AnswerCard key={item.id} item={item} value={answers[item.id]??''} checked={checked} onChange={(value)=>setAnswer(item.id,value)}/>)}</td></tr>)}</tbody></table></div>{group('Pertanyaan Analisis',['k2a1','k2a2','k2a3','k2a4'])}</section>
    <section className="module2-section"><SectionTitle number="03" title="Kegiatan 3: Perubahan Konsentrasi pada Kesetimbangan"/><a className="module3-video button button-module2-reset" href="https://www.youtube.com/watch?v=aWKT4VD5EZk" target="_blank" rel="noreferrer">▶ Video referensi Kegiatan 3 ↗</a><Formula>Fe<sup>3+</sup>(aq) + SCN<sup>−</sup>(aq) ⇌ [Fe(SCN)]<sup>2+</sup>(aq)</Formula><p className="module2-paragraph">Kuning pucat + tak berwarna ⇌ merah pekat.</p><div className="module3-table-wrap"><table className="module3-table"><thead><tr><th>Perlakuan</th><th>Warna dan arah pergeseran</th></tr></thead><tbody>{[['FeCl₃ awal','k3t1'],['KSCN awal','k3t2'],['Tabung 1 (setimbang)','k3t3'],['Tabung 2 (+Fe³⁺)','k3t4'],['Tabung 3 (+SCN⁻)','k3t5'],['Tabung 4 (+Na₂HPO₄)','k3t6']].map(([label,id])=><tr key={id}><td>{label}</td><td>{assessment.filter(x=>x.id===id).map(item=><AnswerCard key={item.id} item={item} value={answers[item.id]??''} checked={checked} onChange={(value)=>setAnswer(item.id,value)}/>)}</td></tr>)}</tbody></table></div>{group('Pertanyaan Analisis',['k3a1','k3a2','k3a3','k3a4'])}{group('Kesimpulan Pengaruh Konsentrasi · Lengkapi bagian rumpang',['k3b1','k3b2','k3b3','k3b4'])}<div className="module3-activity"><h3>Latihan Mandiri (Konsentrasi &amp; Suhu)</h3><p>1. Reaksi A: C(s) + H₂O(g) ⇌ CO(g) + H₂(g). Reaksi B: CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq). Jika pada Reaksi A ditambahkan C(s), dan pada Reaksi B ditambahkan air murni H₂O(l), jelaskan arah pergeseran.</p><p>2. Untuk 2SO₂(g) + O₂(g) ⇌ 2SO₃(g), ΔH = −198 kJ pada volume tetap, analisis pengaruh suhu terhadap pergeseran dan Kc.</p>{group('Jawaban latihan mandiri',['k3m1','k3m2','k3m3','k3m4'])}<Formula>Kc = [SO<sub>3</sub>]<sup>2</sup> / ([SO<sub>2</sub>]<sup>2</sup>[O<sub>2</sub>])</Formula></div></section>
    <section className="module2-section"><SectionTitle number="04" title="Kegiatan 4: Perubahan Volume dan Tekanan pada Kesetimbangan"/><a className="module3-video button button-module2-reset" href="https://youtube.com/watch?v=LLAUPKWfYIQ" target="_blank" rel="noreferrer">▶ Video referensi Kegiatan 4 ↗</a><Formula>N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g)</Formula><div className="module3-table-wrap"><table className="module3-table"><thead><tr><th>Perlakuan</th><th>Koefisien gas / arah</th></tr></thead><tbody>{[['Setimbang (1,0 L)','k4t1'],['Dimampatkan (0,3 L)','k4t2'],['Diperbesar (1,3 L)','k4t3']].map(([label,id])=><tr key={id}><td>{label}</td><td>{assessment.filter(x=>x.id===id).map(item=><AnswerCard key={item.id} item={item} value={answers[item.id]??''} checked={checked} onChange={(value)=>setAnswer(item.id,value)}/>)}</td></tr>)}</tbody></table></div>{group('Pertanyaan Analisis',['k4a1','k4a2','k4a3','k4a4'])}{group('Lengkapi bagian yang rumpang',['k4b1','k4b2','k4b3','k4b4'])}</section>
    <section className="module2-section"><SectionTitle number="05" title="Kegiatan 5: Pengaruh Katalis pada Reaksi Setimbang"/><Formula>N<sub>2</sub>(g) + 3H<sub>2</sub>(g) ⇌ 2NH<sub>3</sub>(g)</Formula><div className="module3-table-wrap"><table className="module3-table"><thead><tr><th>Perlakuan sistem</th><th>Kecepatan, jumlah NH₃ setimbang, arah</th></tr></thead><tbody>{[['Tanpa katalis','k5t1'],['Dengan katalis Fe','k5t2']].map(([label,id])=><tr key={id}><td>{label}</td><td>{assessment.filter(x=>x.id===id).map(item=><AnswerCard key={item.id} item={item} value={answers[item.id]??''} checked={checked} onChange={(value)=>setAnswer(item.id,value)}/>)}</td></tr>)}</tbody></table></div>{group('Pertanyaan Analisis',['k5a1','k5a2','k5a3'])}{group('Kesimpulan Pengaruh Katalis · Lengkapi bagian rumpang',['k5b1','k5b2'])}<div className="module3-activity"><h3>Latihan Soal Mandiri (Tekanan/Volume &amp; Katalis)</h3><p><b>Soal 1.</b> Untuk 2SO₂(g) + O₂(g) ⇌ 2SO₃(g), volume diperkecil menjadi setengah: hitung koefisien gas kiri/kanan, tentukan arah pergeseran, dan jumlah SO₃ yang terbentuk.</p><p><b>Soal 2.</b> Pada CH₄(g) + 2O₂(g) ⇌ CO₂(g) + 2H₂O(g), siswa menambahkan katalis Pt pada suhu konstan: tentukan pergeseran dan pengaruh pada Kc.</p>{group('Jawaban latihan mandiri',['k5m1','k5m2','k5m3','k5m4','k5m5'])}</div></section>
    <section className="module2-section"><SectionTitle number="06" title="Kegiatan 6: Refleksi & Kesimpulan Pembelajaran"/><p className="module2-paragraph">Tuliskan 1 hal baru yang paling Anda pahami dan 1 hal yang menurut Anda paling menantang dari materi hari ini:</p><label className="module3-reflection">Hal yang sudah saya pahami dengan baik<textarea value={reflection.understood} onChange={(event)=>setReflection((r)=>({...r,understood:event.target.value}))} rows={3}/></label><label className="module3-reflection">Hal yang masih perlu saya latih lebih lanjut<textarea value={reflection.challenge} onChange={(event)=>setReflection((r)=>({...r,challenge:event.target.value}))} rows={3}/></label></section>
    <section className="module3-score-area"><button type="button" className="button button-primary" onClick={checkAnswers}>Periksa Jawaban &amp; Pembahasan</button>{checked&&<div className={`module3-score ${score>=85?'passed':''}`} role="status"><b>Skor otomatis: {score}% ({assessment.filter(item=>answers[item.id]===item.answer).length}/{assessment.length})</b><p>{score>=85?'Lulus latihan. Syarat nilai Modul 3 terpenuhi.':'Belum mencapai 85%. Perbaiki jawaban yang salah lalu periksa kembali.'} Pembahasan lengkap setiap butir ditampilkan di bawah jawaban.</p>{score>=85&&<p>Untuk menuntaskan Modul 3, pastikan juga sudah menekan tombol konfirmasi setelah membaca seluruh materi.</p>}</div>}{checked&&<><button type="button" className="button-module2-reset" onClick={()=>{setChecked(false);saveModule3Flag(module3StorageKey(userId, 'practice-passed'),false);saveModule3Score(userId,null);onScoreChange(null);onPassed(false)}}>Perbaiki jawaban</button><button type="button" className="button-module2-reset" onClick={restart}>Ulangi latihan</button></>}</section>
  </div>
}

function Module3Page({ userId, onProgressChange }: Props) {
  const [activeTab, setActiveTab] = useState<'reading'|'simulation'|'practice'>('reading')
  const [readConfirmed, setReadConfirmed] = useState(() => getSavedModule3Flag(module3StorageKey(userId, 'read-confirmed')))
  const [practicePassed, setPracticePassed] = useState(() => getSavedModule3Flag(module3StorageKey(userId, 'practice-passed')))
  const [practiceScore, setPracticeScore] = useState<number | null>(() => getSavedModule3Score(userId))
  const complete = readConfirmed && practicePassed
  useEffect(()=>onProgressChange({ score: practiceScore, complete }),[complete, onProgressChange, practiceScore])
  return <main className="module2-page module3-page">
    <div className="page-heading module2-heading"><a className="back-link" href="#beranda"><span aria-hidden="true">←</span> Beranda</a><div className="section-kicker">MODUL 3 <span className="kicker-line"/></div><h1>Pergeseran <span>Kesetimbangan</span></h1><p>Jelajahi respons kesetimbangan terhadap perubahan konsentrasi, suhu, tekanan, volume, dan katalis.</p></div>
    <div className="module3-overall-status" role="status"><b>{complete?'Modul 3 selesai ✓':'Prasyarat UH · Modul 3 belum selesai'}</b><span>Bacaan: {readConfirmed?'selesai':'belum selesai'} · Latihan: {practicePassed?'minimal 85% ✓':'minimal 85% diperlukan'}</span></div>
    <div className="module3-tabs module3-main-tabs" role="tablist" aria-label="Bagian Modul 3">
      <button type="button" role="tab" aria-selected={activeTab==='reading'} className={activeTab==='reading'?'active':''} onClick={()=>setActiveTab('reading')}>01 · Bahan Bacaan</button>
      <button type="button" role="tab" aria-selected={activeTab==='simulation'} className={activeTab==='simulation'?'active':''} onClick={()=>setActiveTab('simulation')}>02 · Simulasi</button>
      <button type="button" role="tab" aria-selected={activeTab==='practice'} className={activeTab==='practice'?'active':''} onClick={()=>setActiveTab('practice')}>03 · Latihan &amp; LKPD</button>
    </div>
    {activeTab==='reading'&&<ReadingTab onRead={()=>{saveModule3Flag(module3StorageKey(userId, 'read-confirmed'),true);setReadConfirmed(true);window.scrollTo({top:0,behavior:'smooth'})}}/>}
    {activeTab==='simulation'&&<SimulationTab/>}
    {activeTab==='practice'&&<PracticeTab userId={userId} onPassed={setPracticePassed} onScoreChange={setPracticeScore}/>}
  </main>
}

export default Module3Page
