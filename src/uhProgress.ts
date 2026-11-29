export type UHPrerequisites = {
  module1Complete: boolean
  module2Complete: boolean
  module3Complete: boolean
  devMode: boolean
  visitedSlides: number[]
}

export const emptyUHPrerequisites: UHPrerequisites = {
  module1Complete: false,
  module2Complete: false,
  module3Complete: false,
  devMode: false,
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
      ? [...new Set(data.visitedSlides.filter((index): index is number => Number.isInteger(index) && index >= 0))]
      : []
    return {
      value: {
        module1Complete: data.module1Complete === true,
        module2Complete: data.module2Complete === true,
        module3Complete: data.module3Complete === true,
        devMode: data.devMode === true,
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
