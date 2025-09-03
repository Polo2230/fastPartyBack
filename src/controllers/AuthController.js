const { User } = require("../models")
const { generateTokenPair, verifyRefreshToken } = require("../config/jwt")
const { hashPassword, verifyPassword, generateRandomToken } = require("../utils/helpers")
const EmailService = require("../services/EmailService")
const logger = require("../utils/logger")

class AuthController {
  /**
   * Registrar nuevo usuario
   */
  static async register(req, res, next) {
    try {
      const { email, password, first_name, last_name, phone, role } = req.body

      // Verificar si el usuario ya existe
      const existingUser = await User.findOne({ where: { email } })
      if (existingUser) {
        return res.status(409).json({
          error: "El email ya está registrado",
        })
      }

      // Hash de la contraseña
      const hashedPassword = await hashPassword(password)

      // Generar token de verificación
      const verificationToken = generateRandomToken()

      // Crear usuario
      const user = await User.create({
        email,
        password: hashedPassword,
        first_name,
        last_name,
        phone,
        role: role || "user",
        email_verification_token: verificationToken,
      })

      // Enviar email de verificación
      try {
        await EmailService.sendVerificationEmail(user, verificationToken)
      } catch (emailError) {
        logger.error("Error enviando email de verificación:", emailError)
        // No fallar el registro por error de email
      }

      // Generar tokens
      const tokens = generateTokenPair(user)

      // Actualizar último login
      await user.update({ last_login: new Date() })

      logger.info(`Usuario registrado: ${email}`)

      res.status(201).json({
        message: "Usuario registrado exitosamente",
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          email_verified: user.email_verified,
        },
        ...tokens,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Iniciar sesión
   */
  static async login(req, res, next) {
    try {
      const { email, password } = req.body

      // Buscar usuario
      const user = await User.findOne({ where: { email } })
      if (!user) {
        return res.status(401).json({
          error: "Credenciales inválidas",
        })
      }

      // Verificar si la cuenta está activa
      if (!user.is_active) {
        return res.status(401).json({
          error: "Cuenta desactivada. Contacta al soporte.",
        })
      }

      // Verificar contraseña
      const isValidPassword = await verifyPassword(password, user.password)
      if (!isValidPassword) {
        return res.status(401).json({
          error: "Credenciales inválidas",
        })
      }

      // Generar tokens
      const tokens = generateTokenPair(user)

      // Actualizar último login
      await user.update({ last_login: new Date() })

      logger.info(`Usuario logueado: ${email}`)

      res.json({
        message: "Login exitoso",
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          email_verified: user.email_verified,
        },
        ...tokens,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Renovar token de acceso
   */
  static async refresh(req, res, next) {
    try {
      const { refreshToken } = req.body

      // Verificar refresh token
      const decoded = verifyRefreshToken(refreshToken)

      // Buscar usuario
      const user = await User.findByPk(decoded.id)
      if (!user || !user.is_active) {
        return res.status(401).json({
          error: "Usuario no encontrado o inactivo",
        })
      }

      // Generar nuevos tokens
      const tokens = generateTokenPair(user)

      res.json({
        message: "Token renovado exitosamente",
        ...tokens,
      })
    } catch (error) {
      return res.status(401).json({
        error: "Refresh token inválido",
      })
    }
  }

  /**
   * Cerrar sesión
   */
  static async logout(req, res, next) {
    try {
      // En una implementación completa, aquí se invalidaría el token
      // Por ahora solo enviamos respuesta exitosa
      logger.info(`Usuario cerró sesión: ${req.user.email}`)

      res.json({
        message: "Sesión cerrada exitosamente",
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Verificar email
   */
  static async verifyEmail(req, res, next) {
    try {
      const { token } = req.body

      // Buscar usuario con el token
      const user = await User.findOne({
        where: { email_verification_token: token },
      })

      if (!user) {
        return res.status(400).json({
          error: "Token de verificación inválido",
        })
      }

      // Marcar email como verificado
      await user.update({
        email_verified: true,
        email_verification_token: null,
      })

      logger.info(`Email verificado: ${user.email}`)

      res.json({
        message: "Email verificado exitosamente",
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Solicitar recuperación de contraseña
   */
  static async forgotPassword(req, res, next) {
    try {
      const { email } = req.body

      // Buscar usuario
      const user = await User.findOne({ where: { email } })
      if (!user) {
        // Por seguridad, no revelar si el email existe
        return res.json({
          message: "Si el email existe, recibirás un enlace de recuperación",
        })
      }

      // Generar token de recuperación
      const resetToken = generateRandomToken()
      const resetExpires = new Date(Date.now() + 60 * 60 * 1000) // 1 hora

      // Guardar token
      await user.update({
        password_reset_token: resetToken,
        password_reset_expires: resetExpires,
      })

      // Enviar email
      try {
        await EmailService.sendPasswordResetEmail(user, resetToken)
      } catch (emailError) {
        logger.error("Error enviando email de recuperación:", emailError)
        return res.status(500).json({
          error: "Error enviando email de recuperación",
        })
      }

      logger.info(`Solicitud de recuperación de contraseña: ${email}`)

      res.json({
        message: "Si el email existe, recibirás un enlace de recuperación",
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * Restablecer contraseña
   */
  static async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body

      // Buscar usuario con token válido
      const user = await User.findOne({
        where: {
          password_reset_token: token,
          password_reset_expires: {
            [require("sequelize").Op.gt]: new Date(),
          },
        },
      })

      if (!user) {
        return res.status(400).json({
          error: "Token inválido o expirado",
        })
      }

      // Hash de la nueva contraseña
      const hashedPassword = await hashPassword(password)

      // Actualizar contraseña y limpiar tokens
      await user.update({
        password: hashedPassword,
        password_reset_token: null,
        password_reset_expires: null,
      })

      logger.info(`Contraseña restablecida: ${user.email}`)

      res.json({
        message: "Contraseña restablecida exitosamente",
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = AuthController
