const express = require("express")
const { authenticate, authorize } = require("../middleware/auth")
const AnalyticsController = require("../controllers/AnalyticsController")

const router = express.Router()

/**
 * @swagger
 * /analytics/dashboard:
 *   get:
 *     summary: Obtener métricas del dashboard
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Métricas del dashboard
 */
router.get("/dashboard", authenticate, authorize("club_owner", "admin"), AnalyticsController.getDashboardMetrics)

/**
 * @swagger
 * /analytics/events/{eventId}:
 *   get:
 *     summary: Obtener analytics de evento específico
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics del evento
 */
router.get("/events/:eventId", authenticate, AnalyticsController.getEventAnalytics)

/**
 * @swagger
 * /analytics/sales:
 *   get:
 *     summary: Obtener reporte de ventas
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reporte de ventas
 */
router.get("/sales", authenticate, authorize("club_owner", "admin"), AnalyticsController.getSalesReport)

module.exports = router
