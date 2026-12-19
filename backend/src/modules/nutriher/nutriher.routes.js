import { Router } from 'express'
import multer from 'multer'
import { requireAuth } from '../../middleware/auth.js'
import { supabaseAuth } from '../../config/supabase.js'
import {
  addPantryItem,
  analyzeScannerPhoto,
  budgetMealsHandler,
  createDiaryEntry,
  createMealPlan,
  createWaterLog,
  deleteDiaryEntry,
  deleteMealPlan,
  deletePantryItem,
  deleteWaterLog,
  getDiary,
  getNutrientGaps,
  getNutritionHistory,
  getProfile,
  getScannerHistory,
  getWaterLogs,
  listFoods,
  listMealPlans,
  listPantry,
  listSubstitutions,
  smartPlanHandler,
  suggestFromPantry,
  updateDiaryEntry,
  updateProfile,
  updateScannerResult,
} from './nutriher.controller.js'

const router = Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true)
    else cb(new Error('Only image uploads are supported for the AI Food Scanner'))
  },
})

// Optional auth helper for scanner (works before sign-in, saves history when signed in)
async function optionalAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || ''
    if (supabaseAuth && header.startsWith('Bearer ')) {
      const token = header.slice('Bearer '.length).trim()
      if (token) {
        const { data } = await supabaseAuth.auth.getUser(token)
        if (data?.user) req.user = data.user
      }
    }
  } catch {
    // Ignore optional auth failures
  }
  next()
}

// Public read & planning tools (powered by shared Indian food catalog)
router.get('/foods', listFoods)
router.get('/substitutions', listSubstitutions)
router.post('/smart-plan', smartPlanHandler)
router.post('/budget-meals', budgetMealsHandler)
router.post('/pantry/suggest', suggestFromPantry)
router.post('/scanner/analyze', optionalAuth, upload.single('image'), analyzeScannerPhoto)

// Authenticated per-user routes
router.get('/profile', requireAuth, getProfile)
router.put('/profile', requireAuth, updateProfile)

router.get('/diary', requireAuth, getDiary)
router.post('/diary', requireAuth, createDiaryEntry)
router.put('/diary/:id', requireAuth, updateDiaryEntry)
router.delete('/diary/:id', requireAuth, deleteDiaryEntry)

router.get('/water', requireAuth, getWaterLogs)
router.post('/water', requireAuth, createWaterLog)
router.delete('/water/:id', requireAuth, deleteWaterLog)

router.get('/meal-plans', requireAuth, listMealPlans)
router.post('/meal-plans', requireAuth, createMealPlan)
router.delete('/meal-plans/:id', requireAuth, deleteMealPlan)

router.get('/history', requireAuth, getNutritionHistory)
router.get('/gaps', requireAuth, getNutrientGaps)

router.get('/pantry', requireAuth, listPantry)
router.post('/pantry', requireAuth, addPantryItem)
router.delete('/pantry/:id', requireAuth, deletePantryItem)

router.get('/scanner/history', requireAuth, getScannerHistory)
router.put('/scanner/:id', requireAuth, updateScannerResult)

export default router
