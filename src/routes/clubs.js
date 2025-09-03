const express = require("express")
const { authenticate, authorize } = require("../middleware/auth")
const { validate, validatePagination } = require("../middleware/validation")
const { optionalAuth } = require("../middleware/auth")
const ClubController = require("../controllers/ClubController")
const { clubSchemas } = require("../validators/clubValidators")

const router = express.Router()

/**
 * @swagger
 * /clubs:
 *   get:
 *     summary: Listar clubes públicos
 *     tags: [Clubs]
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
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de clubes
 */
router.get("/", optionalAuth, validatePagination, ClubController.getClubs)

/**
 * @swagger
 * /clubs:
 *   post:
 *     summary: Crear nuevo club
 *     tags: [Clubs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Club creado
 */
router.post(
  "/",
  authenticate,
  authorize("club_owner", "admin"),
  validate(clubSchemas.createClub),
  ClubController.createClub,
)

/**
 * @swagger
 * /clubs/{id}:
 *   get:
 *     summary: Obtener club por ID
 *     tags: [Clubs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Datos del club
 */
router.get("/:id", optionalAuth, ClubController.getClubById)

/**
 * @swagger
 * /clubs/{id}:
 *   put:
 *     summary: Actualizar club
 *     tags: [Clubs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Club actualizado
 */
router.put("/:id", authenticate, validate(clubSchemas.updateClub), ClubController.updateClub)

/**
 * @swagger
 * /clubs/{id}/events:
 *   get:
 *     summary: Obtener eventos del club
 *     tags: [Clubs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de eventos del club
 */
router.get("/:id/events", optionalAuth, validatePagination, ClubController.getClubEvents)

module.exports = router
