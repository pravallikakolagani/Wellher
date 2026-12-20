import { useEffect, useState } from 'react'
import { analyzeFoodScan, round1, sumEntries } from '../services/nutriherService'

function ScannerTab({ foods, date, onAddEntries }) {
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [hint, setHint] = useState('rice, dal, vegetables')
  const [mealType, setMealType] = useState('lunch')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [items, setItems] = useState([])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleAnalyze = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await analyzeFoodScan(imageFile, hint, foods)
      setResult(data)
      setItems(data.detected_items || [])
    } finally {
      setLoading(false)
    }
  }

  const updateItemField = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item
        if (field === 'servings') {
          const oldServ = Math.max(Number(item.servings) || 1, 0.1)
          const newServ = Math.max(Number(value) || 1, 0.1)
          const ratio = newServ / oldServ
          return {
            ...item,
            servings: newServ,
            calories: round1(item.calories * ratio),
            protein_g: round1(item.protein_g * ratio),
            carbs_g: round1(item.carbs_g * ratio),
            fat_g: round1(item.fat_g * ratio),
            fiber_g: round1((item.fiber_g || 0) * ratio),
            iron_mg: round1((item.iron_mg || 0) * ratio),
            calcium_mg: round1((item.calcium_mg || 0) * ratio),
            vitamin_c_mg: round1((item.vitamin_c_mg || 0) * ratio),
            estimated_cost_inr: round1((item.estimated_cost_inr || 0) * ratio),
          }
        }
        return { ...item, [field]: field === 'name' ? value : Math.max(Number(value) || 0, 0) }
      }),
    )
  }

  const removeItem = (index) => setItems((prev) => prev.filter((_, i) => i !== index))

  const totals = sumEntries(items)

  const handleLogMeal = () => {
    if (!items.length) return
    const toAdd = items.map((item) => ({
      entry_date: date,
      meal_type: mealType,
      food_item_id: item.food_item_id || null,
      food_name: item.name,
      serving_label: `${item.servings || 1} × ${item.serving_label || 'serving'}`,
      servings: Number(item.servings) || 1,
      calories: round1(item.calories),
      protein_g: round1(item.protein_g),
      carbs_g: round1(item.carbs_g),
      fat_g: round1(item.fat_g),
      fiber_g: round1(item.fiber_g),
      iron_mg: round1(item.iron_mg),
      calcium_mg: round1(item.calcium_mg),
      vitamin_c_mg: round1(item.vitamin_c_mg),
      estimated_cost_inr: round1(item.estimated_cost_inr),
      source: 'ai_scanner',
      is_estimated: true,
    }))
    onAddEntries(toAdd)
  }

  return (
    <div className="nh-grid-2">
      <div className="nh-card nh-card--mint">
        <div className="nh-card-head">
          <div>
            <h2 className="nh-card-title">📸 AI Food Scanner + Budget Additions</h2>
            <p className="nh-card-sub">
              Upload a meal photo to identify likely dishes, review editable estimates, spot gaps, and get affordable additions.
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <label className="nh-dropzone">
            <input type="file" accept="image/*" onChange={handleFileChange} hidden />
            {previewUrl ? (
              <img src={previewUrl} alt="Uploaded meal preview" />
            ) : (
              <>
                <span style={{ fontSize: '2.2rem' }} aria-hidden="true">
                  🍛
                </span>
                <strong>Click to upload a food photo</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--wh-text-subtle)' }}>
                  JPG, PNG, or WebP • e.g., lunch plate with rice, dal &amp; vegetables
                </span>
              </>
            )}
          </label>

          <div className="nh-field">
            <label htmlFor="nh-scan-hint">Optional meal hint (improves Indian dish matching)</label>
            <input
              id="nh-scan-hint"
              className="nh-input"
              placeholder="e.g., rice, dal, vegetables or dosa, sambar"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
            />
          </div>

          <div className="nh-form-row">
            <div className="nh-field" style={{ maxWidth: '160px' }}>
              <label htmlFor="nh-scan-meal">Log as meal</label>
              <select
                id="nh-scan-meal"
                className="nh-select"
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>

            <button type="submit" className="wh-btn wh-btn-nutri" disabled={loading}>
              {loading ? 'Analyzing meal...' : 'Analyze Meal & Find Gaps'}
            </button>
          </div>
        </form>

        <div className="nh-disclaimer">
          <strong>Transparency note:</strong> AI and catalog estimates are approximate and{' '}
          <strong>not medically exact measurements</strong>. You can correct every food item and
          serving size before logging.
        </div>
      </div>

      {/* Results Card */}
      <div className="nh-card">
        <div className="nh-card-head">
          <div>
            <h2 className="nh-card-title">Estimated Meal Breakdown</h2>
            <p className="nh-card-sub">
              {result
                ? result.is_live_vision
                  ? 'Analyzed via live Vision AI — editable estimates'
                  : 'Analyzed via Indian food catalog estimator — editable estimates'
                : 'Upload a photo or enter a meal hint and click Analyze.'}
            </p>
          </div>
          {items.length > 0 && (
            <button type="button" className="wh-btn wh-btn-nutri" onClick={handleLogMeal}>
              + Log Meal to Diary
            </button>
          )}
        </div>

        {!result ? (
          <div className="nh-empty" style={{ padding: '2rem' }}>
            Try clicking <strong>Analyze Meal &amp; Find Gaps</strong> with the sample hint{' '}
            <em>&ldquo;rice, dal, vegetables&rdquo;</em> to see the full workflow!
          </div>
        ) : (
          <>
            {items.map((item, idx) => (
              <div key={`${item.name}-${idx}`} className="nh-scan-item">
                <div className="nh-field">
                  <label>Food Item</label>
                  <input
                    className="nh-input"
                    value={item.name}
                    onChange={(e) => updateItemField(idx, 'name', e.target.value)}
                  />
                </div>
                <div className="nh-field">
                  <label>Servings</label>
                  <input
                    type="number"
                    min="0.25"
                    step="0.25"
                    className="nh-input"
                    value={item.servings}
                    onChange={(e) => updateItemField(idx, 'servings', e.target.value)}
                  />
                </div>
                <div className="nh-field">
                  <label>kcal</label>
                  <input
                    type="number"
                    className="nh-input"
                    value={item.calories}
                    onChange={(e) => updateItemField(idx, 'calories', e.target.value)}
                  />
                </div>
                <div className="nh-field">
                  <label>P (g)</label>
                  <input
                    type="number"
                    className="nh-input"
                    value={item.protein_g}
                    onChange={(e) => updateItemField(idx, 'protein_g', e.target.value)}
                  />
                </div>
                <div className="nh-field">
                  <label>C (g)</label>
                  <input
                    type="number"
                    className="nh-input"
                    value={item.carbs_g}
                    onChange={(e) => updateItemField(idx, 'carbs_g', e.target.value)}
                  />
                </div>
                <div className="nh-field">
                  <label>F (g)</label>
                  <input
                    type="number"
                    className="nh-input"
                    value={item.fat_g}
                    onChange={(e) => updateItemField(idx, 'fat_g', e.target.value)}
                  />
                </div>
                <button type="button" className="nh-btn-danger" onClick={() => removeItem(idx)}>
                  ✕
                </button>
              </div>
            ))}

            <div className="nh-chips">
              <span className="nh-chip">Total: ~{totals.calories} kcal</span>
              <span className="nh-chip">Protein: {totals.protein_g}g</span>
              <span className="nh-chip">Carbs: {totals.carbs_g}g</span>
              <span className="nh-chip">Fat: {totals.fat_g}g</span>
              <span className="nh-chip">Est. ₹{totals.estimated_cost_inr}</span>
            </div>

            {result.nutrient_gaps?.length > 0 && (
              <div className="nh-meal-group">
                <h3 style={{ fontSize: '0.94rem', marginBottom: '0.5rem' }}>
                  Possible Nutrient Gaps in This Meal
                </h3>
                <div className="nh-chips">
                  {result.nutrient_gaps.map((g) => (
                    <span
                      key={g.label}
                      className="wh-badge wh-badge-fem"
                      style={{ fontSize: '0.78rem' }}
                    >
                      {g.label}: {g.percent_met}% of meal target
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.budget_additions?.length > 0 && (
              <div className="nh-meal-group">
                <h3 style={{ fontSize: '0.94rem', marginBottom: '0.55rem' }}>
                  Affordable Meal Additions (Budget Combo)
                </h3>
                <div className="nh-grid-2">
                  {result.budget_additions.map((add) => (
                    <div key={add.name} className="nh-item-card">
                      <h4>{add.name}</h4>
                      <span className="nh-item-alias">
                        {add.serving_label} • ~₹{add.estimated_cost_inr}
                      </span>
                      <span className="wh-badge wh-badge-nutri" style={{ width: 'fit-content' }}>
                        Helps with {add.helps_with}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default ScannerTab
