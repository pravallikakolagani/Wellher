import { apiRequest } from '../../../services/api'
import { FALLBACK_FOODS, FALLBACK_SUBSTITUTIONS } from '../data/fallbackCatalog'

const STORAGE_KEYS = {
  diary: 'wellher_nutriher_diary_v1',
  water: 'wellher_nutriher_water_v1',
  plans: 'wellher_nutriher_plans_v1',
  goals: 'wellher_nutriher_goals_v1',
  pantry: 'wellher_nutriher_pantry_v1',
}

export const DEFAULT_GOALS = {
  daily_calorie_goal: 2000,
  protein_goal_g: 60,
  carbs_goal_g: 250,
  fat_goal_g: 65,
  fiber_goal_g: 25,
  iron_goal_mg: 18,
  calcium_goal_mg: 1000,
  vitamin_c_goal_mg: 75,
  water_goal_ml: 2500,
  dietary_preference: 'vegetarian',
  daily_food_budget_inr: 180,
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function round1(num) {
  return Math.round((Number(num) || 0) * 10) / 10
}

export function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[key])
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeStore(key, value) {
  try {
    localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value))
  } catch {
    // Ignore storage quota issues
  }
}

export function sumEntries(entries = []) {
  return entries.reduce(
    (acc, item) => ({
      calories: round1(acc.calories + (Number(item.calories) || 0)),
      protein_g: round1(acc.protein_g + (Number(item.protein_g) || 0)),
      carbs_g: round1(acc.carbs_g + (Number(item.carbs_g) || 0)),
      fat_g: round1(acc.fat_g + (Number(item.fat_g) || 0)),
      fiber_g: round1(acc.fiber_g + (Number(item.fiber_g) || 0)),
      iron_mg: round1(acc.iron_mg + (Number(item.iron_mg) || 0)),
      calcium_mg: round1(acc.calcium_mg + (Number(item.calcium_mg) || 0)),
      vitamin_c_mg: round1(acc.vitamin_c_mg + (Number(item.vitamin_c_mg) || 0)),
      estimated_cost_inr: round1(
        acc.estimated_cost_inr + (Number(item.estimated_cost_inr) || 0),
      ),
    }),
    {
      calories: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      fiber_g: 0,
      iron_mg: 0,
      calcium_mg: 0,
      vitamin_c_mg: 0,
      estimated_cost_inr: 0,
    },
  )
}

export function computeGaps(totals, goals, foods, waterMl = 0) {
  const checks = [
    { key: 'protein_g', label: 'Protein', unit: 'g', goal: goals.protein_goal_g },
    { key: 'fiber_g', label: 'Fiber', unit: 'g', goal: goals.fiber_goal_g },
    { key: 'iron_mg', label: 'Iron', unit: 'mg', goal: goals.iron_goal_mg },
    { key: 'calcium_mg', label: 'Calcium', unit: 'mg', goal: goals.calcium_goal_mg },
    { key: 'vitamin_c_mg', label: 'Vitamin C', unit: 'mg', goal: goals.vitamin_c_goal_mg },
  ]

  const gaps = []
  for (const check of checks) {
    const current = round1(totals[check.key] || 0)
    const pct = check.goal > 0 ? Math.round((current / check.goal) * 100) : 0
    if (pct < 80) {
      const suggestions = [...foods]
        .filter((f) => Number(f[check.key]) > 0)
        .sort(
          (a, b) =>
            Number(b[check.key]) / Math.max(Number(b.estimated_cost_inr) || 10, 5) -
            Number(a[check.key]) / Math.max(Number(a.estimated_cost_inr) || 10, 5),
        )
        .slice(0, 3)
      gaps.push({
        ...check,
        current,
        percent_met: pct,
        severity: pct < 40 ? 'high' : 'moderate',
        suggestions,
      })
    }
  }

  const waterPct = Math.round((waterMl / Math.max(goals.water_goal_ml, 1)) * 100)
  if (waterPct < 80) {
    gaps.push({
      key: 'water_ml',
      label: 'Water',
      unit: 'ml',
      current: waterMl,
      goal: goals.water_goal_ml,
      percent_met: waterPct,
      severity: waterPct < 40 ? 'high' : 'moderate',
      suggestions: foods.filter((f) => f.name.includes('Buttermilk')).slice(0, 1),
    })
  }

  return gaps
}

// ---------- API Calls (live Express + Supabase with graceful fallback) ----------

export async function fetchBackendHealth() {
  try {
    return await apiRequest('/health')
  } catch {
    return null
  }
}

export async function fetchFoodCatalog() {
  try {
    const res = await apiRequest('/nutriher/foods')
    return { items: res.items || [], live: true }
  } catch {
    return { items: FALLBACK_FOODS, live: false }
  }
}

export async function fetchSubstitutions() {
  try {
    const res = await apiRequest('/nutriher/substitutions')
    return { items: res.items || [], live: true }
  } catch {
    return { items: FALLBACK_SUBSTITUTIONS, live: false }
  }
}

export async function requestSmartPlan(calorieGoal, dietaryPreference, foods) {
  try {
    return await apiRequest('/nutriher/smart-plan', {
      method: 'POST',
      body: JSON.stringify({
        calorie_goal: calorieGoal,
        dietary_preference: dietaryPreference,
      }),
    })
  } catch {
    return localSmartPlan(foods, calorieGoal, dietaryPreference)
  }
}

export async function requestBudgetMeals(budgetInr, dietaryPreference, foods) {
  try {
    return await apiRequest('/nutriher/budget-meals', {
      method: 'POST',
      body: JSON.stringify({
        budget_inr: budgetInr,
        dietary_preference: dietaryPreference,
      }),
    })
  } catch {
    return localBudgetMeals(foods, budgetInr, dietaryPreference)
  }
}

export async function requestPantrySuggestions(ingredients, foods) {
  try {
    return await apiRequest('/nutriher/pantry/suggest', {
      method: 'POST',
      body: JSON.stringify({ ingredients }),
    })
  } catch {
    return { suggestions: localPantryMatch(foods, ingredients) }
  }
}

export async function analyzeFoodScan(imageFile, hintText, foods) {
  const formData = new FormData()
  if (imageFile) formData.append('image', imageFile)
  if (hintText) formData.append('hint', hintText)

  try {
    return await apiRequest('/nutriher/scanner/analyze', {
      method: 'POST',
      body: formData,
    })
  } catch {
    const hint = (hintText || imageFile?.name || '').toLowerCase()
    const matched = foods.filter((f) =>
      hint.split(/[,;/\s]+/).some((tok) => tok.length >= 3 && f.name.toLowerCase().includes(tok)),
    )
    const fallbackNames = ['Steamed Rice', 'Dal Tadka', 'Mixed Vegetable Sabzi']
    const items = (matched.length ? matched : foods.filter((f) => fallbackNames.includes(f.name))).map(
      (f) => ({
        food_item_id: f.id,
        name: f.name,
        serving_label: f.serving_label,
        servings: 1,
        calories: Number(f.calories),
        protein_g: Number(f.protein_g),
        carbs_g: Number(f.carbs_g),
        fat_g: Number(f.fat_g),
        fiber_g: Number(f.fiber_g),
        iron_mg: Number(f.iron_mg),
        calcium_mg: Number(f.calcium_mg),
        vitamin_c_mg: Number(f.vitamin_c_mg),
        estimated_cost_inr: Number(f.estimated_cost_inr),
        confidence: 'local_estimate',
      }),
    )
    const totals = sumEntries(items)
    const mealGoals = {
      ...DEFAULT_GOALS,
      protein_goal_g: 20,
      fiber_goal_g: 8,
      iron_goal_mg: 6,
      calcium_goal_mg: 330,
      vitamin_c_goal_mg: 25,
    }
    const nutrientGaps = computeGaps(totals, mealGoals, foods, 0).filter(
      (g) => g.key !== 'water_ml',
    )
    const budgetAdditions = nutrientGaps
      .flatMap((g) =>
        g.suggestions.slice(0, 1).map((s) => ({
          name: s.name,
          serving_label: s.serving_label,
          estimated_cost_inr: s.estimated_cost_inr,
          helps_with: g.label,
        })),
      )
      .slice(0, 4)

    return {
      provider: 'local_catalog_estimator',
      is_live_vision: false,
      detected_items: items,
      totals,
      nutrient_gaps: nutrientGaps,
      budget_additions: budgetAdditions,
      disclaimer:
        'Approximate estimate only — not a medical measurement. Please edit items or serving sizes as needed.',
    }
  }
}

// ---------- Local Fallback Generators ----------

function allowedTypes(pref) {
  if (pref === 'vegan') return ['vegan']
  if (pref === 'vegetarian') return ['vegan', 'vegetarian']
  if (pref === 'eggetarian') return ['vegan', 'vegetarian', 'eggetarian']
  return ['vegan', 'vegetarian', 'eggetarian', 'non-vegetarian']
}

function localSmartPlan(foods, calorieGoal, dietaryPreference) {
  const allowed = allowedTypes(dietaryPreference)
  const pool = foods.filter((f) => allowed.includes(f.dietary_type))
  const pick = (cats, idx = 0) => pool.filter((f) => cats.includes(f.category))[idx] || null
  const breakfast = pick(['breakfast'])
  const lunch = [pick(['bread_grain'], 0), pick(['dal_legume'], 0), pick(['vegetable'], 0)].filter(
    Boolean,
  )
  const snack = pick(['snack', 'fruit'])
  const dinner = [
    pick(['bread_grain'], 1) || pick(['bread_grain'], 0),
    pick(['dal_legume', 'main'], 1) || pick(['dal_legume'], 0),
  ].filter(Boolean)

  const meals = [
    breakfast && { meal_type: 'breakfast', title: breakfast.name, items: [breakfast], totals: sumEntries([breakfast]) },
    lunch.length && { meal_type: 'lunch', title: lunch.map((i) => i.name).join(' + '), items: lunch, totals: sumEntries(lunch) },
    snack && { meal_type: 'snack', title: snack.name, items: [snack], totals: sumEntries([snack]) },
    dinner.length && { meal_type: 'dinner', title: dinner.map((i) => i.name).join(' + '), items: dinner, totals: sumEntries(dinner) },
  ].filter(Boolean)

  return {
    dietary_preference: dietaryPreference,
    calorie_goal: calorieGoal,
    meals,
    daily_totals: sumEntries(meals.flatMap((m) => m.items)),
  }
}

function localBudgetMeals(foods, budgetInr, dietaryPreference) {
  const allowed = allowedTypes(dietaryPreference)
  const sorted = [...foods]
    .filter((f) => allowed.includes(f.dietary_type))
    .sort((a, b) => Number(a.estimated_cost_inr) - Number(b.estimated_cost_inr))
  const pick = (cats) => sorted.find((f) => cats.includes(f.category))
  const raw = [
    { meal_type: 'breakfast', items: [pick(['breakfast'])].filter(Boolean) },
    { meal_type: 'lunch', items: [pick(['bread_grain']), pick(['dal_legume'])].filter(Boolean) },
    { meal_type: 'snack', items: [pick(['fruit', 'snack'])].filter(Boolean) },
    { meal_type: 'dinner', items: [pick(['main', 'dal_legume']), pick(['bread_grain'])].filter(Boolean) },
  ]
  let cost = 0
  const meals = []
  for (const m of raw) {
    const t = sumEntries(m.items)
    if (meals.length === 0 || cost + t.estimated_cost_inr <= budgetInr) {
      cost = round1(cost + t.estimated_cost_inr)
      meals.push({ ...m, title: m.items.map((i) => i.name).join(' + '), totals: t })
    }
  }
  return {
    budget_inr: budgetInr,
    estimated_total_cost_inr: cost,
    remaining_budget_inr: round1(Math.max(budgetInr - cost, 0)),
    within_budget: cost <= budgetInr,
    meals,
    daily_totals: sumEntries(meals.flatMap((m) => m.items)),
  }
}

function localPantryMatch(foods, ingredients) {
  const norm = ingredients.map((s) => s.trim().toLowerCase()).filter(Boolean)
  return foods
    .map((f) => {
      const fi = (f.common_ingredients || []).map((i) => i.toLowerCase())
      const matched = fi.filter((ing) => norm.some((u) => ing.includes(u) || u.includes(ing)))
      const missing = fi.filter((ing) => !matched.includes(ing))
      return {
        ...f,
        matched_ingredients: matched,
        missing_ingredients: missing,
        match_percent: fi.length ? Math.round((matched.length / fi.length) * 100) : 0,
      }
    })
    .filter((x) => x.matched_ingredients.length > 0)
    .sort((a, b) => b.match_percent - a.match_percent)
    .slice(0, 8)
}
