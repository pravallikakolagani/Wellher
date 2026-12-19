import { Router } from 'express'

const router = Router()

router.get('/status', (_req, res) => {
  res.json({
    module: 'mental-wellbeing',
    owner: 'mahathikanneboina-rgb',
    status: 'reserved',
    message: 'Mental Wellbeing routes will be added once Developer 3 finalises module requirements.',
  })
})

export default router
