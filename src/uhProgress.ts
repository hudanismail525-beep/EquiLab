export type UHPrerequisites = {
  module1Complete: boolean
  module2Complete: boolean
  module3Complete: boolean
  module3ReadComplete: boolean
  module3Score: number | null
  visitedSlides: number[]
}

export const MODULE1_SLIDE_COUNT = 8

export const emptyUHPrerequisites: UHPrerequisites = {
  module1Complete: false,
  module2Complete: false,
  module3Complete: false,
  module3ReadComplete: false,
  module3Score: null,
  visitedSlides: [],
}

function storageKey(userId: string) {
  return `equilab:uh-prerequisites:${encodeURIComponent(userId)}`
}

export function readUHPrerequisites(userId: string): { value: UHPrerequisites; error: string | null } {
  try {
    const serialized = localStorage.getItem(storageKey(userId))
    if (!serialized) return { value: emptyUHPrerequisites, error: null }
    const saved: unknown = JSON.parse(serialized)
    if (typeof saved !== 'object' || saved === null) throw new Error('Format progres UH tidak valid.')
    const data = saved as Record<string, unknown>
    const visitedSlides = Array.isArray(data.visitedSlides)
      ? [...new Set(data.visitedSlides.filter(
        (index): index is number => Number.isInteger(index) && index >= 0 && index < MODULE1_SLIDE_COUNT,
      ))]
      : []
    const rawModule3Score = data.module3Score
    const module3Score = typeof rawModule3Score === 'number'
      && Number.isFinite(rawModule3Score)
      && rawModule3Score >= 0
      && rawModule3Score <= 100
      ? rawModule3Score
      : null
    const module3ReadComplete = data.module3ReadComplete === true
    return {
      value: {
        module1Complete: data.module1Complete === true && visitedSlides.length >= MODULE1_SLIDE_COUNT,
        module2Complete: data.module2Complete === true,
        module3Complete: data.module3Complete === true
          && module3ReadComplete
          && module3Score !== null
          && module3Score >= 85,
        module3ReadComplete,
        module3Score,
        visitedSlides,
      },
      error: null,
    }
  } catch (error) {
    return {
      value: emptyUHPrerequisites,
      error: error instanceof Error ? `Progres prasyarat UH tidak dapat dibaca: ${error.message}` : 'Progres prasyarat UH tidak dapat dibaca.',
    }
  }
}

export function saveUHPrerequisites(userId: string, value: UHPrerequisites): string | null {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(value))
    return null
  } catch (error) {
    return error instanceof Error
      ? `Progres prasyarat UH tidak dapat disimpan: ${error.message}`
      : 'Progres prasyarat UH tidak dapat disimpan.'
  }
}
