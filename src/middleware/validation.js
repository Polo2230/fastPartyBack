const Joi = require("joi")
const logger = require("../utils/logger")

/**
 * Middleware para validar datos usando Joi
 */
function validate(schema, property = "body") {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    })

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
        value: detail.context?.value,
      }))

      logger.warn("Error de validación:", { errors, url: req.url })

      return res.status(400).json({
        error: "Datos inválidos",
        details: errors,
      })
    }

    // Reemplazar los datos originales con los validados y limpiados
    req[property] = value
    next()
  }
}

/**
 * Validar parámetros de paginación
 */
function validatePagination(req, res, next) {
  const page = Number.parseInt(req.query.page) || 1
  const limit = Number.parseInt(req.query.limit) || 10

  // Límites de paginación
  const maxLimit = 100
  const minLimit = 1

  if (page < 1) {
    return res.status(400).json({
      error: "El número de página debe ser mayor a 0",
    })
  }

  if (limit < minLimit || limit > maxLimit) {
    return res.status(400).json({
      error: `El límite debe estar entre ${minLimit} y ${maxLimit}`,
    })
  }

  req.pagination = {
    page,
    limit,
    offset: (page - 1) * limit,
  }

  next()
}

module.exports = {
  validate,
  validatePagination,
}
