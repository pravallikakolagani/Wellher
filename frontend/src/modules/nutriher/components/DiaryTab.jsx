import { useMemo, useState } from 'react'
import { round1, sumEntries } from '../services/nutriherService'

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack']

function DiaryTab({
  date,
  onChangeDate,
  entries,
  waterMl,
  goals,
  foods,
  onAddEntry,
  onDeleteEntry,
  onAddWater,
  onResetWater,
  onUpdateGoals,
}) {
  const [selectedFoodId, setSelectedFoodId] = useState('')
  const [mealType, setMealType] = useState('breakfast')
  const [servings, setServings] = useState(1)
  const [customName, setCustomName] = useState('')
  const [customCal, setCustomCal] = useState('')
  const [customProtein, setCustomProtein] = useState('')
  const [customCarbs, setCustomCarbs] = useState('')
  const [customFat, setCustomFat] = useState('')
  const [showGoals, setShowGoals] = useState(false)

  const totals = useMemo(() => sumEntries(entries), [entries])
  const caloriePct = Math.min(
    Math.round((totals.calories / Math.max(goals.daily_calorie_goal, 1)) * 100),
    100,
  )
  const ringDeg = Math.round((caloriePct / 100) * 360)
  const waterPct = Math.min(
    Math.round((waterMl / Math.max(goals.water_goal_ml, 1)) * 100),
    100,
  )
  const totalGlasses = Math.max(Math.round(goals.water_goal_ml / 250), 4)
  const filledGlasses = Math.floor(waterMl / 250)

  const handleQuickCatalogAdd = (e) => {
    e.preventDefault()
    const food = foods.find((f) => String(f.id) === String(selectedFoodId))
    if (!food) return
    const mult = Math.max(Number(servings) || 1, 0.25)

    onAddEntry({
      entry_date: date,
      meal_type: mealType,
      food_item_id: food.id,
      food_name: food.name,
      serving_label: `${mult} × ${food.serving_label}`,
      servings: mult,
      calories: round1(Number(food.calories) * mult),
      protein_g: round1(Number(food.protein_g) * mult),
      carbs_g: round1(Number(food.carbs_g) * mult),
      fat_g: round1(Number(food.fat_g) * mult),
      fiber_g: round1(Number(food.fiber_g) * mult),
      iron_mg: round1(Number(food.iron_mg) * mult),
      calcium_mg: round1(Number(food.calcium_mg) * mult),
      vitamin_c_mg: round1(Number(food.vitamin_c_mg) * mult),
      estimated_cost_inr: round1(Number(food.estimated_cost_inr) * mult),
      source: 'catalog',
      is_estimated: false,
    })
    setSelectedFoodId('')
    setServings(1)
  }

  const handleManualAdd = (e) => {
    e.preventDefault()
    if (!customName.trim()) return

    onAddEntry({
      entry_date: date,
      meal_type: mealType,
      food_name: customName.trim(),
      serving_label: '1 custom serving',
      servings: 1,
      calories: round1(customCal),
      protein_g: round1(customProtein),
      carbs_g: round1(customCarbs),
      fat_g: round1(customFat),
      fiber_g: 0,
      iron_mg: 0,
      calcium_mg: 0,
      vitamin_c_mg: 0,
      estimated_cost_inr: 0,
      source: 'manual',
      is_estimated: false,
    })
    setCustomName('')
    setCustomCal('')
    setCustomProtein('')
    setCustomCarbs('')
    setCustomFat('')
  }

  return (
    <div className="nh-grid-diary">
      {/* Left: Daily Food Diary */}
      <div className="nh-card">
        <div className="nh-card-head">
          <div>
            <h2 className="nh-card-title">Daily Food Diary</h2>
            <p className="nh-card-sub">Log meals by date and meal type from our Indian food catalog or manually.</p>
          </div>
          <input
            type="date"
            className="nh-input"
            style={{ width: 'auto' }}
            value={date}
            onChange={(e) => onChangeDate(e.target.value)}
            aria-label="Diary date"
          />
        </div>

        {/* Quick Catalog Add */}
        <form onSubmit={handleQuickCatalogAdd} className="nh-form-row" style={{ marginBottom: '1rem' }}>
          <div className="nh-field" style={{ flex: 2 }}>
            <label htmlFor="nh-catalog-food">Quick Add (Indian &amp; Regional Foods)</label>
            <select
              id="nh-catalog-food"
              className="nh-select"
              value={selectedFoodId}
              onChange={(e) => setSelectedFoodId(e.target.value)}
            >
              <option value="">Select a food (e.g., Dosa, Idli, Dal, Roti)...</option>
              {foods.map((food) => (
                <option key={food.id} value={food.id}>
                  {food.name} — {food.calories} kcal ({food.serving_label}, ~₹{food.estimated_cost_inr})
                </option>
              ))}
            </select>
          </div>

          <div className="nh-field" style={{ maxWidth: '140px' }}>
            <label htmlFor="nh-meal-type">Meal</label>
            <select
              id="nh-meal-type"
              className="nh-select"
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
            >
              {MEAL_TYPES.map((m) => (
                <option key={m} value={m}>
                  {m[0].toUpperCase() + m.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="nh-field" style={{ maxWidth: '90px' }}>
            <label htmlFor="nh-servings">Servings</label>
            <input
              id="nh-servings"
              type="number"
              min="0.25"
              step="0.25"
              className="nh-input"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
            />
          </div>

          <button type="submit" className="wh-btn wh-btn-nutri" disabled={!selectedFoodId}>
            + Add
          </button>
        </form>

        {/* Manual Entry */}
        <details style={{ marginBottom: '1rem' }}>
          <summary style={{ cursor: 'pointer', fontSize: '0.84rem', fontWeight: 600, color: 'var(--nutri-700)' }}>
            + Add a custom food manually
          </summary>
          <form onSubmit={handleManualAdd} className="nh-form-grid" style={{ marginTop: '0.75rem' }}>
            <div className="nh-field">
              <label htmlFor="nh-custom-name">Food name</label>
              <input
                id="nh-custom-name"
                className="nh-input"
                placeholder="e.g., Homemade Lemon Rice"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </div>
            <div className="nh-field">
              <label htmlFor="nh-custom-cal">Calories (kcal)</label>
              <input
                id="nh-custom-cal"
                type="number"
                min="0"
                className="nh-input"
                value={customCal}
                onChange={(e) => setCustomCal(e.target.value)}
              />
            </div>
            <div className="nh-field">
              <label htmlFor="nh-custom-p">Protein (g)</label>
              <input
                id="nh-custom-p"
                type="number"
                min="0"
                className="nh-input"
                value={customProtein}
                onChange={(e) => setCustomProtein(e.target.value)}
              />
            </div>
            <div className="nh-field">
              <label htmlFor="nh-custom-c">Carbs (g)</label>
              <input
                id="nh-custom-c"
                type="number"
                min="0"
                className="nh-input"
                value={customCarbs}
                onChange={(e) => setCustomCarbs(e.target.value)}
              />
            </div>
            <div className="nh-field">
              <label htmlFor="nh-custom-f">Fat (g)</label>
              <input
                id="nh-custom-f"
                type="number"
                min="0"
                className="nh-input"
                value={customFat}
                onChange={(e) => setCustomFat(e.target.value)}
              />
            </div>
            <div className="nh-field" style={{ justifyContent: 'flex-end' }}>
              <button type="submit" className="nh-btn-sm">
                Save Custom Entry
              </button>
            </div>
          </form>
        </details>

        {/* Entries grouped by meal */}
        {MEAL_TYPES.map((type) => {
          const mealItems = entries.filter((e) => e.meal_type === type)
          const mealSum = sumEntries(mealItems)
          return (
            <div key={type} className="nh-meal-group">
              <div className="nh-meal-group-head">
                <span>{type}</span>
                <span style={{ color: 'var(--wh-text-muted)', fontWeight: 500 }}>
                  {mealSum.calories} kcal
                </span>
              </div>

              {mealItems.length === 0 ? (
                <div className="nh-empty">No {type} logged yet for {date}.</div>
              ) : (
                mealItems.map((item) => (
                  <div key={item.id} className="nh-entry-row">
                    <div className="nh-entry-info">
                      <strong>
                        {item.food_name}{' '}
                        {item.is_estimated && (
                          <span className="wh-badge wh-badge-brand" style={{ fontSize: '0.68rem', padding: '0.1rem 0.45rem' }}>
                            Estimated
                          </span>
                        )}
                      </strong>
                      <span>
                        {item.serving_label} • {item.calories} kcal • P {item.protein_g}g • C{' '}
                        {item.carbs_g}g • F {item.fat_g}g
                        {item.estimated_cost_inr ? ` • ~₹${item.estimated_cost_inr}` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="nh-btn-danger"
                      onClick={() => onDeleteEntry(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          )
        })}
      </div>

      {/* Right: Calorie Ring, Macros & Water Tracker */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <div className="nh-card nh-card--mint">
          <div className="nh-card-head">
            <div>
              <h2 className="nh-card-title">Calories &amp; Macros</h2>
              <p className="nh-card-sub">Progress toward your daily goals</p>
            </div>
            <button
              type="button"
              className="nh-btn-sm"
              onClick={() => setShowGoals((prev) => !prev)}
            >
              {showGoals ? 'Done' : 'Edit Goals'}
            </button>
          </div>

          <div className="nh-ring-wrap">
            <div
              className="nh-ring"
              style={{
                background: `conic-gradient(var(--nutri-500) 0deg ${ringDeg}deg, #efe8f0 ${ringDeg}deg 360deg)`,
              }}
            >
              <div className="nh-ring-inner">
                <span className="nh-ring-val">{caloriePct}%</span>
                <span className="nh-ring-label">Daily Goal</span>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--wh-text)' }}>
                {totals.calories} <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--wh-text-subtle)' }}>/ {goals.daily_calorie_goal} kcal</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--wh-text-muted)', marginTop: '0.25rem' }}>
                {Math.max(round1(goals.daily_calorie_goal - totals.calories), 0)} kcal remaining •
                Est. cost ~₹{totals.estimated_cost_inr}
              </p>
            </div>
          </div>

          <div className="nh-progress-list">
            {[
              { label: 'Protein', val: totals.protein_g, goal: goals.protein_goal_g, cls: 'protein' },
              { label: 'Carbohydrates', val: totals.carbs_g, goal: goals.carbs_goal_g, cls: 'carbs' },
              { label: 'Fats', val: totals.fat_g, goal: goals.fat_goal_g, cls: 'fat' },
            ].map((m) => (
              <div key={m.label}>
                <div className="nh-progress-meta">
                  <span>{m.label}</span>
                  <span>
                    {m.val} / {m.goal} g
                  </span>
                </div>
                <div className="nh-bar-track">
                  <div
                    className={`nh-bar-fill nh-bar-fill--${m.cls}`}
                    style={{ width: `${Math.min((m.val / Math.max(m.goal, 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {showGoals && (
            <div className="nh-form-grid" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--nutri-border)' }}>
              {[
                { key: 'daily_calorie_goal', label: 'Calories (kcal)' },
                { key: 'protein_goal_g', label: 'Protein (g)' },
                { key: 'carbs_goal_g', label: 'Carbs (g)' },
                { key: 'fat_goal_g', label: 'Fats (g)' },
                { key: 'water_goal_ml', label: 'Water (ml)' },
                { key: 'daily_food_budget_inr', label: 'Budget (₹/day)' },
              ].map((g) => (
                <div key={g.key} className="nh-field">
                  <label htmlFor={`goal-${g.key}`}>{g.label}</label>
                  <input
                    id={`goal-${g.key}`}
                    type="number"
                    min="1"
                    className="nh-input"
                    value={goals[g.key]}
                    onChange={(e) => onUpdateGoals({ [g.key]: Number(e.target.value) || 0 })}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Water Intake Tracker */}
        <div className="nh-card">
          <div className="nh-card-head">
            <div>
              <h2 className="nh-card-title">💧 Water Intake Tracker</h2>
              <p className="nh-card-sub">
                {(waterMl / 1000).toFixed(2)} L / {(goals.water_goal_ml / 1000).toFixed(2)} L ({waterPct}%)
              </p>
            </div>
            <button type="button" className="nh-btn-danger" onClick={onResetWater}>
              Reset
            </button>
          </div>

          <div className="nh-bar-track">
            <div className="nh-bar-fill nh-bar-fill--water" style={{ width: `${waterPct}%` }} />
          </div>

          <div className="nh-water-glasses" aria-label={`${filledGlasses} of ${totalGlasses} glasses`}>
            {Array.from({ length: Math.min(totalGlasses, 12) }).map((_, idx) => (
              <div key={idx} className={`nh-glass ${idx < filledGlasses ? 'filled' : ''}`} />
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
            <button type="button" className="nh-btn-sm" onClick={() => onAddWater(250)}>
              + 250 ml (1 glass)
            </button>
            <button type="button" className="nh-btn-sm" onClick={() => onAddWater(500)}>
              + 500 ml (bottle)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiaryTab
