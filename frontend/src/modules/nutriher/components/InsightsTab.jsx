import { useMemo } from 'react'
import { computeGaps, sumEntries } from '../services/nutriherService'

function buildLast7Days(allDiary, waterByDate) {
  const days = []
  const now = new Date()
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now)
    d.setDate(now.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' })
    const dayEntries = allDiary.filter((e) => e.entry_date === iso)
    const totals = sumEntries(dayEntries)
    days.push({
      date: iso,
      label,
      calories: totals.calories,
      protein_g: totals.protein_g,
      water_ml: Number(waterByDate[iso] || 0),
    })
  }
  return days
}

function InsightsTab({ date, entries, allDiary, waterByDate, waterMl, goals, foods, onQuickAddFood }) {
  const totals = useMemo(() => sumEntries(entries), [entries])
  const gaps = useMemo(
    () => computeGaps(totals, goals, foods, waterMl),
    [totals, goals, foods, waterMl],
  )
  const history = useMemo(() => buildLast7Days(allDiary, waterByDate), [allDiary, waterByDate])

  const maxCal = Math.max(...history.map((d) => d.calories), goals.daily_calorie_goal, 500)
  const maxWater = Math.max(...history.map((d) => d.water_ml), goals.water_goal_ml, 1000)
  const maxProtein = Math.max(...history.map((d) => d.protein_g), goals.protein_goal_g, 40)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
      {/* Nutrient Gap Analyzer */}
      <div className="nh-card">
        <div className="nh-card-head">
          <div>
            <h2 className="nh-card-title">🔍 Nutrient Gap Analyzer ({date})</h2>
            <p className="nh-card-sub">
              Compares your recorded meals and water against daily targets and recommends affordable Indian additions.
            </p>
          </div>
          <span className={gaps.length ? 'wh-badge wh-badge-fem' : 'wh-badge wh-badge-nutri'}>
            {gaps.length ? `${gaps.length} potential gap(s)` : 'On track today!'}
          </span>
        </div>

        {gaps.length === 0 ? (
          <div className="nh-empty">All key nutrient targets are at 80% or higher today — great balance!</div>
        ) : (
          <div className="nh-grid-2">
            {gaps.map((gap) => (
              <div key={gap.key} className="nh-item-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>{gap.label}</h4>
                  <span className="wh-badge wh-badge-fem">
                    {gap.current} / {gap.goal} {gap.unit} ({gap.percent_met}%)
                  </span>
                </div>

                <div className="nh-bar-track">
                  <div
                    className={`nh-bar-fill ${
                      gap.severity === 'high' ? 'nh-bar-fill--gap-high' : 'nh-bar-fill--gap-mod'
                    }`}
                    style={{ width: `${Math.min(gap.percent_met, 100)}%` }}
                  />
                </div>

                {gap.suggestions?.length > 0 && (
                  <div style={{ marginTop: '0.4rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--wh-text-subtle)' }}>
                      Affordable ways to boost {gap.label}:
                    </span>
                    {gap.suggestions.map((food) => (
                      <div
                        key={food.id}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}
                      >
                        <span>
                          <strong>{food.name}</strong> (~₹{food.estimated_cost_inr})
                        </span>
                        <button type="button" className="nh-btn-sm" onClick={() => onQuickAddFood(food)}>
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7-Day History Charts */}
      <div className="nh-grid-3">
        <div className="nh-card">
          <h3 className="nh-card-title">Calories (7 days)</h3>
          <p className="nh-card-sub">Goal: {goals.daily_calorie_goal} kcal/day</p>
          <div className="nh-bar-chart" aria-label="7-day calorie chart">
            {history.map((d) => (
              <div key={d.date} className="nh-bar-col">
                <span className="nh-bar-num">{d.calories || ''}</span>
                <div className="nh-bar-stick-track">
                  <div
                    className="nh-bar-stick"
                    style={{
                      height: `${Math.round((d.calories / maxCal) * 100)}%`,
                      background: 'linear-gradient(180deg, #6dc9a1, #3f9c73)',
                    }}
                  />
                </div>
                <span className="nh-bar-day">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="nh-card">
          <h3 className="nh-card-title">Protein (7 days)</h3>
          <p className="nh-card-sub">Goal: {goals.protein_goal_g} g/day</p>
          <div className="nh-bar-chart" aria-label="7-day protein chart">
            {history.map((d) => (
              <div key={d.date} className="nh-bar-col">
                <span className="nh-bar-num">{d.protein_g || ''}</span>
                <div className="nh-bar-stick-track">
                  <div
                    className="nh-bar-stick"
                    style={{
                      height: `${Math.round((d.protein_g / maxProtein) * 100)}%`,
                      background: 'linear-gradient(180deg, #b999f0, #8a64cf)',
                    }}
                  />
                </div>
                <span className="nh-bar-day">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="nh-card">
          <h3 className="nh-card-title">Water (7 days)</h3>
          <p className="nh-card-sub">Goal: {(goals.water_goal_ml / 1000).toFixed(1)} L/day</p>
          <div className="nh-bar-chart" aria-label="7-day water chart">
            {history.map((d) => (
              <div key={d.date} className="nh-bar-col">
                <span className="nh-bar-num">
                  {d.water_ml ? (d.water_ml / 1000).toFixed(1) : ''}
                </span>
                <div className="nh-bar-stick-track">
                  <div
                    className="nh-bar-stick"
                    style={{
                      height: `${Math.round((d.water_ml / maxWater) * 100)}%`,
                      background: 'linear-gradient(180deg, #8ac1f8, #5596e2)',
                    }}
                  />
                </div>
                <span className="nh-bar-day">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default InsightsTab
