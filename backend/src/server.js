import app from './app.js'
import { env, isSupabaseConfigured, isVisionAiConfigured } from './config/env.js'

app.listen(env.port, () => {
  console.log(`WellHer API running at http://localhost:${env.port}`)
  console.log(`  Supabase connected: ${isSupabaseConfigured() ? 'YES' : 'NO (add backend/.env)'}`)
  console.log(
    `  Vision AI scanner:  ${isVisionAiConfigured() ? 'GEMINI LIVE' : 'Catalog estimator mode'}`,
  )
})
