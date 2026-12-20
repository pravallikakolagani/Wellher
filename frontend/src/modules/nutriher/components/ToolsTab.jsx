import { useMemo, useState } from 'react'
import { requestPantrySuggestions } from '../services/nutriherService'

const PANTRY_PRESETS = [
  'rice',
  'toor dal',
  'moong dal',
  'onion',
  'tomato',
  'ragi flour',
  'oats',
  'milk',
  'curd',
  'banana',
  'eggs',
  'peanuts',
  'lemon',
  'soya chunks',
]

function ToolsTab({ foods, substitutions, onQuickAddFood }) {
  const [foodQuery, setFoodQuery] = useState('')
  const [regionFilter, setRegionFilter] = useState('all')
  const [swapQuery, setSwapQuery] = useState('')
  const [pantryInput, setPantryInput] = useState('')
  const [selectedIngredients, setSelectedIngredients] = useState(['rice', 'toor dal', 'onion', 'tomato'])
  const [pantryResults, setPantryResults] = useState([])
  const [pantrySearched, setPantrySearched] = useState(false)

  const filteredFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase()
    return foods.filter((f) => {
      const regionOk = regionFilter === 'all' || f.region === regionFilter
      const queryOk =
        !q ||
        f.name.toLowerCase().includes(q) ||
        (f.regional_name || '').toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      return regionOk && queryOk
    })
  }, [foods, foodQuery, regionFilter])

  const filteredSwaps = useMemo(() => {
    const q = swapQuery.trim().toLowerCase()
    if (!q) return substitutions
    return substitutions.filter(
      (s) =>
        s.original_food.toLowerCase().includes(q) ||
        s.healthier_option.toLowerCase().includes(q) ||
        s.affordable_option.toLowerCase().includes(q),
    )
  }, [substitutions, swapQuery])

  const toggleIngredient = (ing) => {
    setSelectedIngredients((prev) =>
      prev.includes(ing) ? prev.filter((x) => x !== ing) : [...prev, ing],
    )
  }

  const addCustomIngredient = (e) => {
    e.preventDefault()
    const clean = pantryInput.trim().toLowerCase()
    if (clean && !selectedIngredients.includes(clean)) {
      setSelectedIngredients((prev) => [...prev, clean])
    }
    setPantryInput('')
  }

  const handlePantrySuggest = async () => {
    const data = await requestPantrySuggestions(selectedIngredients, foods)
    setPantryResults(data.suggestions || [])
    setPantrySearched(true)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Pantry-to-Meal */}
      <div className="nh-card nh-card--mint">
        <div className="nh-card-head">
          <div>
            <h2 className="nh-card-title">🧺 Pantry-to-Meal Finder</h2>
            <p className="nh-card-sub">
              Pick the ingredients you already have at home to discover matching Indian dishes.
            </p>
          </div>
          <button
            type="button"
            className="wh-btn wh-btn-nutri"
            onClick={handlePantrySuggest}
            disabled={selectedIngredients.length === 0}
          >
            Find Recipes
          </button>
        </div>

        <form onSubmit={addCustomIngredient} className="nh-form-row" style={{ marginBottom: '0.6rem' }}>
          <div className="nh-field" style={{ maxWidth: '300px' }}>
            <label htmlFor="nh-pantry-input">Add custom ingredient</label>
            <input
              id="nh-pantry-input"
              className="nh-input"
              placeholder="e.g., spinach, chickpeas, potato"
              value={pantryInput}
              onChange={(e) => setPantryInput(e.target.value)}
            />
          </div>
          <button type="submit" className="nh-btn-sm">
            + Add Ingredient
          </button>
        </form>

        <div className="nh-chips">
          {Array.from(new Set([...PANTRY_PRESETS, ...selectedIngredients])).map((ing) => (
            <button
              key={ing}
              type="button"
              onClick={() => toggleIngredient(ing)}
              className={`nh-chip nh-chip--select ${selectedIngredients.includes(ing) ? 'active' : ''}`}
            >
              {selectedIngredients.includes(ing) ? '✓ ' : ''}
              {ing}
            </button>
          ))}
        </div>

        {pantrySearched && (
          <div className="nh-grid-3" style={{ marginTop: '0.9rem' }}>
            {pantryResults.length === 0 ? (
              <div className="nh-empty" style={{ gridColumn: '1 / -1' }}>
                No matching dishes found. Try adding staples like rice, dal, onion, or oats.
              </div>
            ) : (
              pantryResults.map((rec) => (
                <div key={rec.id} className="nh-item-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4>{rec.name}</h4>
                    <span className="wh-badge wh-badge-nutri">{rec.match_percent}% match</span>
                  </div>
                  <span className="nh-item-alias">
                    Matched: {rec.matched_ingredients.join(', ')}
                  </span>
                  {rec.missing_ingredients?.length > 0 && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--wh-text-subtle)' }}>
                      Missing: {rec.missing_ingredients.slice(0, 3).join(', ')}
                    </span>
                  )}
                  <div className="nh-item-macros">
                    <span>{rec.calories} kcal</span>
                    <span>• P {rec.protein_g}g</span>
                    <span>• ~₹{rec.estimated_cost_inr}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Food Substitution AI */}
      <div className="nh-card">
        <div className="nh-card-head">
          <div>
            <h2 className="nh-card-title">🔄 Food Substitution Guide</h2>
            <p className="nh-card-sub">
              Healthier and more affordable swaps for everyday foods.
            </p>
          </div>
          <input
            className="nh-input"
            style={{ maxWidth: '250px' }}
            placeholder="Search e.g. chips, bread, paneer..."
            value={swapQuery}
            onChange={(e) => setSwapQuery(e.target.value)}
            aria-label="Search food substitutions"
          />
        </div>

        <div className="nh-grid-2">
          {filteredSwaps.map((s) => (
            <div key={s.id} className="nh-item-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4>Instead of: {s.original_food}</h4>
                {s.estimated_savings_inr > 0 && (
                  <span className="wh-badge wh-badge-nutri">
                    Save ~₹{s.estimated_savings_inr}
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--wh-text)' }}>
                <strong>Healthier:</strong> {s.healthier_option} —{' '}
                <span style={{ color: 'var(--wh-text-muted)' }}>{s.healthier_reason}</span>
              </p>
              <p style={{ fontSize: '0.84rem', color: 'var(--wh-text)' }}>
                <strong>Affordable:</strong> {s.affordable_option} —{' '}
                <span style={{ color: 'var(--wh-text-muted)' }}>{s.affordable_reason}</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Regional Indian Food Intelligence */}
      <div className="nh-card">
        <div className="nh-card-head">
          <div>
            <h2 className="nh-card-title">🍛 Regional Indian Food Intelligence</h2>
            <p className="nh-card-sub">
              Browse dosa, idli, dal, roti, rice &amp; regional dishes with local names and cost hints.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <input
              className="nh-input"
              style={{ width: '210px' }}
              placeholder="Search dosa, dal, roti..."
              value={foodQuery}
              onChange={(e) => setFoodQuery(e.target.value)}
              aria-label="Search Indian food catalog"
            />
            <select
              className="nh-select"
              style={{ width: '160px' }}
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              aria-label="Filter by region"
            >
              <option value="all">All regions</option>
              <option value="South Indian">South Indian</option>
              <option value="North Indian">North Indian</option>
              <option value="West Indian">West Indian</option>
              <option value="Pan-Indian">Pan-Indian</option>
            </select>
          </div>
        </div>

        <div className="nh-grid-3">
          {filteredFoods.map((food) => (
            <div key={food.id} className="nh-item-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.5rem' }}>
                <div>
                  <h4>{food.name}</h4>
                  <span className="nh-item-alias">{food.regional_name || food.region}</span>
                </div>
                <span className="wh-badge wh-badge-brand" style={{ fontSize: '0.7rem' }}>
                  {food.region}
                </span>
              </div>

              <div className="nh-item-macros">
                <span>{food.calories} kcal</span>
                <span>• P {food.protein_g}g</span>
                <span>• C {food.carbs_g}g</span>
                <span>• F {food.fat_g}g</span>
                <span>• ~₹{food.estimated_cost_inr}</span>
              </div>

              {food.healthier_substitute_hint && (
                <p style={{ fontSize: '0.78rem', color: 'var(--wh-text-muted)' }}>
                  💡 {food.healthier_substitute_hint}
                </p>
              )}

              <button
                type="button"
                className="nh-btn-sm"
                style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                onClick={() => onQuickAddFood(food)}
              >
                + Log to Diary
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ToolsTab
