const express = require("express")
const { authenticate, authorize } = require("../middleware/auth")
const { validate, validatePagination } = require("../middleware/validation")
const { optionalAuth } = require("../middleware/auth")
const EventController = require("../controllers/EventController")
const { eventSchemas } = require("../validators/eventValidators")

const router = express.Router()

/**
 * @swagger
 * /events:
 *   get:
 *     summary: Listar eventos públicos
 *     tags: [Events]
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
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: club_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *       - in: query
 *         name: featured
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de eventos
 */
router.get("/", optionalAuth, validatePagination, EventController.getEvents)

/**
 * @swagger
 * /events:
 *   post:
 *     summary: Crear nuevo evento
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - club_id
 *               - title
 *               - event_date
 *               - capacity
 *             properties:
 *               club_id:
 *                 type: integer
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               event_date:
 *                 type: string
 *                 format: date-time
 *               capacity:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Evento creado
 *       403:
 *         description: Sin permisos
 */
router.post(
  "/",
  authenticate,
  authorize("club_owner", "admin"),
  validate(eventSchemas.createEvent),
  EventController.createEvent,
)

/**
 * @swagger
 * /events/{id}:
 *   get:
 *     summary: Obtener evento por ID
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Datos del evento
 *       404:
 *         description: Evento no encontrado
 */
router.get("/:id", optionalAuth, EventController.getEventById)

/**
 * @swagger
 * /events/{id}:
 *   put:
 *     summary: Actualizar evento
 *     tags: [Events]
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
 *         description: Evento actualizado
 *       403:
 *         description: Sin permisos
 */
router.put("/:id", authenticate, validate(eventSchemas.updateEvent), EventController.updateEvent)

/**
 * @swagger
 * /events/{id}:
 *   delete:
 *     summary: Eliminar evento
 *     tags: [Events]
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
 *         description: Evento eliminado
 *       403:
 *         description: Sin permisos
 */
router.delete("/:id", authenticate, EventController.deleteEvent)

/**
 * @swagger
 * /events/{id}/publish:
 *   patch:
 *     summary: Publicar/despublicar evento
 *     tags: [Events]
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
 *         description: Estado de publicación cambiado
 *       403:
 *         description: Sin permisos
 */
router.patch("/:id/publish", authenticate, EventController.togglePublish)

module.exports = router
