import cors from 'cors'
import express from 'express'
import { env, isSupabaseConfigured, isVisionAiConfigured } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import nutriherRoutes from './modules/nutriher/nutriher.routes.js'
import femtechRoutes from './modules/femtech/femtech.routes.js'
import mentalWellbeingRoutes from './modules/mental-wellbeing/mentalWellbeing.routes.js'

const app = express()

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
    credentials: true,
  }),
)
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'WellHer API',
    supabaseConfigured: isSupabaseConfigured(),
    visionAiConfigured: isVisionAiConfigured(),
    modules: ['nutriher', 'femtech', 'mental-wellbeing'],
  })
})

app.use('/api/nutriher', nutriherRoutes)
app.use('/api/femtech', femtechRoutes)
app.use('/api/mental-wellbeing', mentalWellbeingRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
