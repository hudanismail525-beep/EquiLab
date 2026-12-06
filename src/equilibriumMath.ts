export type EquilibriumKind = 'Kc' | 'Kp'
export type SpeciesPhase = 'g' | 'aq' | 's' | 'l'

export type ReactionSpecies = {
  name: string
  phase: SpeciesPhase
  coefficient: number
  key: string
}

export type ParsedReaction = {
  equation: string
  reactants: ReactionSpecies[]
  products: ReactionSpecies[]
}

export type ReactionParseResult =
  | { ok: true; reaction: ParsedReaction }
  | { ok: false; error: string }

export type CalculationTerm = ReactionSpecies & {
  value: number
  poweredValue: number
}

export type EquilibriumCalculation = {
  kind: EquilibriumKind
  reaction: ParsedReaction
  numeratorTerms: CalculationTerm[]
  denominatorTerms: CalculationTerm[]
  numeratorValue: number
  denominatorValue: number
  value: number
}

export type CalculationResult =
  | { ok: true; calculation: EquilibriumCalculation }
  | { ok: false; error: string }

function parseSide(side: string): ReactionSpecies[] | null {
  const terms = side.split(/\s*\+\s*(?=(?:\d+(?:[.,]\d+)?\s*)?[^+()]+\((?:g|aq|s|l)\))/i)
  if (terms.length === 0) return null

  const species: ReactionSpecies[] = []
  for (const rawTerm of terms) {
    const match = rawTerm.trim().match(/^(?:(\d+(?:[.,]\d+)?)\s*)?(.+?)\s*\((g|aq|s|l)\)$/i)
    if (!match) return null

    const coefficient = match[1] ? Number(match[1].replace(',', '.')) : 1
    const name = match[2].trim()
    const phase = match[3].toLowerCase() as SpeciesPhase
    if (!name || !Number.isFinite(coefficient) || coefficient <= 0) return null
    species.push({ name, phase, coefficient, key: `${name}(${phase})` })
  }
  return species
}

export function parseReactionEquation(equation: string): ReactionParseResult {
  const arrows = equation.match(/<=>|<->|⇌|⇄|↔/g) ?? []
  if (arrows.length !== 1) {
    return { ok: false, error: 'Persamaan harus memiliki satu tanda panah kesetimbangan (⇌).' }
  }

  const [left, right] = equation.split(/<=>|<->|⇌|⇄|↔/)
  const reactants = parseSide(left.trim())
  const products = parseSide(right.trim())
  if (!reactants?.length || !products?.length) {
    return { ok: false, error: 'Periksa kembali rumus zat, koefisien, dan fase (g), (aq), (s), atau (l).' }
  }

  return {
    ok: true,
    reaction: { equation: equation.trim(), reactants, products },
  }
}

function isIncluded(phase: SpeciesPhase, kind: EquilibriumKind) {
  return kind === 'Kc' ? phase === 'g' || phase === 'aq' : phase === 'g'
}

export function getCalculationSpecies(reaction: ParsedReaction, kind: EquilibriumKind) {
  const uniqueSpecies = new Map<string, ReactionSpecies>()
  for (const species of [...reaction.reactants, ...reaction.products]) {
    if (!uniqueSpecies.has(species.key)) uniqueSpecies.set(species.key, species)
  }

  const all = [...uniqueSpecies.values()]
  return {
    included: all.filter((species) => isIncluded(species.phase, kind)),
    excluded: all.filter((species) => !isIncluded(species.phase, kind)),
  }
}

function multiplyTerms(terms: CalculationTerm[]) {
  return terms.reduce((product, term) => product * term.poweredValue, 1)
}

export function calculateEquilibriumConstant(
  reaction: ParsedReaction,
  kind: EquilibriumKind,
  rawValues: Record<string, string>,
): CalculationResult {
  const selectedSpecies = getCalculationSpecies(reaction, kind).included
  if (selectedSpecies.length === 0) {
    return { ok: false, error: `Persamaan ini tidak memiliki zat yang dapat dimasukkan ke dalam ${kind}.` }
  }

  const values = new Map<string, number>()
  for (const species of selectedSpecies) {
    const rawValue = rawValues[species.key]?.trim() ?? ''
    if (!rawValue) {
      return { ok: false, error: `Masukkan nilai setimbang untuk ${species.name}(${species.phase}).` }
    }
    if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/.test(rawValue)) {
      return { ok: false, error: `Format angka ${species.name} tidak valid. Gunakan angka positif atau nol.` }
    }

    const value = Number(rawValue.replace(',', '.'))
    if (!Number.isFinite(value) || value < 0) {
      return { ok: false, error: `Nilai ${species.name} harus berupa angka nol atau lebih.` }
    }
    values.set(species.key, value)
  }

  const relevantReactants = reaction.reactants.filter((species) => isIncluded(species.phase, kind))
  for (const species of relevantReactants) {
    if (values.get(species.key) === 0) {
      return { ok: false, error: `Nilai ${species.name}(${species.phase}) pada penyebut tidak boleh nol.` }
    }
  }

  const makeTerms = (speciesList: ReactionSpecies[]) => speciesList
    .filter((species) => isIncluded(species.phase, kind))
    .map((species) => {
      const value = values.get(species.key) ?? 0
      return { ...species, value, poweredValue: value ** species.coefficient }
    })

  const numeratorTerms = makeTerms(reaction.products)
  const denominatorTerms = makeTerms(reaction.reactants)
  const numeratorValue = multiplyTerms(numeratorTerms)
  const denominatorValue = multiplyTerms(denominatorTerms)
  const value = numeratorValue / denominatorValue

  if (!Number.isFinite(numeratorValue) || !Number.isFinite(denominatorValue) || !Number.isFinite(value)) {
    return { ok: false, error: 'Hasil berada di luar rentang angka yang dapat dihitung. Periksa kembali nilainya.' }
  }

  return {
    ok: true,
    calculation: { kind, reaction, numeratorTerms, denominatorTerms, numeratorValue, denominatorValue, value },
  }
}