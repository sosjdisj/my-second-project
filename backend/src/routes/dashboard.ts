import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as dashboardController from '@/controller/dashboard.controller'

const router = express.Router()

router.get('', asyncHandler(dashboardController.getDashboardData))

export default router