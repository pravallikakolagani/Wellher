import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DiaryTab from '../components/DiaryTab'
import ScannerTab from '../components/ScannerTab'
import PlannerTab from '../components/PlannerTab'
import InsightsTab from '../components/InsightsTab'
import ToolsTab from '../components/ToolsTab'
import {
  DEFAULT_GOALS,
  fetchBackendHealth,
  fetchFoodCatalog,
  fetchSubstitutions,
  makeId,
  readStore,
  round1,
  sumEntries,
  todayIso,
  writeStore,
} from '../services/nutriherService'
import '../styles/nutriher.css'

const TABS = [
  { id: 'diary', label: 'Diary & Water', icon: '🥗' },
  { id: 'scanner', label: 'AI Food Scanner', icon: '📸' },
  { id: 'planner', label: 'Smart & Budget Plans', icon: '🪙' },
  { id: 'insights', label: 'Gaps & Charts', icon: '📊' },
  { id: 'tools', label: 'Indian Foods, Swaps & Pantry', icon: '🧺' },
]

function NutriHerHome() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'diary'

  const [date, setDate] = useState(todayIso)
  const [foods, setFoods] = useState([])
  const [substitutions, setSubstitutions] = useState([])
  const [apiLive, setApiLive] = useState(false)
  const [visionLive, setVisionLive] = useState(false)
  const [toast, setToast] = useState('')

  const [allDiary, setAllDiary] = useState(() => readStore('diary', []))
  const [waterByDate, setWaterByDate] = useState(() => readStore('water', {}))
  const [plans, setPlans] = useState(() => readStore('plans', []))
  const [goals, setGoals] = useState(() => ({ ...DEFAULT_GOALS, ...readStore('goals', {}) }))

  useEffect(() => {
    let active = true
    Promise.all([fetchBackendHealth(), fetchFoodCatalog(), fetchSubstitutions()]).then(
      ([health, catalog, swaps]) => {
        if (!active) return
        setFoods(catalog.items)
        setSubstitutions(swaps.items)
        setApiLive(Boolean(health?.supabaseConfigured && catalog.live))
        setVisionLive(Boolean(health?.visionAiConfigured))
      },
    )
    return () => {
      active = false
    }
  }, [])

  useEffect(() => writeStore('diary', allDiary), [allDiary])
  useEffect(() => writeStore('water', waterByDate), [waterByDate])
  useEffect(() => writeStore('plans', plans), [plans])
  useEffect(() => writeStore('goals', goals), [goals])

  const showToast = (msg) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2600)
  }

  const dayEntries = useMemo(
    () => allDiary.filter((e) => e.entry_date === date),
    [allDiary, date],
  )
  const dayTotals = useMemo(() => sumEntries(dayEntries), [dayEntries])
  const waterMl = Number(waterByDate[date] || 0)

  const handleAddEntry = (entry) => {
    setAllDiary((prev) => [...prev, { ...entry, id: makeId() }])
    showToast(`Logged ${entry.food_name} to ${entry.meal_type}`)
  }

  const handleAddEntries = (entries) => {
    const withIds = entries.map((e) => ({ ...e, id: makeId() }))
    setAllDiary((prev) => [...prev, ...withIds])
    showToast(`Added ${entries.length} scanned item(s) to diary`)
    setSearchParams({ tab: 'diary' })
  }

  const handleQuickAddFood = (food) => {
    handleAddEntry({
      entry_date: date,
      meal_type: 'snack',
      food_item_id: food.id,
      food_name: food.name,
      serving_label: food.serving_label,
      servings: 1,
      calories: round1(food.calories),
      protein_g: round1(food.protein_g),
      carbs_g: round1(food.carbs_g),
      fat_g: round1(food.fat_g),
      fiber_g: round1(food.fiber_g),
      iron_mg: round1(food.iron_mg),
      calcium_mg: round1(food.calcium_mg),
      vitamin_c_mg: round1(food.vitamin_c_mg),
      estimated_cost_inr: round1(food.estimated_cost_inr),
      source: 'catalog',
      is_estimated: false,
    })
  }

  const handleDeleteEntry = (id) => {
    setAllDiary((prev) => prev.filter((e) => e.id !== id))
    showToast('Removed entry')
  }

  const handleAddWater = (amount) => {
    setWaterByDate((prev) => ({
      ...prev,
      [date]: Number(prev[date] || 0) + amount,
    }))
    showToast(`Added ${amount} ml water`)
  }

  const handleResetWater = () => {
    setWaterByDate((prev) => ({ ...prev, [date]: 0 }))
  }

  const handleUpdateGoals = (patch) => {
    setGoals((prev) => ({ ...prev, ...patch }))
  }

  const handleSavePlanItem = (plan) => {
    setPlans((prev) => [...prev, { ...plan, id: makeId() }])
    showToast(`Saved ${plan.meal_type} plan for ${plan.plan_date}`)
  }

  const handleDeletePlan = (id) => {
    setPlans((prev) => prev.filter((p) => p.id !== id))
  }

  const handleLogPlanToDiary = (plan) => {
    handleAddEntry({
      entry_date: date,
      meal_type: plan.meal_type,
      food_name: plan.title,
      serving_label: 'Planned meal',
      servings: 1,
      calories: round1(plan.estimated_calories),
      protein_g: round1(plan.protein_g),
      carbs_g: round1(plan.carbs_g),
      fat_g: round1(plan.fat_g),
      fiber_g: 0,
      iron_mg: 0,
      calcium_mg: 0,
      vitamin_c_mg: 0,
      estimated_cost_inr: round1(plan.estimated_cost_inr),
      source: 'meal_plan',
      is_estimated: true,
    })
  }

  return (
    <div className="nh-page">
      {/* Banner */}
      <section className="nh-banner">
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <span className="wh-badge wh-badge-nutri">NutriHer • Food Intelligence</span>
            <span className={`nh-status-pill ${apiLive ? 'nh-status-pill--live' : 'nh-status-pill--local'}`}>
              ● {apiLive ? 'Supabase API Live' : 'Local Mode (start backend to sync)'}
            </span>
            {apiLive && (
              <span className="nh-status-pill nh-status-pill--live">
                {visionLive ? 'Vision AI Ready' : 'Catalog Estimator'}
              </span>
            )}
          </div>
          <h1 className="nh-banner-title">Eat smart. Feel great.</h1>
          <p className="nh-banner-sub">
            Daily Indian food tracking, transparent AI meal scanning, smart &amp; budget-friendly
            meal plans, nutrient gap checks, substitutions, and Pantry-to-Meal recipes.
          </p>
        </div>

        <div className="nh-banner-stats">
          <div className="nh-mini-stat">
            <strong>{dayTotals.calories} kcal</strong>
            <span>of {goals.daily_calorie_goal} goal</span>
          </div>
          <div className="nh-mini-stat">
            <strong>{dayTotals.protein_g} g</strong>
            <span>protein today</span>
          </div>
          <div className="nh-mini-stat">
            <strong>{(waterMl / 1000).toFixed(1)} L</strong>
            <span>water logged</span>
          </div>
          <div className="nh-mini-stat">
            <strong>{foods.length}</strong>
            <span>Indian foods</span>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="nh-tabs" role="tablist" aria-label="NutriHer tools">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`nh-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setSearchParams({ tab: tab.id })}
          >
            <span aria-hidden="true">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'diary' && (
        <DiaryTab
          date={date}
          onChangeDate={setDate}
          entries={dayEntries}
          waterMl={waterMl}
          goals={goals}
          foods={foods}
          onAddEntry={handleAddEntry}
          onDeleteEntry={handleDeleteEntry}
          onAddWater={handleAddWater}
          onResetWater={handleResetWater}
          onUpdateGoals={handleUpdateGoals}
        />
      )}

      {activeTab === 'scanner' && (
        <ScannerTab foods={foods} date={date} onAddEntries={handleAddEntries} />
      )}

      {activeTab === 'planner' && (
        <PlannerTab
          foods={foods}
          goals={goals}
          plans={plans}
          date={date}
          onSavePlanItem={handleSavePlanItem}
          onDeletePlan={handleDeletePlan}
          onLogPlanToDiary={handleLogPlanToDiary}
        />
      )}

      {activeTab === 'insights' && (
        <InsightsTab
          date={date}
          entries={dayEntries}
          allDiary={allDiary}
          waterByDate={waterByDate}
          waterMl={waterMl}
          goals={goals}
          foods={foods}
          onQuickAddFood={handleQuickAddFood}
        />
      )}

      {activeTab === 'tools' && (
        <ToolsTab
          foods={foods}
          substitutions={substitutions}
          onQuickAddFood={handleQuickAddFood}
        />
      )}

      {toast && (
        <div className="nh-toast" role="status" aria-live="polite">
          ✓ {toast}
        </div>
      )}
    </div>
  )
}

export default NutriHerHome
