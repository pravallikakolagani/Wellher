import { requireSupabase } from '../../config/supabase.js'
import { AppError } from '../../middleware/errorHandler.js'
import {
  DIETARY_PREFERENCES,
  requireDate,
  requireMealType,
  requireNonEmptyString,
  toNonNegativeNumber,
  toPositiveNumber,
  todayIsoDate,
} from '../../middleware/validate.js'
import {
  analyzeFoodPhoto,
  analyzeNutrientGaps,
  generateBudgetMeals,
  generateSmartPlan,
  matchPantryRecipes,
  round1,
  sumNutrition,
} from './nutriher.service.js'

const DEFAULT_GOALS = {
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
  daily_food_budget_inr: 250,
}

async function fetchUserProfile(db, userId) {
  const { data } = await db.from('profiles').select('*').eq('id', userId).maybeSingle()
  return data ? { ...DEFAULT_GOALS, ...data } : DEFAULT_GOALS
}

async function fetchAllFoods(db) {
  const { data, error } = await db.from('food_items').select('*').order('name')
  if (error) throw new AppError(error.message, 500)
  return data || []
}

// ---------- Food Catalog & Substitutions (Public Read) ----------

export async function listFoods(req, res, next) {
  try {
    const db = requireSupabase()
    const { search, category, dietary_type, region, budget_only } = req.query

    let query = db.from('food_items').select('*').order('name')

    if (category) query = query.eq('category', category)
    if (dietary_type) query = query.eq('dietary_type', dietary_type)
    if (region) query = query.eq('region', region)
    if (budget_only === 'true') query = query.eq('is_budget_friendly', true)

    const { data, error } = await query
    if (error) throw new AppError(error.message, 500)

    let foods = data || []
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase()
      foods = foods.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          (f.regional_name || '').toLowerCase().includes(q) ||
          (f.region || '').toLowerCase().includes(q),
      )
    }

    res.json({ count: foods.length, items: foods })
  } catch (err) {
    next(err)
  }
}

export async function listSubstitutions(req, res, next) {
  try {
    const db = requireSupabase()
    const { data, error } = await db.from('food_substitutions').select('*').order('original_food')
    if (error) throw new AppError(error.message, 500)

    let items = data || []
    const search = req.query.search ? String(req.query.search).trim().toLowerCase() : ''
    if (search) {
      items = items.filter(
        (s) =>
          s.original_food.toLowerCase().includes(search) ||
          s.healthier_option.toLowerCase().includes(search) ||
          s.affordable_option.toLowerCase().includes(search),
      )
    }

    res.json({ count: items.length, items })
  } catch (err) {
    next(err)
  }
}

// ---------- Profile & Nutrition Goals ----------

export async function getProfile(req, res, next) {
  try {
    const db = requireSupabase()
    const profile = await fetchUserProfile(db, req.user.id)
    res.json({ profile })
  } catch (err) {
    next(err)
  }
}

export async function updateProfile(req, res, next) {
  try {
    const db = requireSupabase()
    const body = req.body || {}
    const updates = {}

    if (body.display_name !== undefined) updates.display_name = String(body.display_name).trim()
    if (body.daily_calorie_goal !== undefined) {
      updates.daily_calorie_goal = Math.round(
        toPositiveNumber(body.daily_calorie_goal, 'daily_calorie_goal'),
      )
    }
    if (body.protein_goal_g !== undefined) {
      updates.protein_goal_g = toPositiveNumber(body.protein_goal_g, 'protein_goal_g')
    }
    if (body.carbs_goal_g !== undefined) {
      updates.carbs_goal_g = toPositiveNumber(body.carbs_goal_g, 'carbs_goal_g')
    }
    if (body.fat_goal_g !== undefined) {
      updates.fat_goal_g = toPositiveNumber(body.fat_goal_g, 'fat_goal_g')
    }
    if (body.fiber_goal_g !== undefined) {
      updates.fiber_goal_g = toPositiveNumber(body.fiber_goal_g, 'fiber_goal_g')
    }
    if (body.iron_goal_mg !== undefined) {
      updates.iron_goal_mg = toPositiveNumber(body.iron_goal_mg, 'iron_goal_mg')
    }
    if (body.calcium_goal_mg !== undefined) {
      updates.calcium_goal_mg = toPositiveNumber(body.calcium_goal_mg, 'calcium_goal_mg')
    }
    if (body.vitamin_c_goal_mg !== undefined) {
      updates.vitamin_c_goal_mg = toPositiveNumber(body.vitamin_c_goal_mg, 'vitamin_c_goal_mg')
    }
    if (body.water_goal_ml !== undefined) {
      updates.water_goal_ml = Math.round(toPositiveNumber(body.water_goal_ml, 'water_goal_ml'))
    }
    if (body.daily_food_budget_inr !== undefined) {
      updates.daily_food_budget_inr = toNonNegativeNumber(
        body.daily_food_budget_inr,
        'daily_food_budget_inr',
      )
    }
    if (body.dietary_preference !== undefined) {
      if (!DIETARY_PREFERENCES.includes(body.dietary_preference)) {
        throw new AppError(
          `dietary_preference must be one of: ${DIETARY_PREFERENCES.join(', ')}`,
          400,
        )
      }
      updates.dietary_preference = body.dietary_preference
    }

    const { data, error } = await db
      .from('profiles')
      .upsert({ id: req.user.id, ...updates }, { onConflict: 'id' })
      .select()
      .single()

    if (error) throw new AppError(error.message, 500)
    res.json({ profile: data })
  } catch (err) {
    next(err)
  }
}

// ---------- Food Diary CRUD ----------

export async function getDiary(req, res, next) {
  try {
    const db = requireSupabase()
    const date = requireDate(req.query.date)

    const [{ data: entries, error }, profile] = await Promise.all([
      db
        .from('food_diary_entries')
        .select('*')
        .eq('user_id', req.user.id)
        .eq('entry_date', date)
        .order('created_at', { ascending: true }),
      fetchUserProfile(db, req.user.id),
    ])

    if (error) throw new AppError(error.message, 500)

    const items = entries || []
    res.json({
      date,
      entries: items,
      totals: sumNutrition(items),
      goals: profile,
    })
  } catch (err) {
    next(err)
  }
}

export async function createDiaryEntry(req, res, next) {
  try {
    const db = requireSupabase()
    const b = req.body || {}

    const payload = {
      user_id: req.user.id,
      food_item_id: b.food_item_id || null,
      entry_date: requireDate(b.entry_date, 'entry_date'),
      meal_type: requireMealType(b.meal_type),
      food_name: requireNonEmptyString(b.food_name, 'food_name'),
      serving_label: b.serving_label ? String(b.serving_label).trim() : '1 serving',
      servings: toPositiveNumber(b.servings, 'servings', 1),
      calories: toNonNegativeNumber(b.calories, 'calories', 0),
      protein_g: toNonNegativeNumber(b.protein_g, 'protein_g', 0),
      carbs_g: toNonNegativeNumber(b.carbs_g, 'carbs_g', 0),
      fat_g: toNonNegativeNumber(b.fat_g, 'fat_g', 0),
      fiber_g: toNonNegativeNumber(b.fiber_g, 'fiber_g', 0),
      iron_mg: toNonNegativeNumber(b.iron_mg, 'iron_mg', 0),
      calcium_mg: toNonNegativeNumber(b.calcium_mg, 'calcium_mg', 0),
      vitamin_c_mg: toNonNegativeNumber(b.vitamin_c_mg, 'vitamin_c_mg', 0),
      estimated_cost_inr:
        b.estimated_cost_inr !== undefined && b.estimated_cost_inr !== null
          ? toNonNegativeNumber(b.estimated_cost_inr, 'estimated_cost_inr', 0)
          : null,
      source: ['manual', 'catalog', 'ai_scanner', 'meal_plan'].includes(b.source)
        ? b.source
        : 'manual',
      is_estimated: Boolean(b.is_estimated),
      notes: b.notes ? String(b.notes).trim() : null,
    }

    const { data, error } = await db.from('food_diary_entries').insert(payload).select().single()
    if (error) throw new AppError(error.message, 500)

    res.status(201).json({ entry: data })
  } catch (err) {
    next(err)
  }
}

export async function updateDiaryEntry(req, res, next) {
  try {
    const db = requireSupabase()
    const b = req.body || {}
    const updates = {}

    if (b.entry_date !== undefined) updates.entry_date = requireDate(b.entry_date, 'entry_date')
    if (b.meal_type !== undefined) updates.meal_type = requireMealType(b.meal_type)
    if (b.food_name !== undefined) updates.food_name = requireNonEmptyString(b.food_name, 'food_name')
    if (b.serving_label !== undefined) updates.serving_label = String(b.serving_label).trim()
    if (b.servings !== undefined) updates.servings = toPositiveNumber(b.servings, 'servings')
    for (const key of [
      'calories',
      'protein_g',
      'carbs_g',
      'fat_g',
      'fiber_g',
      'iron_mg',
      'calcium_mg',
      'vitamin_c_mg',
      'estimated_cost_inr',
    ]) {
      if (b[key] !== undefined) updates[key] = toNonNegativeNumber(b[key], key)
    }
    if (b.notes !== undefined) updates.notes = b.notes ? String(b.notes).trim() : null

    const { data, error } = await db
      .from('food_diary_entries')
      .update(updates)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .maybeSingle()

    if (error) throw new AppError(error.message, 500)
    if (!data) throw new AppError('Diary entry not found', 404)

    res.json({ entry: data })
  } catch (err) {
    next(err)
  }
}

export async function deleteDiaryEntry(req, res, next) {
  try {
    const db = requireSupabase()
    const { data, error } = await db
      .from('food_diary_entries')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .maybeSingle()

    if (error) throw new AppError(error.message, 500)
    if (!data) throw new AppError('Diary entry not found', 404)

    res.json({ deleted: true, id: req.params.id })
  } catch (err) {
    next(err)
  }
}

// ---------- Water Intake Tracking ----------

export async function getWaterLogs(req, res, next) {
  try {
    const db = requireSupabase()
    const date = requireDate(req.query.date)

    const [{ data, error }, profile] = await Promise.all([
      db
        .from('water_logs')
        .select('*')
        .eq('user_id', req.user.id)
        .eq('log_date', date)
        .order('logged_at', { ascending: false }),
      fetchUserProfile(db, req.user.id),
    ])

    if (error) throw new AppError(error.message, 500)
    const logs = data || []
    const totalMl = logs.reduce((sum, l) => sum + Number(l.amount_ml || 0), 0)

    res.json({
      date,
      total_ml: totalMl,
      goal_ml: Number(profile.water_goal_ml) || 2500,
      logs,
    })
  } catch (err) {
    next(err)
  }
}

export async function createWaterLog(req, res, next) {
  try {
    const db = requireSupabase()
    const logDate = requireDate(req.body?.log_date, 'log_date')
    const amountMl = Math.round(toPositiveNumber(req.body?.amount_ml, 'amount_ml'))

    if (amountMl > 5000) {
      throw new AppError('amount_ml must be 5000 or less per entry', 400)
    }

    const { data, error } = await db
      .from('water_logs')
      .insert({ user_id: req.user.id, log_date: logDate, amount_ml: amountMl })
      .select()
      .single()

    if (error) throw new AppError(error.message, 500)
    res.status(201).json({ log: data })
  } catch (err) {
    next(err)
  }
}

export async function deleteWaterLog(req, res, next) {
  try {
    const db = requireSupabase()
    const { data, error } = await db
      .from('water_logs')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .maybeSingle()

    if (error) throw new AppError(error.message, 500)
    if (!data) throw new AppError('Water log not found', 404)

    res.json({ deleted: true, id: req.params.id })
  } catch (err) {
    next(err)
  }
}

// ---------- Meal Planning CRUD ----------

export async function listMealPlans(req, res, next) {
  try {
    const db = requireSupabase()
    let query = db
      .from('meal_plans')
      .select('*')
      .eq('user_id', req.user.id)
      .order('plan_date', { ascending: true })

    if (req.query.start_date) query = query.gte('plan_date', requireDate(req.query.start_date, 'start_date'))
    if (req.query.end_date) query = query.lte('plan_date', requireDate(req.query.end_date, 'end_date'))

    const { data, error } = await query
    if (error) throw new AppError(error.message, 500)

    res.json({ plans: data || [] })
  } catch (err) {
    next(err)
  }
}

export async function createMealPlan(req, res, next) {
  try {
    const db = requireSupabase()
    const b = req.body || {}

    const payload = {
      user_id: req.user.id,
      plan_date: requireDate(b.plan_date, 'plan_date'),
      meal_type: requireMealType(b.meal_type),
      title: requireNonEmptyString(b.title, 'title'),
      food_item_id: b.food_item_id || null,
      estimated_calories: toNonNegativeNumber(b.estimated_calories, 'estimated_calories', 0),
      protein_g: toNonNegativeNumber(b.protein_g, 'protein_g', 0),
      carbs_g: toNonNegativeNumber(b.carbs_g, 'carbs_g', 0),
      fat_g: toNonNegativeNumber(b.fat_g, 'fat_g', 0),
      estimated_cost_inr: toNonNegativeNumber(b.estimated_cost_inr, 'estimated_cost_inr', 0),
      dietary_tag: b.dietary_tag ? String(b.dietary_tag).trim() : null,
      source: ['manual', 'smart_planner', 'budget_generator', 'pantry_to_meal'].includes(b.source)
        ? b.source
        : 'manual',
      notes: b.notes ? String(b.notes).trim() : null,
    }

    const { data, error } = await db.from('meal_plans').insert(payload).select().single()
    if (error) throw new AppError(error.message, 500)

    res.status(201).json({ plan: data })
  } catch (err) {
    next(err)
  }
}

export async function deleteMealPlan(req, res, next) {
  try {
    const db = requireSupabase()
    const { data, error } = await db
      .from('meal_plans')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .maybeSingle()

    if (error) throw new AppError(error.message, 500)
    if (!data) throw new AppError('Meal plan not found', 404)

    res.json({ deleted: true, id: req.params.id })
  } catch (err) {
    next(err)
  }
}

// ---------- Nutrition History & Nutrient Gap Analyzer ----------

export async function getNutritionHistory(req, res, next) {
  try {
    const db = requireSupabase()
    const days = Math.min(Math.max(Number(req.query.days) || 7, 1), 30)
    const today = new Date(`${todayIsoDate()}T00:00:00Z`)
    const startDate = new Date(today)
    startDate.setUTCDate(today.getUTCDate() - (days - 1))
    const startIso = startDate.toISOString().slice(0, 10)

    const [{ data: entries, error: dErr }, { data: water, error: wErr }, profile] =
      await Promise.all([
        db
          .from('food_diary_entries')
          .select('*')
          .eq('user_id', req.user.id)
          .gte('entry_date', startIso)
          .order('entry_date', { ascending: true }),
        db
          .from('water_logs')
          .select('*')
          .eq('user_id', req.user.id)
          .gte('log_date', startIso),
        fetchUserProfile(db, req.user.id),
      ])

    if (dErr) throw new AppError(dErr.message, 500)
    if (wErr) throw new AppError(wErr.message, 500)

    const map = new Map()
    for (let i = 0; i < days; i += 1) {
      const d = new Date(startDate)
      d.setUTCDate(startDate.getUTCDate() + i)
      const iso = d.toISOString().slice(0, 10)
      map.set(iso, {
        date: iso,
        calories: 0,
        protein_g: 0,
        carbs_g: 0,
        fat_g: 0,
        fiber_g: 0,
        water_ml: 0,
        entries_count: 0,
      })
    }

    for (const e of entries || []) {
      const day = map.get(e.entry_date)
      if (!day) continue
      day.calories = round1(day.calories + Number(e.calories || 0))
      day.protein_g = round1(day.protein_g + Number(e.protein_g || 0))
      day.carbs_g = round1(day.carbs_g + Number(e.carbs_g || 0))
      day.fat_g = round1(day.fat_g + Number(e.fat_g || 0))
      day.fiber_g = round1(day.fiber_g + Number(e.fiber_g || 0))
      day.entries_count += 1
    }

    for (const w of water || []) {
      const day = map.get(w.log_date)
      if (!day) continue
      day.water_ml += Number(w.amount_ml || 0)
    }

    res.json({ days, goals: profile, history: Array.from(map.values()) })
  } catch (err) {
    next(err)
  }
}

export async function getNutrientGaps(req, res, next) {
  try {
    const db = requireSupabase()
    const date = requireDate(req.query.date)

    const [{ data: entries, error: dErr }, { data: water, error: wErr }, profile, foods] =
      await Promise.all([
        db
          .from('food_diary_entries')
          .select('*')
          .eq('user_id', req.user.id)
          .eq('entry_date', date),
        db.from('water_logs').select('*').eq('user_id', req.user.id).eq('log_date', date),
        fetchUserProfile(db, req.user.id),
        fetchAllFoods(db),
      ])

    if (dErr) throw new AppError(dErr.message, 500)
    if (wErr) throw new AppError(wErr.message, 500)

    const totals = sumNutrition(entries || [])
    const waterMl = (water || []).reduce((sum, l) => sum + Number(l.amount_ml || 0), 0)
    const gaps = analyzeNutrientGaps(totals, profile, foods, waterMl)

    res.json({ date, totals, water_ml: waterMl, goals: profile, gaps })
  } catch (err) {
    next(err)
  }
}

// ---------- Smart Meal Planner & Budget Meal Generator ----------

export async function smartPlanHandler(req, res, next) {
  try {
    const db = requireSupabase()
    const foods = await fetchAllFoods(db)
    const plan = generateSmartPlan(foods, req.body || {})
    res.json(plan)
  } catch (err) {
    next(err)
  }
}

export async function budgetMealsHandler(req, res, next) {
  try {
    const db = requireSupabase()
    const foods = await fetchAllFoods(db)
    const plan = generateBudgetMeals(foods, req.body || {})
    res.json(plan)
  } catch (err) {
    next(err)
  }
}

// ---------- Pantry-to-Meal ----------

export async function listPantry(req, res, next) {
  try {
    const db = requireSupabase()
    const { data, error } = await db
      .from('pantry_items')
      .select('*')
      .eq('user_id', req.user.id)
      .order('ingredient_name')

    if (error) throw new AppError(error.message, 500)
    res.json({ items: data || [] })
  } catch (err) {
    next(err)
  }
}

export async function addPantryItem(req, res, next) {
  try {
    const db = requireSupabase()
    const ingredientName = requireNonEmptyString(req.body?.ingredient_name, 'ingredient_name').toLowerCase()
    const quantityNote = req.body?.quantity_note ? String(req.body.quantity_note).trim() : null

    const { data, error } = await db
      .from('pantry_items')
      .upsert(
        { user_id: req.user.id, ingredient_name: ingredientName, quantity_note: quantityNote },
        { onConflict: 'user_id,ingredient_name' },
      )
      .select()
      .single()

    if (error) throw new AppError(error.message, 500)
    res.status(201).json({ item: data })
  } catch (err) {
    next(err)
  }
}

export async function deletePantryItem(req, res, next) {
  try {
    const db = requireSupabase()
    const { data, error } = await db
      .from('pantry_items')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .maybeSingle()

    if (error) throw new AppError(error.message, 500)
    if (!data) throw new AppError('Pantry item not found', 404)

    res.json({ deleted: true, id: req.params.id })
  } catch (err) {
    next(err)
  }
}

export async function suggestFromPantry(req, res, next) {
  try {
    const db = requireSupabase()
    const rawIngredients = Array.isArray(req.body?.ingredients) ? req.body.ingredients : []
    const foods = await fetchAllFoods(db)
    const suggestions = matchPantryRecipes(foods, rawIngredients)

    res.json({ ingredients: rawIngredients, count: suggestions.length, suggestions })
  } catch (err) {
    next(err)
  }
}

// ---------- AI Food Scanner ----------

export async function analyzeScannerPhoto(req, res, next) {
  try {
    const db = requireSupabase()
    const foods = await fetchAllFoods(db)
    const hintText = req.body?.hint ? String(req.body.hint).trim() : ''

    const result = await analyzeFoodPhoto({
      file: req.file || null,
      hintText,
      foods,
      goals: DEFAULT_GOALS,
    })

    // Save scan history automatically when user is authenticated
    let savedScan = null
    if (req.user) {
      const { data } = await db
        .from('ai_food_scans')
        .insert({
          user_id: req.user.id,
          image_filename: result.image_filename,
          detected_items: result.detected_items,
          total_calories: result.totals.calories,
          total_protein_g: result.totals.protein_g,
          total_carbs_g: result.totals.carbs_g,
          total_fat_g: result.totals.fat_g,
          nutrient_gaps: result.nutrient_gaps,
          budget_additions: result.budget_additions,
          analysis_provider: result.provider,
          disclaimer: result.disclaimer,
        })
        .select()
        .single()
      savedScan = data || null
    }

    res.json({ ...result, scan_id: savedScan?.id || null })
  } catch (err) {
    next(err)
  }
}

export async function getScannerHistory(req, res, next) {
  try {
    const db = requireSupabase()
    const { data, error } = await db
      .from('ai_food_scans')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) throw new AppError(error.message, 500)
    res.json({ scans: data || [] })
  } catch (err) {
    next(err)
  }
}

export async function updateScannerResult(req, res, next) {
  try {
    const db = requireSupabase()
    const items = Array.isArray(req.body?.detected_items) ? req.body.detected_items : null
    if (!items) throw new AppError('detected_items array is required', 400)

    const totals = sumNutrition(items)
    const { data, error } = await db
      .from('ai_food_scans')
      .update({
        detected_items: items,
        total_calories: totals.calories,
        total_protein_g: totals.protein_g,
        total_carbs_g: totals.carbs_g,
        total_fat_g: totals.fat_g,
        is_user_corrected: true,
      })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .maybeSingle()

    if (error) throw new AppError(error.message, 500)
    if (!data) throw new AppError('Scan record not found', 404)

    res.json({ scan: data })
  } catch (err) {
    next(err)
  }
}
