export type Module3ProgressUpdate = { score: number | null; readConfirmed: boolean; complete: boolean }

export function module3StorageKey(userId: string, key: string) {
  return `equilab:module3:${encodeURIComponent(userId)}:${key}`
}

export function getSavedModule3Flag(key: string) {
  try {
    return window.localStorage.getItem(key) === 'true'
  } catch (error) {
    console.error('Tidak dapat membaca progres Modul 3:', error)
    return false
  }
}

export function saveModule3Flag(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, String(value))
  } catch (error) {
    console.error('Tidak dapat menyimpan progres Modul 3:', error)
  }
}

export function getSavedModule3Score(userId: string) {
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

export function saveModule3Score(userId: string, score: number | null) {
  try {
    const key = module3StorageKey(userId, 'practice-score')
    if (score === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, String(score))
  } catch (error) {
    console.error('Tidak dapat menyimpan skor Modul 3:', error)
  }
}

export function readModule3Progress(userId: string) {
  const score = getSavedModule3Score(userId)
  const passed = score !== null && score >= 85
  const readConfirmed = getSavedModule3Flag(module3StorageKey(userId, 'read-confirmed'))
  return { score, passed, readConfirmed, complete: passed && readConfirmed }
}
