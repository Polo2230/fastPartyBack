const express = require("express")
const { authenticate, authorize } = require("../middleware/auth")
const { validate, validatePagination } = require("../middleware/validation")
const TicketController = require("../controllers/TicketController")
const { ticketSchemas } = require("../validators/ticketValidators")

const router = express.Router()

/**
 * @swagger
 * /tickets/purchase:
 *   post:
 *     summary: Comprar boleto
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - event_id
 *               - category_id
 *             properties:
 *               event_id:
 *                 type: integer
 *               category_id:
 *                 type: integer
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 10
 *               buyer_name:
 *                 type: string
 *               buyer_email:
 *                 type: string
 *               buyer_phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: Boleto creado
 *       400:
 *         description: Error en la compra
 */
router.post("/purchase", authenticate, validate(ticketSchemas.purchaseTicket), TicketController.purchaseTicket)

/**
 * @swagger
 * /tickets/my-tickets:
 *   get:
 *     summary: Obtener boletos del usuario
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: upcoming
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Lista de boletos del usuario
 */
router.get("/my-tickets", authenticate, validatePagination, TicketController.getUserTickets)

/**
 * @swagger
 * /tickets/{id}:
 *   get:
 *     summary: Obtener boleto por ID
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Datos del boleto
 *       404:
 *         description: Boleto no encontrado
 */
router.get("/:id", authenticate, TicketController.getTicketById)

/**
 * @swagger
 * /tickets/{id}/qr:
 *   get:
 *     summary: Obtener código QR del boleto
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Código QR generado
 *       400:
 *         description: Boleto no pagado
 */
router.get("/:id/qr", authenticate, TicketController.getTicketQR)

/**
 * @swagger
 * /tickets/validate:
 *   post:
 *     summary: Validar boleto con código QR
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qr_code
 *             properties:
 *               qr_code:
 *                 type: string
 *     responses:
 *       200:
 *         description: Boleto validado
 *       400:
 *         description: Código QR inválido
 */
router.post(
  "/validate",
  authenticate,
  authorize("staff", "club_owner", "admin"),
  validate(ticketSchemas.validateTicket),
  TicketController.validateTicket,
)

/**
 * @swagger
 * /tickets/{id}/cancel:
 *   patch:
 *     summary: Cancelar boleto
 *     tags: [Tickets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Boleto cancelado
 *       400:
 *         description: No se puede cancelar
 */
router.patch("/:id/cancel", authenticate, validate(ticketSchemas.cancelTicket), TicketController.cancelTicket)

module.exports = router
