import { env, isVisionAiConfigured } from '../../config/env.js'

export const SCANNER_DISCLAIMER =
  'Approximate estimate only — not a medical measurement. Please review and adjust food items or serving sizes before logging.'

export function round1(num) {
  return Math.round((Number(num) || 0) * 10) / 10
}

export function sumNutrition(entries = []) {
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

export function allowedDietaryTypes(preference) {
  switch (preference) {
    case 'vegan':
      return ['vegan']
    case 'vegetarian':
      return ['vegan', 'vegetarian']
    case 'eggetarian':
      return ['vegan', 'vegetarian', 'eggetarian']
    case 'pescatarian':
    case 'non-vegetarian':
    default:
      return ['vegan', 'vegetarian', 'eggetarian', 'non-vegetarian']
  }
}

export function analyzeNutrientGaps(totals, goals, foodCatalog = [], waterMl = null) {
  const checks = [
    { key: 'protein_g', label: 'Protein', unit: 'g', goal: Number(goals.protein_goal_g) || 60 },
    { key: 'fiber_g', label: 'Fiber', unit: 'g', goal: Number(goals.fiber_goal_g) || 25 },
    { key: 'iron_mg', label: 'Iron', unit: 'mg', goal: Number(goals.iron_goal_mg) || 18 },
    { key: 'calcium_mg', label: 'Calcium', unit: 'mg', goal: Number(goals.calcium_goal_mg) || 1000 },
    {
      key: 'vitamin_c_mg',
      label: 'Vitamin C',
      unit: 'mg',
      goal: Number(goals.vitamin_c_goal_mg) || 75,
    },
  ]

  const gaps = []

  for (const check of checks) {
    const actual = round1(totals[check.key] || 0)
    const pct = check.goal > 0 ? Math.round((actual / check.goal) * 100) : 0
    if (pct < 75) {
      const suggestions = foodCatalog
        .filter((f) => Number(f[check.key]) > 0)
        .sort((a, b) => {
          const scoreA = (Number(a[check.key]) || 0) / Math.max(Number(a.estimated_cost_inr) || 10, 5)
          const scoreB = (Number(b[check.key]) || 0) / Math.max(Number(b.estimated_cost_inr) || 10, 5)
          return scoreB - scoreA
        })
        .slice(0, 3)
        .map((f) => ({
          id: f.id,
          name: f.name,
          serving_label: f.serving_label,
          amount_provided: round1(f[check.key]),
          unit: check.unit,
          estimated_cost_inr: Number(f.estimated_cost_inr) || 0,
        }))

      gaps.push({
        nutrient: check.key,
        label: check.label,
        current: actual,
        goal: check.goal,
        unit: check.unit,
        percent_met: pct,
        severity: pct < 40 ? 'high' : 'moderate',
        affordable_suggestions: suggestions,
      })
    }
  }

  if (waterMl !== null) {
    const waterGoal = Number(goals.water_goal_ml) || 2500
    const waterPct = Math.round((waterMl / waterGoal) * 100)
    if (waterPct < 75) {
      gaps.push({
        nutrient: 'water_ml',
        label: 'Water',
        current: waterMl,
        goal: waterGoal,
        unit: 'ml',
        percent_met: waterPct,
        severity: waterPct < 40 ? 'high' : 'moderate',
        affordable_suggestions: [
          {
            name: 'Plain Water / Lemon Water',
            serving_label: '1 glass (250ml)',
            amount_provided: 250,
            unit: 'ml',
            estimated_cost_inr: 0,
          },
          {
            name: 'Homemade Buttermilk (Chaas)',
            serving_label: '1 glass (250ml)',
            amount_provided: 250,
            unit: 'ml',
            estimated_cost_inr: 5,
          },
        ],
      })
    }
  }

  return gaps
}

function pickBestFit(items, targetCalories, maxCost = Infinity) {
  const affordable = items.filter((i) => Number(i.estimated_cost_inr) <= maxCost)
  const pool = affordable.length ? affordable : items
  if (!pool.length) return null

  return [...pool].sort((a, b) => {
    const diffA = Math.abs(Number(a.calories) - targetCalories)
    const diffB = Math.abs(Number(b.calories) - targetCalories)
    return diffA - diffB
  })[0]
}

export function generateSmartPlan(foods, options = {}) {
  const calorieGoal = Number(options.calorie_goal) || 2000
  const dietaryPreference = options.dietary_preference || 'vegetarian'
  const allowed = allowedDietaryTypes(dietaryPreference)
  const eligible = foods.filter((f) => allowed.includes(f.dietary_type))

  const byCategories = (cats) => eligible.filter((f) => cats.includes(f.category))

  const breakfastPool = byCategories(['breakfast'])
  const grainPool = byCategories(['bread_grain'])
  const proteinPool = byCategories(['dal_legume', 'main'])
  const vegPool = byCategories(['vegetable'])
  const snackPool = byCategories(['snack', 'fruit', 'dairy', 'beverage'])

  const breakfast = pickBestFit(breakfastPool, calorieGoal * 0.23)
  const lunchMain = pickBestFit(proteinPool, calorieGoal * 0.16)
  const lunchGrain = pickBestFit(grainPool, calorieGoal * 0.14)
  const lunchVeg = pickBestFit(vegPool, calorieGoal * 0.07)
  const snack = pickBestFit(snackPool, calorieGoal * 0.12)
  const dinnerPool = proteinPool.filter((p) => p.id !== lunchMain?.id)
  const dinnerMain = pickBestFit(dinnerPool.length ? dinnerPool : proteinPool, calorieGoal * 0.15)
  const dinnerGrain = pickBestFit(grainPool, calorieGoal * 0.13)

  const meals = [
    breakfast && { meal_type: 'breakfast', items: [breakfast] },
    (lunchMain || lunchGrain) && {
      meal_type: 'lunch',
      items: [lunchGrain, lunchMain, lunchVeg].filter(Boolean),
    },
    snack && { meal_type: 'snack', items: [snack] },
    (dinnerMain || dinnerGrain) && {
      meal_type: 'dinner',
      items: [dinnerGrain, dinnerMain].filter(Boolean),
    },
  ]
    .filter(Boolean)
    .map((meal) => ({
      meal_type: meal.meal_type,
      title: meal.items.map((i) => i.name).join(' + '),
      items: meal.items.map((i) => ({
        id: i.id,
        name: i.name,
        serving_label: i.serving_label,
        calories: Number(i.calories),
        protein_g: Number(i.protein_g),
        carbs_g: Number(i.carbs_g),
        fat_g: Number(i.fat_g),
        estimated_cost_inr: Number(i.estimated_cost_inr),
      })),
      totals: sumNutrition(meal.items),
    }))

  return {
    dietary_preference: dietaryPreference,
    calorie_goal: calorieGoal,
    meals,
    daily_totals: sumNutrition(meals.flatMap((m) => m.items)),
    note: 'Suggestions are generated from the WellHer Indian food catalog and use approximate nutritional values.',
  }
}

export function generateBudgetMeals(foods, options = {}) {
  const dailyBudget = Math.max(Number(options.budget_inr) || 150, 30)
  const dietaryPreference = options.dietary_preference || 'vegetarian'
  const allowed = allowedDietaryTypes(dietaryPreference)

  const eligible = foods
    .filter((f) => allowed.includes(f.dietary_type))
    .sort((a, b) => Number(a.estimated_cost_inr) - Number(b.estimated_cost_inr))

  const cheapestIn = (cats, maxCount = 1, excludeIds = new Set()) => {
    const picked = []
    for (const item of eligible) {
      if (picked.length >= maxCount) break
      if (excludeIds.has(item.id)) continue
      if (cats.includes(item.category)) {
        picked.push(item)
      }
    }
    return picked
  }

  const used = new Set()
  const breakfast = cheapestIn(['breakfast'], 1, used)
  breakfast.forEach((i) => used.add(i.id))

  const lunchProtein = cheapestIn(['dal_legume', 'main'], 1, used)
  lunchProtein.forEach((i) => used.add(i.id))
  const lunchGrain = cheapestIn(['bread_grain'], 1)

  const snack = cheapestIn(['snack', 'fruit'], 1, used)
  snack.forEach((i) => used.add(i.id))

  const dinnerProtein = cheapestIn(['dal_legume', 'main'], 1, used)
  const dinnerGrain = cheapestIn(['bread_grain'], 1)

  const rawMeals = [
    { meal_type: 'breakfast', items: breakfast },
    { meal_type: 'lunch', items: [...lunchGrain, ...lunchProtein] },
    { meal_type: 'snack', items: snack },
    { meal_type: 'dinner', items: [...dinnerGrain, ...dinnerProtein] },
  ].filter((m) => m.items.length > 0)

  const meals = []
  let runningCost = 0

  for (const meal of rawMeals) {
    const totals = sumNutrition(meal.items)
    if (meals.length === 0 || runningCost + totals.estimated_cost_inr <= dailyBudget) {
      runningCost = round1(runningCost + totals.estimated_cost_inr)
      meals.push({
        meal_type: meal.meal_type,
        title: meal.items.map((i) => i.name).join(' + '),
        items: meal.items.map((i) => ({
          id: i.id,
          name: i.name,
          serving_label: i.serving_label,
          calories: Number(i.calories),
          protein_g: Number(i.protein_g),
          carbs_g: Number(i.carbs_g),
          fat_g: Number(i.fat_g),
          estimated_cost_inr: Number(i.estimated_cost_inr),
        })),
        totals,
      })
    }
  }

  return {
    budget_inr: dailyBudget,
    dietary_preference: dietaryPreference,
    estimated_total_cost_inr: runningCost,
    remaining_budget_inr: round1(Math.max(dailyBudget - runningCost, 0)),
    within_budget: runningCost <= dailyBudget,
    meals,
    daily_totals: sumNutrition(meals.flatMap((m) => m.items)),
  }
}

export function matchPantryRecipes(foods, ingredients = []) {
  const normalized = ingredients
    .map((s) => String(s).trim().toLowerCase())
    .filter(Boolean)

  if (!normalized.length) return []

  return foods
    .map((food) => {
      const foodIngredients = (food.common_ingredients || []).map((i) => i.toLowerCase())
      const matched = foodIngredients.filter((ing) =>
        normalized.some((userIng) => ing.includes(userIng) || userIng.includes(ing)),
      )
      const missing = foodIngredients.filter((ing) => !matched.includes(ing))
      const matchPercent =
        foodIngredients.length > 0
          ? Math.round((matched.length / foodIngredients.length) * 100)
          : 0

      return {
        id: food.id,
        name: food.name,
        regional_name: food.regional_name,
        category: food.category,
        serving_label: food.serving_label,
        calories: Number(food.calories),
        protein_g: Number(food.protein_g),
        estimated_cost_inr: Number(food.estimated_cost_inr),
        matched_ingredients: matched,
        missing_ingredients: missing,
        match_percent: matchPercent,
      }
    })
    .filter((item) => item.matched_ingredients.length > 0)
    .sort((a, b) => b.match_percent - a.match_percent || b.matched_ingredients.length - a.matched_ingredients.length)
    .slice(0, 8)
}

async function analyzeWithGeminiVision(imageBuffer, mimeType, hintText) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel,
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`

  const prompt = [
    'Identify the likely food items in this meal photo (pay special attention to Indian and regional dishes such as dosa, idli, sambar, dal, roti, chapati, rice, sabzi, curd, etc.).',
    hintText ? `User hint about the meal: "${hintText}".` : '',
    'Return ONLY valid JSON matching this exact shape (no markdown fences):',
    '{"items":[{"name":"string","serving_label":"string","servings":1,"calories":0,"protein_g":0,"carbs_g":0,"fat_g":0,"fiber_g":0,"iron_mg":0,"calcium_mg":0,"vitamin_c_mg":0,"estimated_cost_inr":0,"confidence":"medium"}]}',
    'Values should be realistic approximate estimates per meal shown.',
  ]
    .filter(Boolean)
    .join('\n')

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: imageBuffer.toString('base64'),
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`Vision AI request failed (${response.status}): ${errText}`)
  }

  const payload = await response.json()
  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'
  const cleaned = rawText.replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(cleaned)
  return Array.isArray(parsed.items) ? parsed.items : []
}

function estimateFromHintAndCatalog(hintText, fileName, foods) {
  const haystack = `${hintText || ''} ${fileName || ''}`.toLowerCase()
  const tokens = haystack
    .split(/[,;/+&]+|\band\b|\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3)

  const matched = []
  const seen = new Set()

  for (const food of foods) {
    const name = food.name.toLowerCase()
    const regional = (food.regional_name || '').toLowerCase()
    const hit = tokens.some(
      (tok) =>
        name.includes(tok) ||
        regional.includes(tok) ||
        (tok === 'sabzi' && food.category === 'vegetable') ||
        (tok === 'veg' && food.category === 'vegetable') ||
        (tok === 'vegetables' && food.category === 'vegetable'),
    )
    if (hit && !seen.has(food.id)) {
      seen.add(food.id)
      matched.push({
        food_item_id: food.id,
        name: food.name,
        serving_label: food.serving_label,
        servings: 1,
        calories: Number(food.calories),
        protein_g: Number(food.protein_g),
        carbs_g: Number(food.carbs_g),
        fat_g: Number(food.fat_g),
        fiber_g: Number(food.fiber_g),
        iron_mg: Number(food.iron_mg),
        calcium_mg: Number(food.calcium_mg),
        vitamin_c_mg: Number(food.vitamin_c_mg),
        estimated_cost_inr: Number(food.estimated_cost_inr),
        confidence: 'estimated',
      })
    }
  }

  return matched
}

export async function analyzeFoodPhoto({ file, hintText, foods, goals }) {
  let detectedItems = []
  let provider = 'catalog_estimator'

  if (file && isVisionAiConfigured()) {
    try {
      detectedItems = await analyzeWithGeminiVision(file.buffer, file.mimetype, hintText)
      provider = 'gemini_vision'
    } catch (err) {
      console.warn('[NutriHer AI Scanner] Falling back to catalog estimator:', err.message)
    }
  }

  if (!detectedItems.length) {
    detectedItems = estimateFromHintAndCatalog(hintText, file?.originalname, foods)
  }

  if (!detectedItems.length) {
    const fallbackNames = ['Steamed Rice', 'Dal Tadka', 'Mixed Vegetable Sabzi']
    detectedItems = foods
      .filter((f) => fallbackNames.includes(f.name))
      .map((f) => ({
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
        confidence: 'placeholder_sample',
      }))
  }

  const mealTotals = sumNutrition(detectedItems)
  // Per-meal target is roughly 1/3 of daily targets
  const mealGoals = {
    protein_goal_g: round1((Number(goals?.protein_goal_g) || 60) / 3),
    fiber_goal_g: round1((Number(goals?.fiber_goal_g) || 25) / 3),
    iron_goal_mg: round1((Number(goals?.iron_goal_mg) || 18) / 3),
    calcium_goal_mg: round1((Number(goals?.calcium_goal_mg) || 1000) / 3),
    vitamin_c_goal_mg: round1((Number(goals?.vitamin_c_goal_mg) || 75) / 3),
  }

  const nutrientGaps = analyzeNutrientGaps(mealTotals, mealGoals, foods)
  const budgetAdditions = nutrientGaps
    .flatMap((g) => g.affordable_suggestions.map((s) => ({ ...s, helps_with: g.label })))
    .filter((item, idx, arr) => arr.findIndex((x) => x.name === item.name) === idx)
    .slice(0, 4)

  return {
    provider,
    is_live_vision: provider === 'gemini_vision',
    image_filename: file?.originalname || null,
    detected_items: detectedItems,
    totals: mealTotals,
    nutrient_gaps: nutrientGaps,
    budget_additions: budgetAdditions,
    disclaimer: SCANNER_DISCLAIMER,
  }
}
