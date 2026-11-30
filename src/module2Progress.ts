export const MODULE2_PASS_MARK = 85

export type Module2Progress = {
  isBacaanSelesai: boolean
  skorLatihan: number | null
  isLatihanLulus: boolean
  isModul2Lulus: boolean
}

export const emptyModule2Progress: Module2Progress = {
  isBacaanSelesai: false,
  skorLatihan: null,
  isLatihanLulus: false,
  isModul2Lulus: false,
}

export function isModule2Passed(progress: Pick<Module2Progress, 'isBacaanSelesai' | 'skorLatihan'>) {
  return progress.isBacaanSelesai
    && progress.skorLatihan !== null
    && progress.skorLatihan >= MODULE2_PASS_MARK
}

function storageKey(userId: string) {
  return `equilab:module2-progress:${encodeURIComponent(userId)}`
}

export function readModule2Progress(userId: string): { progress: Module2Progress; error: string | null } {
  let serialized: string | null
  try {
    serialized = localStorage.getItem(storageKey(userId))
  } catch (error) {
    return {
      progress: emptyModule2Progress,
      error: error instanceof Error ? `Progres tidak dapat dibaca dari penyimpanan lokal: ${error.message}` : 'Progres tidak dapat dibaca dari penyimpanan lokal.',
    }
  }

  if (!serialized) return { progress: emptyModule2Progress, error: null }

  try {
    const saved: unknown = JSON.parse(serialized)
    if (typeof saved !== 'object' || saved === null) {
      throw new Error('Format data progres tidak valid.')
    }

    const data = saved as Record<string, unknown>
    const score = data.skorLatihan
    const validScore = typeof score === 'number' && Number.isFinite(score) && score >= 0 && score <= 100
    const progress: Module2Progress = {
      isBacaanSelesai: data.isBacaanSelesai === true,
      skorLatihan: validScore ? score : null,
      isLatihanLulus: validScore && score >= MODULE2_PASS_MARK,
      isModul2Lulus: isModule2Passed({
        isBacaanSelesai: data.isBacaanSelesai === true,
        skorLatihan: validScore ? score : null,
      }),
    }
    return { progress, error: null }
  } catch (error) {
    return {
      progress: emptyModule2Progress,
      error: error instanceof Error ? `Data progres Modul 2 rusak: ${error.message}` : 'Data progres Modul 2 tidak dapat dibaca.',
    }
  }
}

export function saveModule2Progress(userId: string, progress: Module2Progress): string | null {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(progress))
    return null
  } catch (error) {
    return error instanceof Error
      ? `Progres tidak dapat disimpan di penyimpanan lokal: ${error.message}`
      : 'Progres tidak dapat disimpan di penyimpanan lokal.'
  }
}
