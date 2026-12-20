import { useState } from 'react'
import { requestBudgetMeals, requestSmartPlan } from '../services/nutriherService'

function PlannerTab({ foods, goals, plans, date, onSavePlanItem, onDeletePlan, onLogPlanToDiary }) {
  const [diet, setDiet] = useState(goals.dietary_preference || 'vegetarian')
  const [calorieGoal, setCalorieGoal] = useState(goals.daily_calorie_goal || 2000)
  const [budgetInr, setBudgetInr] = useState(goals.daily_food_budget_inr || 150)
  const [planDate, setPlanDate] = useState(date)
  const [smartResult, setSmartResult] = useState(null)
  const [budgetResult, setBudgetResult] = useState(null)
  const [loadingSmart, setLoadingSmart] = useState(false)
  const [loadingBudget, setLoadingBudget] = useState(false)

  const handleSmartPlan = async () => {
    setLoadingSmart(true)
    try {
      const data = await requestSmartPlan(Number(calorieGoal) || 2000, diet, foods)
      setSmartResult(data)
    } finally {
      setLoadingSmart(false)
    }
  }

  const handleBudgetMeals = async () => {
    setLoadingBudget(true)
    try {
      const data = await requestBudgetMeals(Number(budgetInr) || 150, diet, foods)
      setBudgetResult(data)
    } finally {
      setLoadingBudget(false)
    }
  }

  const saveGeneratedMeals = (meals, source) => {
    meals.forEach((meal) => {
      onSavePlanItem({
        plan_date: planDate,
        meal_type: meal.meal_type,
        title: meal.title,
        estimated_calories: meal.totals?.calories || 0,
        protein_g: meal.totals?.protein_g || 0,
        carbs_g: meal.totals?.carbs_g || 0,
        fat_g: meal.totals?.fat_g || 0,
        estimated_cost_inr: meal.totals?.estimated_cost_inr || 0,
        source,
      })
    })
  }

  const filteredPlans = plans.filter((p) => p.plan_date === planDate)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
      <div className="nh-grid-2">
        {/* Smart Meal Planner */}
        <div className="nh-card nh-card--mint">
          <div className="nh-card-head">
            <div>
              <h2 className="nh-card-title">✨ Smart Meal Planner</h2>
              <p className="nh-card-sub">Goal-based daily Indian meal suggestions</p>
            </div>
          </div>

          <div className="nh-form-row" style={{ marginBottom: '0.9rem' }}>
            <div className="nh-field">
              <label htmlFor="nh-smart-cal">Daily Calorie Goal</label>
              <input
                id="nh-smart-cal"
                type="number"
                className="nh-input"
                value={calorieGoal}
                onChange={(e) => setCalorieGoal(e.target.value)}
              />
            </div>
            <div className="nh-field">
              <label htmlFor="nh-smart-diet">Dietary Preference</label>
              <select
                id="nh-smart-diet"
                className="nh-select"
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="non-vegetarian">Non-Vegetarian</option>
              </select>
            </div>
            <button type="button" className="wh-btn wh-btn-nutri" onClick={handleSmartPlan} disabled={loadingSmart}>
              {loadingSmart ? 'Generating...' : 'Suggest Plan'}
            </button>
          </div>

          {smartResult?.meals?.map((meal) => (
            <div key={meal.meal_type} className="nh-entry-row">
              <div className="nh-entry-info">
                <strong style={{ textTransform: 'capitalize' }}>
                  {meal.meal_type}: {meal.title}
                </strong>
                <span>
                  ~{meal.totals.calories} kcal • P {meal.totals.protein_g}g • ~₹
                  {meal.totals.estimated_cost_inr}
                </span>
              </div>
            </div>
          ))}

          {smartResult?.meals?.length > 0 && (
            <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
              <span className="nh-chip">
                Total: ~{smartResult.daily_totals.calories} kcal • ₹
                {smartResult.daily_totals.estimated_cost_inr}
              </span>
              <button
                type="button"
                className="nh-btn-sm"
                onClick={() => saveGeneratedMeals(smartResult.meals, 'smart_planner')}
              >
                Save to Plan ({planDate})
              </button>
            </div>
          )}
        </div>

        {/* Budget Meal Generator */}
        <div className="nh-card">
          <div className="nh-card-head">
            <div>
              <h2 className="nh-card-title">🪙 Budget Meal Generator</h2>
              <p className="nh-card-sub">Nutritious Indian meals tailored to your daily budget (₹)</p>
            </div>
          </div>

          <div className="nh-form-row" style={{ marginBottom: '0.9rem' }}>
            <div className="nh-field">
              <label htmlFor="nh-budget-inr">Daily Budget (₹)</label>
              <input
                id="nh-budget-inr"
                type="number"
                min="30"
                className="nh-input"
                value={budgetInr}
                onChange={(e) => setBudgetInr(e.target.value)}
              />
            </div>
            <div className="nh-field">
              <label htmlFor="nh-budget-diet">Preference</label>
              <select
                id="nh-budget-diet"
                className="nh-select"
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="eggetarian">Eggetarian</option>
              </select>
            </div>
            <button type="button" className="wh-btn wh-btn-primary" onClick={handleBudgetMeals} disabled={loadingBudget}>
              {loadingBudget ? 'Building...' : 'Build Budget Meals'}
            </button>
          </div>

          {budgetResult?.meals?.map((meal) => (
            <div key={meal.meal_type} className="nh-entry-row">
              <div className="nh-entry-info">
                <strong style={{ textTransform: 'capitalize' }}>
                  {meal.meal_type}: {meal.title}
                </strong>
                <span>
                  ~₹{meal.totals.estimated_cost_inr} • {meal.totals.calories} kcal • P{' '}
                  {meal.totals.protein_g}g
                </span>
              </div>
            </div>
          ))}

          {budgetResult?.meals?.length > 0 && (
            <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
              <span className="wh-badge wh-badge-nutri">
                Est. ₹{budgetResult.estimated_total_cost_inr} / ₹{budgetResult.budget_inr} (saved ₹
                {budgetResult.remaining_budget_inr})
              </span>
              <button
                type="button"
                className="nh-btn-sm"
                onClick={() => saveGeneratedMeals(budgetResult.meals, 'budget_generator')}
              >
                Save to Plan ({planDate})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Saved Meal Plan by Day */}
      <div className="nh-card">
        <div className="nh-card-head">
          <div>
            <h2 className="nh-card-title">📅 Saved Meal Plan</h2>
            <p className="nh-card-sub">Organised by date and meal type — log any planned meal straight into your diary.</p>
          </div>
          <input
            type="date"
            className="nh-input"
            style={{ width: 'auto' }}
            value={planDate}
            onChange={(e) => setPlanDate(e.target.value)}
            aria-label="Meal plan date"
          />
        </div>

        {filteredPlans.length === 0 ? (
          <div className="nh-empty">
            No meals planned for {planDate} yet. Generate a Smart Plan or Budget Meal combo above and save it!
          </div>
        ) : (
          filteredPlans.map((plan) => (
            <div key={plan.id} className="nh-entry-row">
              <div className="nh-entry-info">
                <strong style={{ textTransform: 'capitalize' }}>
                  {plan.meal_type}: {plan.title}
                </strong>
                <span>
                  ~{plan.estimated_calories} kcal • P {plan.protein_g}g • C {plan.carbs_g}g • F{' '}
                  {plan.fat_g}g • ~₹{plan.estimated_cost_inr}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button type="button" className="nh-btn-sm" onClick={() => onLogPlanToDiary(plan)}>
                  Log to Diary
                </button>
                <button type="button" className="nh-btn-danger" onClick={() => onDeletePlan(plan.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default PlannerTab
