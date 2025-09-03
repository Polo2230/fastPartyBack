const nodemailer = require("nodemailer")
const logger = require("../utils/logger")

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_PORT == 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }

  /**
   * Enviar email de verificación
   */
  async sendVerificationEmail(user, token) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`

    const mailOptions = {
      from: `"FastParty" <${process.env.SMTP_USER}>`,
      to: user.email,
      subject: "Verifica tu cuenta en FastParty",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>¡Bienvenido a FastParty, ${user.first_name}!</h2>
          <p>Para completar tu registro, por favor verifica tu dirección de email haciendo clic en el siguiente enlace:</p>
          <a href="${verificationUrl}" style="background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Verificar Email
          </a>
          <p>Si no puedes hacer clic en el botón, copia y pega este enlace en tu navegador:</p>
          <p>${verificationUrl}</p>
          <p>Este enlace expirará en 24 horas.</p>
          <hr>
          <p><small>Si no creaste una cuenta en FastParty, puedes ignorar este email.</small></p>
        </div>
      `,
    }

    try {
      await this.transporter.sendMail(mailOptions)
      logger.info(`Email de verificación enviado a ${user.email}`)
    } catch (error) {
      logger.error("Error enviando email de verificación:", error)
      throw error
    }
  }

  /**
   * Enviar email de recuperación de contraseña
   */
  async sendPasswordResetEmail(user, token) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`

    const mailOptions = {
      from: `"FastParty" <${process.env.SMTP_USER}>`,
      to: user.email,
      subject: "Recuperar contraseña - FastParty",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Recuperar contraseña</h2>
          <p>Hola ${user.first_name},</p>
          <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en FastParty.</p>
          <a href="${resetUrl}" style="background-color: #EF4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Restablecer Contraseña
          </a>
          <p>Si no puedes hacer clic en el botón, copia y pega este enlace en tu navegador:</p>
          <p>${resetUrl}</p>
          <p>Este enlace expirará en 1 hora.</p>
          <hr>
          <p><small>Si no solicitaste este cambio, puedes ignorar este email. Tu contraseña no será modificada.</small></p>
        </div>
      `,
    }

    try {
      await this.transporter.sendMail(mailOptions)
      logger.info(`Email de recuperación enviado a ${user.email}`)
    } catch (error) {
      logger.error("Error enviando email de recuperación:", error)
      throw error
    }
  }

  /**
   * Enviar confirmación de compra de boleto
   */
  async sendTicketConfirmation(user, ticket, event) {
    const mailOptions = {
      from: `"FastParty" <${process.env.SMTP_USER}>`,
      to: user.email,
      subject: `Confirmación de boleto - ${event.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>¡Tu boleto está listo! 🎉</h2>
          <p>Hola ${user.first_name},</p>
          <p>Tu compra ha sido confirmada. Aquí están los detalles de tu boleto:</p>
          
          <div style="background-color: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>${event.title}</h3>
            <p><strong>Fecha:</strong> ${new Date(event.event_date).toLocaleDateString("es-CO")}</p>
            <p><strong>Hora:</strong> ${event.doors_open}</p>
            <p><strong>Lugar:</strong> ${event.Club?.name}</p>
            <p><strong>Número de boleto:</strong> ${ticket.ticket_number}</p>
            <p><strong>Categoría:</strong> ${ticket.TicketCategory?.name}</p>
            <p><strong>Precio:</strong> $${ticket.purchase_price.toLocaleString("es-CO")}</p>
          </div>
          
          <p>Presenta este email y tu documento de identidad en la entrada del evento.</p>
          <p>¡Nos vemos en la fiesta!</p>
          
          <hr>
          <p><small>FastParty - La mejor forma de vivir la noche</small></p>
        </div>
      `,
    }

    try {
      await this.transporter.sendMail(mailOptions)
      logger.info(`Confirmación de boleto enviada a ${user.email}`)
    } catch (error) {
      logger.error("Error enviando confirmación de boleto:", error)
      throw error
    }
  }
}

module.exports = new EmailService()
