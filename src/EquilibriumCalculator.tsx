import { useState, type FormEvent } from 'react'
import {
  calculateEquilibriumConstant,
  getCalculationSpecies,
  parseReactionEquation,
  type CalculationTerm,
  type EquilibriumCalculation,
  type EquilibriumKind,
  type ReactionSpecies,
} from './equilibriumMath'

const reactionPresets = [
  { id: 'ammonia', equation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)' },
  { id: 'nitrogen-dioxide', equation: 'N₂O₄(g) ⇌ 2NO₂(g)' },
  { id: 'calcium-carbonate', equation: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)' },
  { id: 'water-gas', equation: 'C(s) + H₂O(g) ⇌ CO(g) + H₂(g)' },
  { id: 'iron-thiocyanate', equation: 'Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq)' },
]

const numberFormatter = new Intl.NumberFormat('id-ID', { maximumSignificantDigits: 6 })

function formatNumber(value: number) {
  return numberFormatter.format(value)
}

function SpeciesFactors({
  terms,
  kind,
  showValues = false,
}: {
  terms: (ReactionSpecies | CalculationTerm)[]
  kind: EquilibriumKind
  showValues?: boolean
}) {
  if (terms.length === 0) return <span>1</span>

  return <>
    {terms.map((term, index) => {
      const calculationTerm = 'value' in term ? term : null
      const base = showValues && calculationTerm
        ? `(${formatNumber(calculationTerm.value)})`
        : kind === 'Kc' ? `[${term.name}]` : `P(${term.name})`
      return <span key={`${term.key}-${index}`}>
        {index > 0 && <span> × </span>}
        {base}
        {term.coefficient !== 1 && <sup>{formatNumber(term.coefficient)}</sup>}
      </span>
    })}
  </>
}

function PoweredFactors({ terms }: { terms: CalculationTerm[] }) {
  if (terms.length === 0) return <span>1</span>

  return <>
    {terms.map((term, index) => <span key={`${term.key}-${index}`}>
      {index > 0 && <span> × </span>}
      ({formatNumber(term.value)})
      {term.coefficient !== 1 && <sup>{formatNumber(term.coefficient)}</sup>}
    </span>)}
  </>
}

function ReactionResult({ calculation }: { calculation: EquilibriumCalculation }) {
  const symbol = calculation.kind === 'Kc' ? 'Kc' : 'Kp'
  const meaning = calculation.value > 1
    ? 'Nilai K lebih besar dari 1, sehingga produk relatif lebih dominan pada keadaan setimbang.'
    : calculation.value < 1
      ? 'Nilai K lebih kecil dari 1, sehingga reaktan relatif lebih dominan pada keadaan setimbang.'
      : 'Nilai K = 1, sehingga komposisi produk dan reaktan relatif sebanding pada keadaan setimbang.'

  return <section className="m2-calc-result" aria-labelledby="m2-calc-result-title" aria-live="polite">
    <h3 id="m2-calc-result-title">Perhitungan berhasil!</h3>
    <ol className="m2-calc-steps">
      <li>
        <b>Persamaan reaksi</b>
        <p>{calculation.reaction.equation}</p>
      </li>
      <li>
        <b>Ekspresi {symbol}</b>
        <div className="m2-calc-fraction"><span><SpeciesFactors terms={calculation.numeratorTerms} kind={calculation.kind} /></span><span><SpeciesFactors terms={calculation.denominatorTerms} kind={calculation.kind} /></span></div>
      </li>
      <li>
        <b>Substitusi nilai</b>
        <div className="m2-calc-fraction"><span><SpeciesFactors terms={calculation.numeratorTerms} kind={calculation.kind} showValues /></span><span><SpeciesFactors terms={calculation.denominatorTerms} kind={calculation.kind} showValues /></span></div>
      </li>
      <li>
        <b>Hitung setiap faktor, lalu bagi</b>
        <p>Pembilang: <PoweredFactors terms={calculation.numeratorTerms} /> = {formatNumber(calculation.numeratorValue)}.</p>
        <p>Penyebut: <PoweredFactors terms={calculation.denominatorTerms} /> = {formatNumber(calculation.denominatorValue)}.</p>
        <p className="m2-calc-working">
          {formatNumber(calculation.numeratorValue)} ÷ {formatNumber(calculation.denominatorValue)} = {formatNumber(calculation.value)}
        </p>
      </li>
    </ol>
    <p className="m2-calc-final"><b>{symbol} = {formatNumber(calculation.value)}</b></p>
    <p className="m2-calc-meaning">{meaning}</p>
  </section>
}

function EquilibriumCalculator() {
  const [kind, setKind] = useState<EquilibriumKind>('Kc')
  const [presetId, setPresetId] = useState(reactionPresets[0].id)
  const [equation, setEquation] = useState(reactionPresets[0].equation)
  const [values, setValues] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [calculation, setCalculation] = useState<EquilibriumCalculation | null>(null)

  const parsed = parseReactionEquation(equation)
  const speciesSelection = parsed.ok ? getCalculationSpecies(parsed.reaction, kind) : null
  const unit = kind === 'Kc' ? 'mol/L' : 'atm'

  function chooseKind(nextKind: EquilibriumKind) {
    setKind(nextKind)
    setValues({})
    setFormError('')
    setCalculation(null)
  }

  function choosePreset(id: string) {
    setPresetId(id)
    const preset = reactionPresets.find((candidate) => candidate.id === id)
    setEquation(preset?.equation ?? '')
    setValues({})
    setFormError('')
    setCalculation(null)
  }

  function updateEquation(nextEquation: string) {
    setEquation(nextEquation)
    setPresetId('custom')
    setValues({})
    setFormError('')
    setCalculation(null)
  }

  function updateValue(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
    setFormError('')
    setCalculation(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!parsed.ok) {
      setFormError(parsed.error)
      setCalculation(null)
      return
    }

    const result = calculateEquilibriumConstant(parsed.reaction, kind, values)
    if (!result.ok) {
      setFormError(result.error)
      setCalculation(null)
      return
    }

    setFormError('')
    setCalculation(result.calculation)
  }

  return <section className="m2-calculator" aria-labelledby="m2-calculator-title">
    <div className="m2-calc-heading">
      <span className="m2-eyebrow">LATIHAN INTERAKTIF</span>
      <h2 id="m2-calculator-title">Kalkulator Kesetimbangan</h2>
      <p>Coba hitung nilai tetapan kesetimbangan Kc dan Kp berdasarkan konsentrasi atau tekanan parsial zat pada keadaan setimbang.</p>
    </div>

    <div className="m2-calc-tabs" role="group" aria-label="Jenis tetapan kesetimbangan">
      <button type="button" className={kind === 'Kc' ? 'active' : ''} aria-pressed={kind === 'Kc'} onClick={() => chooseKind('Kc')}>Kalkulator Kc</button>
      <button type="button" className={kind === 'Kp' ? 'active' : ''} aria-pressed={kind === 'Kp'} onClick={() => chooseKind('Kp')}>Kalkulator Kp</button>
    </div>

    <form className="m2-calc-form" onSubmit={handleSubmit} noValidate>
      <div className="m2-calc-reaction-fields">
        <label className="m2-calc-field" htmlFor="m2-calc-preset">
          <span>Pilih contoh reaksi</span>
          <select id="m2-calc-preset" value={presetId} onChange={(event) => choosePreset(event.target.value)}>
            <option value="custom">Persamaan manual</option>
            {reactionPresets.map((preset) => <option value={preset.id} key={preset.id}>{preset.equation}</option>)}
          </select>
        </label>
        <label className="m2-calc-field" htmlFor="m2-calc-equation">
          <span>Persamaan reaksi kesetimbangan</span>
          <input id="m2-calc-equation" type="text" value={equation} onChange={(event) => updateEquation(event.target.value)} aria-describedby="m2-calc-equation-note" />
        </label>
      </div>
      <p id="m2-calc-equation-note" className="m2-calc-note">Cantumkan fase setiap zat, misalnya (g), (aq), (s), atau (l), serta pisahkan zat dengan tanda +.</p>

      {parsed.ok && speciesSelection && speciesSelection.included.length > 0 && (
        <fieldset className="m2-calc-inputs">
          <legend>Data setimbang ({unit})</legend>
          <div className="m2-calc-input-grid">
            {speciesSelection.included.map((species, index) => {
              const id = `m2-calc-value-${index}`
              return <label className="m2-calc-field" htmlFor={id} key={species.key}>
                <span>{kind === 'Kc' ? `[${species.name}]` : `P(${species.name})`} <small>({species.phase})</small></span>
                <div className="m2-calc-input-unit">
                  <input id={id} type="text" inputMode="decimal" autoComplete="off" value={values[species.key] ?? ''} onChange={(event) => updateValue(species.key, event.target.value)} aria-label={`${kind} ${species.name} ${unit}`} />
                  <span>{unit}</span>
                </div>
              </label>
            })}
          </div>
        </fieldset>
      )}

      {speciesSelection && speciesSelection.excluded.length > 0 && (
        <p className="m2-calc-note">Tidak dimasukkan ke {kind}: {speciesSelection.excluded.map((species) => `${species.name}(${species.phase})`).join(', ')}.</p>
      )}
      {parsed.ok && speciesSelection?.included.length === 0 && (
        <p className="m2-calc-error" role="status">Persamaan ini tidak memiliki zat yang dapat dimasukkan ke dalam {kind}.</p>
      )}
      {!parsed.ok && <p className="m2-calc-note" role="status">{parsed.error}</p>}

      <button className="button button-primary m2-calc-submit" type="submit" disabled={!parsed.ok || !speciesSelection?.included.length}>
        Hitung Tetapan Kesetimbangan
      </button>
      {formError && <p className="m2-calc-error" role="alert">{formError} Periksa kembali nilai yang kamu masukkan.</p>}
    </form>

    {calculation && <ReactionResult calculation={calculation} />}
  </section>
}

export default EquilibriumCalculator