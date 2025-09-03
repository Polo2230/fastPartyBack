const { verifyAccessToken } = require("../config/jwt")
const { User } = require("../models")
const logger = require("../utils/logger")

/**
 * Middleware para verificar autenticación
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Token de acceso requerido",
      })
    }

    const token = authHeader.substring(7)
    const decoded = verifyAccessToken(token)

    // Buscar usuario en la base de datos
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ["password"] },
    })

    if (!user || !user.is_active) {
      return res.status(401).json({
        error: "Usuario no encontrado o inactivo",
      })
    }

    req.user = user
    next()
  } catch (error) {
    logger.error("Error en autenticación:", error)
    return res.status(401).json({
      error: "Token inválido",
    })
  }
}

/**
 * Middleware para verificar roles específicos
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: "Autenticación requerida",
      })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: "No tienes permisos para realizar esta acción",
      })
    }

    next()
  }
}

/**
 * Middleware para verificar si el usuario es propietario del recurso
 */
function authorizeOwner(resourceField = "user_id") {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: "Autenticación requerida",
      })
    }

    // Admin puede acceder a todo
    if (req.user.role === "admin") {
      return next()
    }

    // Verificar si es el propietario del recurso
    const resourceUserId = req.params.userId || req.body[resourceField] || req.resource?.[resourceField]

    if (req.user.id !== Number.parseInt(resourceUserId)) {
      return res.status(403).json({
        error: "Solo puedes acceder a tus propios recursos",
      })
    }

    next()
  }
}

/**
 * Middleware opcional de autenticación (no falla si no hay token)
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7)
      const decoded = verifyAccessToken(token)

      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ["password"] },
      })

      if (user && user.is_active) {
        req.user = user
      }
    }

    next()
  } catch (error) {
    // Ignorar errores en autenticación opcional
    next()
  }
}

module.exports = {
  authenticate,
  authorize,
  authorizeOwner,
  optionalAuth,
}
