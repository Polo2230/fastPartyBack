const { Ticket, Event, TicketCategory, Club, User, Payment } = require("../models")
const { generateQRCode, generateTicketNumber } = require("../utils/helpers")
const QRCode = require("qrcode")
const EmailService = require("../services/EmailService")
const logger = require("../utils/logger")
const { Op } = require("sequelize")

class TicketController {
  /**
   * Comprar boleto
   */
  static async purchaseTicket(req, res, next) {
    try {
      const { event_id, category_id, quantity = 1, buyer_name, buyer_email, buyer_phone, buyer_document } = req.body

      // Validar cantidad
      if (quantity < 1 || quantity > 10) {
        return res.status(400).json({
          error: "La cantidad debe estar entre 1 y 10 boletos",
        })
      }

      // Buscar evento y categoría
      const event = await Event.findByPk(event_id, {
        include: [
          {
            model: Club,
            as: "club",
          },
        ],
      })

      if (!event || !event.is_active || !event.is_published) {
        return res.status(404).json({
          error: "Evento no encontrado o no disponible",
        })
      }

      const category = await TicketCategory.findByPk(category_id)
      if (!category || !category.is_active || category.event_id !== event.id) {
        return res.status(404).json({
          error: "Categoría de boleto no encontrada",
        })
      }

      // Verificar disponibilidad
      const availableTickets = category.quantity_available - category.quantity_sold
      if (availableTickets < quantity) {
        return res.status(400).json({
          error: `Solo quedan ${availableTickets} boletos disponibles en esta categoría`,
        })
      }

      // Verificar límite por usuario
      const userTickets = await Ticket.count({
        where: {
          user_id: req.user.id,
          category_id: category.id,
          status: ["paid", "pending"],
        },
      })

      if (userTickets + quantity > category.max_per_user) {
        return res.status(400).json({
          error: `Máximo ${category.max_per_user} boletos por usuario en esta categoría`,
        })
      }

      // Verificar período de venta
      const now = new Date()
      if (category.sale_start && now < category.sale_start) {
        return res.status(400).json({
          error: "La venta para esta categoría aún no ha comenzado",
        })
      }

      if (category.sale_end && now > category.sale_end) {
        return res.status(400).json({
          error: "La venta para esta categoría ha terminado",
        })
      }

      // Crear boletos
      const tickets = []
      const totalAmount = category.price * quantity
      const fees = totalAmount * 0.05 // 5% de comisión
      const totalPaid = totalAmount + fees

      for (let i = 0; i < quantity; i++) {
        const ticket = await Ticket.create({
          user_id: req.user.id,
          event_id: event.id,
          category_id: category.id,
          qr_code: generateQRCode(),
          ticket_number: generateTicketNumber(),
          status: "pending",
          purchase_price: category.price,
          fees: fees / quantity,
          total_paid: totalPaid / quantity,
          buyer_name: buyer_name || `${req.user.first_name} ${req.user.last_name}`,
          buyer_email: buyer_email || req.user.email,
          buyer_phone: buyer_phone || req.user.phone,
          buyer_document,
          purchase_ip: req.ip,
          user_agent: req.get("User-Agent"),
        })

        tickets.push(ticket)
      }

      logger.info(`Boletos creados: ${quantity} para evento ${event.title} por usuario ${req.user.id}`)

      res.status(201).json({
        message: "Boletos creados exitosamente",
        tickets,
        total_amount: totalAmount,
        fees,
        total_paid: totalPaid,
        payment_required: true,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Obtener boletos del usuario
   */
  static async getUserTickets(req, res, next) {
    try {
      const { page, limit, offset } = req.pagination
      const { status, upcoming } = req.query

      const where = {
        user_id: req.user.id,
      }

      // Filtro por estado
      if (status) {
        where.status = status
      }

      // Filtro por eventos próximos
      const include = [
        {
          model: Event,
          as: "event",
          include: [
            {
              model: Club,
              as: "club",
              attributes: ["name", "address", "city"],
            },
          ],
          where:
            upcoming === "true"
              ? {
                  event_date: { [Op.gte]: new Date() },
                }
              : undefined,
        },
        {
          model: TicketCategory,
          as: "category",
          attributes: ["name", "benefits"],
        },
      ]

      const { count, rows: tickets } = await Ticket.findAndCountAll({
        where,
        include,
        limit,
        offset,
        order: [["created_at", "DESC"]],
      })

      res.json({
        data: tickets,
        pagination: {
          page,
          limit,
          total: count,
          totalPages: Math.ceil(count / limit),
        },
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Obtener boleto por ID
   */
  static async getTicketById(req, res, next) {
    try {
      const { id } = req.params

      const ticket = await Ticket.findByPk(id, {
        include: [
          {
            model: Event,
            as: "event",
            include: [
              {
                model: Club,
                as: "club",
              },
            ],
          },
          {
            model: TicketCategory,
            as: "category",
          },
          {
            model: User,
            as: "user",
            attributes: ["first_name", "last_name", "email"],
          },
        ],
      })

      if (!ticket) {
        return res.status(404).json({
          error: "Boleto no encontrado",
        })
      }

      // Verificar permisos
      if (req.user.role !== "admin" && ticket.user_id !== req.user.id && ticket.event.club.owner_id !== req.user.id) {
        return res.status(403).json({
          error: "No tienes permisos para ver este boleto",
        })
      }

      res.json(ticket)
    } catch (error) {
      next(error)
    }
  }

  /**
   * Generar código QR para boleto
   */
  static async getTicketQR(req, res, next) {
    try {
      const { id } = req.params

      const ticket = await Ticket.findByPk(id)
      if (!ticket) {
        return res.status(404).json({
          error: "Boleto no encontrado",
        })
      }

      // Verificar permisos
      if (req.user.role !== "admin" && ticket.user_id !== req.user.id) {
        return res.status(403).json({
          error: "No tienes permisos para ver este boleto",
        })
      }

      // Verificar que el boleto esté pagado
      if (ticket.status !== "paid") {
        return res.status(400).json({
          error: "El boleto debe estar pagado para generar el código QR",
        })
      }

      // Generar QR code
      const qrData = {
        ticket_id: ticket.id,
        qr_code: ticket.qr_code,
        event_id: ticket.event_id,
        timestamp: Date.now(),
      }

      const qrCodeImage = await QRCode.toDataURL(JSON.stringify(qrData), {
        width: 300,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })

      res.json({
        qr_code: qrCodeImage,
        ticket_number: ticket.ticket_number,
        qr_data: qrData,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Validar boleto (para staff del club)
   */
  static async validateTicket(req, res, next) {
    try {
      const { qr_code } = req.body

      // Buscar boleto por código QR
      const ticket = await Ticket.findOne({
        where: { qr_code },
        include: [
          {
            model: Event,
            as: "event",
            include: [
              {
                model: Club,
                as: "club",
              },
            ],
          },
          {
            model: User,
            as: "user",
            attributes: ["first_name", "last_name", "email"],
          },
        ],
      })

      if (!ticket) {
        return res.status(404).json({
          error: "Código QR inválido",
          valid: false,
        })
      }

      // Verificar que el usuario tenga permisos para validar en este club
      // (esto se implementaría con el modelo ClubStaff)

      // Verificar estado del boleto
      if (ticket.status !== "paid") {
        return res.status(400).json({
          error: "Boleto no pagado",
          valid: false,
          ticket: {
            ticket_number: ticket.ticket_number,
            status: ticket.status,
          },
        })
      }

      if (ticket.status === "used") {
        return res.status(400).json({
          error: "Boleto ya utilizado",
          valid: false,
          ticket: {
            ticket_number: ticket.ticket_number,
            used_at: ticket.used_at,
          },
        })
      }

      // Marcar boleto como usado
      await ticket.update({
        status: "used",
        used_at: new Date(),
        validated_by: req.user.id,
        validation_location: "Entrada principal",
      })

      logger.info(`Boleto validado: ${ticket.ticket_number} por usuario ${req.user.id}`)

      res.json({
        message: "Boleto validado exitosamente",
        valid: true,
        ticket: {
          ticket_number: ticket.ticket_number,
          event_title: ticket.event.title,
          buyer_name: ticket.buyer_name,
          category: ticket.category?.name,
          validated_at: ticket.used_at,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Cancelar boleto
   */
  static async cancelTicket(req, res, next) {
    try {
      const { id } = req.params
      const { reason } = req.body

      const ticket = await Ticket.findByPk(id, {
        include: [
          {
            model: Event,
            as: "event",
          },
        ],
      })

      if (!ticket) {
        return res.status(404).json({
          error: "Boleto no encontrado",
        })
      }

      // Verificar permisos
      if (req.user.role !== "admin" && ticket.user_id !== req.user.id) {
        return res.status(403).json({
          error: "No tienes permisos para cancelar este boleto",
        })
      }

      // Verificar que se pueda cancelar
      if (ticket.status === "used") {
        return res.status(400).json({
          error: "No se puede cancelar un boleto ya utilizado",
        })
      }

      if (ticket.status === "cancelled") {
        return res.status(400).json({
          error: "El boleto ya está cancelado",
        })
      }

      // Verificar tiempo límite para cancelación (ej: 24 horas antes del evento)
      const eventDate = new Date(ticket.event.event_date)
      const now = new Date()
      const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60)

      if (hoursUntilEvent < 24) {
        return res.status(400).json({
          error: "No se puede cancelar boletos con menos de 24 horas de anticipación",
        })
      }

      // Cancelar boleto
      await ticket.update({
        status: "cancelled",
      })

      logger.info(`Boleto cancelado: ${ticket.ticket_number} por usuario ${req.user.id}`)

      res.json({
        message: "Boleto cancelado exitosamente",
        refund_eligible: ticket.status === "paid",
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = TicketController
