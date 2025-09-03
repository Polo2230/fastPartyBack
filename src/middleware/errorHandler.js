const logger = require("../utils/logger")

/**
 * Middleware global de manejo de errores
 */
function errorHandler(err, req, res, next) {
  logger.error("Error capturado:", {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
  })

  // Error de validación de Sequelize
  if (err.name === "SequelizeValidationError") {
    const errors = err.errors.map((error) => ({
      field: error.path,
      message: error.message,
    }))

    return res.status(400).json({
      error: "Error de validación",
      details: errors,
    })
  }

  // Error de constraint único de Sequelize
  if (err.name === "SequelizeUniqueConstraintError") {
    const field = err.errors[0]?.path || "campo"
    return res.status(409).json({
      error: `El ${field} ya está en uso`,
    })
  }

  // Error de clave foránea de Sequelize
  if (err.name === "SequelizeForeignKeyConstraintError") {
    return res.status(400).json({
      error: "Referencia inválida a recurso relacionado",
    })
  }

  // Error de JWT
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      error: "Token inválido",
    })
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      error: "Token expirado",
    })
  }

  // Error de sintaxis JSON
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "JSON inválido en el cuerpo de la solicitud",
    })
  }

  // Error personalizado con status
  if (err.status || err.statusCode) {
    return res.status(err.status || err.statusCode).json({
      error: err.message || "Error del servidor",
    })
  }

  // Error interno del servidor
  res.status(500).json({
    error: process.env.NODE_ENV === "production" ? "Error interno del servidor" : err.message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  })
}

module.exports = errorHandler
