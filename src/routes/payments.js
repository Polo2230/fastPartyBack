const express = require("express")
const { authenticate } = require("../middleware/auth")
const { validate } = require("../middleware/validation")
const PaymentController = require("../controllers/PaymentController")
const { paymentSchemas } = require("../validators/paymentValidators")

const router = express.Router()

/**
 * @swagger
 * /payments/process:
 *   post:
 *     summary: Procesar pago
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pago procesado
 */
router.post("/process", authenticate, validate(paymentSchemas.processPayment), PaymentController.processPayment)

/**
 * @swagger
 * /payments/webhook/stripe:
 *   post:
 *     summary: Webhook de Stripe
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: Webhook procesado
 */
router.post("/webhook/stripe", PaymentController.stripeWebhook)

/**
 * @swagger
 * /payments/{id}/refund:
 *   post:
 *     summary: Procesar reembolso
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reembolso procesado
 */
router.post("/:id/refund", authenticate, validate(paymentSchemas.processRefund), PaymentController.processRefund)

module.exports = router
