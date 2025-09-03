const { Event, Club, TicketCategory, Ticket, User } = require("../models")
const { validatePagination } = require("../middleware/validation")
const { formatPaginationResponse, createSlug } = require("../utils/helpers")
const { Op } = require("sequelize")
const logger = require("../utils/logger")

class EventController {
  /**
   * Listar eventos con filtros y paginación
   */
  static async getEvents(req, res, next) {
    try {
      const { page, limit, offset } = req.pagination
      const { city, club_id, date_from, date_to, genre, featured, search, min_price, max_price } = req.query

      // Construir filtros
      const where = {
        is_active: true,
        is_published: true,
        event_date: {
          [Op.gte]: new Date(), // Solo eventos futuros
        },
      }

      // Filtro por club
      if (club_id) {
        where.club_id = club_id
      }

      // Filtro por fechas
      if (date_from) {
        where.event_date[Op.gte] = new Date(date_from)
      }
      if (date_to) {
        where.event_date[Op.lte] = new Date(date_to)
      }

      // Filtro por género musical
      if (genre) {
        where.music_genre = {
          [Op.iLike]: `%${genre}%`,
        }
      }

      // Filtro por eventos destacados
      if (featured === "true") {
        where.is_featured = true
      }

      // Búsqueda por texto
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { "$Club.name$": { [Op.iLike]: `%${search}%` } },
        ]
      }

      // Incluir relaciones
      const include = [
        {
          model: Club,
          as: "club",
          attributes: ["id", "name", "city", "address"],
          where: city ? { city: { [Op.iLike]: `%${city}%` } } : undefined,
        },
        {
          model: TicketCategory,
          as: "ticketCategories",
          attributes: ["id", "name", "price", "quantity_available", "quantity_sold"],
          where: {
            is_active: true,
            ...(min_price && { price: { [Op.gte]: Number.parseFloat(min_price) } }),
            ...(max_price && { price: { [Op.lte]: Number.parseFloat(max_price) } }),
          },
          required: false,
        },
      ]

      // Ejecutar consulta
      const { count, rows: events } = await Event.findAndCountAll({
        where,
        include,
        limit,
        offset,
        order: [
          ["is_featured", "DESC"],
          ["event_date", "ASC"],
        ],
        distinct: true,
      })

      // Formatear respuesta
      const formattedEvents = events.map((event) => ({
        ...event.toJSON(),
        min_price:
          event.ticketCategories?.length > 0 ? Math.min(...event.ticketCategories.map((cat) => cat.price)) : null,
        max_price:
          event.ticketCategories?.length > 0 ? Math.max(...event.ticketCategories.map((cat) => cat.price)) : null,
        available_tickets:
          event.ticketCategories?.reduce((sum, cat) => sum + (cat.quantity_available - cat.quantity_sold), 0) || 0,
      }))

      const response = formatPaginationResponse(formattedEvents, page, limit, count)

      res.json(response)
    } catch (error) {
      next(error)
    }
  }

  /**
   * Obtener evento por ID
   */
  static async getEventById(req, res, next) {
    try {
      const { id } = req.params

      const event = await Event.findByPk(id, {
        include: [
          {
            model: Club,
            as: "club",
            attributes: ["id", "name", "address", "city", "phone", "capacity"],
          },
          {
            model: TicketCategory,
            as: "ticketCategories",
            where: { is_active: true },
            required: false,
            order: [["sort_order", "ASC"]],
          },
        ],
      })

      if (!event || !event.is_active || !event.is_published) {
        return res.status(404).json({
          error: "Evento no encontrado",
        })
      }

      // Calcular estadísticas
      const totalTicketsSold = event.ticketCategories?.reduce((sum, cat) => sum + cat.quantity_sold, 0) || 0

      const availableTickets =
        event.ticketCategories?.reduce((sum, cat) => sum + (cat.quantity_available - cat.quantity_sold), 0) || 0

      const response = {
        ...event.toJSON(),
        stats: {
          total_sold: totalTicketsSold,
          available: availableTickets,
          capacity: event.capacity,
          sold_percentage: event.capacity > 0 ? ((totalTicketsSold / event.capacity) * 100).toFixed(1) : 0,
        },
      }

      res.json(response)
    } catch (error) {
      next(error)
    }
  }

  /**
   * Crear nuevo evento (solo club owners)
   */
  static async createEvent(req, res, next) {
    try {
      const {
        title,
        description,
        event_date,
        doors_open,
        doors_close,
        capacity,
        min_age,
        music_genre,
        featured_artists,
        image_url,
        dress_code,
        tags,
      } = req.body

      // Verificar que el usuario sea propietario del club
      const club = await Club.findOne({
        where: {
          id: req.body.club_id,
          owner_id: req.user.id,
        },
      })

      if (!club) {
        return res.status(403).json({
          error: "No tienes permisos para crear eventos en este club",
        })
      }

      // Generar slug único
      const baseSlug = createSlug(title)
      let slug = baseSlug
      let counter = 1

      while (await Event.findOne({ where: { club_id: club.id, slug } })) {
        slug = `${baseSlug}-${counter}`
        counter++
      }

      // Crear evento
      const event = await Event.create({
        club_id: club.id,
        title,
        slug,
        description,
        event_date,
        doors_open,
        doors_close,
        capacity,
        min_age,
        music_genre,
        featured_artists,
        image_url,
        dress_code,
        tags,
        is_published: false, // Por defecto no publicado
      })

      logger.info(`Evento creado: ${title} por usuario ${req.user.id}`)

      res.status(201).json({
        message: "Evento creado exitosamente",
        event,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Actualizar evento
   */
  static async updateEvent(req, res, next) {
    try {
      const { id } = req.params
      const updateData = req.body

      // Buscar evento
      const event = await Event.findByPk(id, {
        include: [
          {
            model: Club,
            as: "club",
          },
        ],
      })

      if (!event) {
        return res.status(404).json({
          error: "Evento no encontrado",
        })
      }

      // Verificar permisos
      if (req.user.role !== "admin" && event.club.owner_id !== req.user.id) {
        return res.status(403).json({
          error: "No tienes permisos para editar este evento",
        })
      }

      // Actualizar slug si cambió el título
      if (updateData.title && updateData.title !== event.title) {
        const baseSlug = createSlug(updateData.title)
        let slug = baseSlug
        let counter = 1

        while (
          await Event.findOne({
            where: {
              club_id: event.club_id,
              slug,
              id: { [Op.ne]: event.id },
            },
          })
        ) {
          slug = `${baseSlug}-${counter}`
          counter++
        }

        updateData.slug = slug
      }

      // Actualizar evento
      await event.update(updateData)

      logger.info(`Evento actualizado: ${event.title} por usuario ${req.user.id}`)

      res.json({
        message: "Evento actualizado exitosamente",
        event,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Eliminar evento
   */
  static async deleteEvent(req, res, next) {
    try {
      const { id } = req.params

      // Buscar evento
      const event = await Event.findByPk(id, {
        include: [
          {
            model: Club,
            as: "club",
          },
        ],
      })

      if (!event) {
        return res.status(404).json({
          error: "Evento no encontrado",
        })
      }

      // Verificar permisos
      if (req.user.role !== "admin" && event.club.owner_id !== req.user.id) {
        return res.status(403).json({
          error: "No tienes permisos para eliminar este evento",
        })
      }

      // Verificar si hay boletos vendidos
      const ticketsSold = await Ticket.count({
        where: {
          event_id: event.id,
          status: "paid",
        },
      })

      if (ticketsSold > 0) {
        return res.status(400).json({
          error: "No se puede eliminar un evento con boletos vendidos",
        })
      }

      // Marcar como inactivo en lugar de eliminar
      await event.update({ is_active: false })

      logger.info(`Evento eliminado: ${event.title} por usuario ${req.user.id}`)

      res.json({
        message: "Evento eliminado exitosamente",
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Publicar/despublicar evento
   */
  static async togglePublish(req, res, next) {
    try {
      const { id } = req.params

      // Buscar evento
      const event = await Event.findByPk(id, {
        include: [
          {
            model: Club,
            as: "club",
          },
        ],
      })

      if (!event) {
        return res.status(404).json({
          error: "Evento no encontrado",
        })
      }

      // Verificar permisos
      if (req.user.role !== "admin" && event.club.owner_id !== req.user.id) {
        return res.status(403).json({
          error: "No tienes permisos para publicar este evento",
        })
      }

      // Cambiar estado de publicación
      const newPublishState = !event.is_published
      await event.update({
        is_published: newPublishState,
        published_at: newPublishState ? new Date() : null,
      })

      logger.info(`Evento ${newPublishState ? "publicado" : "despublicado"}: ${event.title}`)

      res.json({
        message: `Evento ${newPublishState ? "publicado" : "despublicado"} exitosamente`,
        is_published: newPublishState,
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = EventController
