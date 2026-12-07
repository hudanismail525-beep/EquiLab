export type RandomizedExerciseAttempt = {
  questionOrder: string[]
  optionOrders: Record<string, string[]>
  answers: Record<string, unknown>
  activeIndex?: number
  answerChecked?: boolean
  submitted?: boolean
  answerResults?: Record<string, boolean> | null
}

export type RandomizedExerciseLayout = Pick<RandomizedExerciseAttempt, 'questionOrder' | 'optionOrders'>

function storageKey(userId: string, exerciseId: string) {
  return `equilab:exercise:${encodeURIComponent(userId)}:${exerciseId}`
}

export function shuffle<T>(values: T[]): T[] {
  const shuffled = [...values]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

export function createRandomizedExerciseLayout(
  questionIds: string[],
  optionIds: Record<string, string[]> = {},
): RandomizedExerciseLayout {
  return {
    questionOrder: shuffle(questionIds),
    optionOrders: Object.fromEntries(
      Object.entries(optionIds).map(([questionId, ids]) => [questionId, shuffle(ids)]),
    ),
  }
}

export function isPermutation(value: unknown, expected: string[]): value is string[] {
  return Array.isArray(value)
    && value.length === expected.length
    && new Set(value).size === expected.length
    && value.every((item) => typeof item === 'string')
    && expected.every((item) => value.includes(item))
}

export function readRandomizedExercise(userId: string, exerciseId: string): RandomizedExerciseAttempt | null {
  try {
    const serialized = localStorage.getItem(storageKey(userId, exerciseId))
    if (!serialized) return null
    const saved: unknown = JSON.parse(serialized)
    if (typeof saved !== 'object' || saved === null) return null
    const attempt = saved as RandomizedExerciseAttempt
    if (!Array.isArray(attempt.questionOrder) || typeof attempt.answers !== 'object' || attempt.answers === null) return null
    return attempt
  } catch {
    return null
  }
}

export function saveRandomizedExercise(
  userId: string,
  exerciseId: string,
  attempt: RandomizedExerciseAttempt,
): string | null {
  try {
    localStorage.setItem(storageKey(userId, exerciseId), JSON.stringify(attempt))
    return null
  } catch (error) {
    return error instanceof Error ? error.message : 'Pengerjaan latihan tidak dapat disimpan.'
  }
}

export function clearRandomizedExercise(userId: string, exerciseId: string) {
  try {
    localStorage.removeItem(storageKey(userId, exerciseId))
  } catch {
    return
  }
}
