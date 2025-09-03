const Joi = require("joi")

const authSchemas = {
  register: Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Debe ser un email válido",
      "any.required": "El email es requerido",
    }),

    password: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .required()
      .messages({
        "string.min": "La contraseña debe tener al menos 8 caracteres",
        "string.pattern.base":
          "La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial",
        "any.required": "La contraseña es requerida",
      }),

    first_name: Joi.string()
      .min(2)
      .max(100)
      .pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
      .required()
      .messages({
        "string.min": "El nombre debe tener al menos 2 caracteres",
        "string.max": "El nombre no puede exceder 100 caracteres",
        "string.pattern.base": "El nombre solo puede contener letras y espacios",
        "any.required": "El nombre es requerido",
      }),

    last_name: Joi.string()
      .min(2)
      .max(100)
      .pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
      .required()
      .messages({
        "string.min": "El apellido debe tener al menos 2 caracteres",
        "string.max": "El apellido no puede exceder 100 caracteres",
        "string.pattern.base": "El apellido solo puede contener letras y espacios",
        "any.required": "El apellido es requerido",
      }),

    phone: Joi.string()
      .pattern(/^(\+57|57)?[1-9]\d{9}$/)
      .optional()
      .messages({
        "string.pattern.base": "Debe ser un número de teléfono colombiano válido",
      }),

    role: Joi.string().valid("user", "club_owner").default("user").messages({
      "any.only": "El rol debe ser user o club_owner",
    }),
  }),

  login: Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Debe ser un email válido",
      "any.required": "El email es requerido",
    }),

    password: Joi.string().required().messages({
      "any.required": "La contraseña es requerida",
    }),
  }),

  refresh: Joi.object({
    refreshToken: Joi.string().required().messages({
      "any.required": "El refresh token es requerido",
    }),
  }),

  verifyEmail: Joi.object({
    token: Joi.string().required().messages({
      "any.required": "El token de verificación es requerido",
    }),
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Debe ser un email válido",
      "any.required": "El email es requerido",
    }),
  }),

  resetPassword: Joi.object({
    token: Joi.string().required().messages({
      "any.required": "El token es requerido",
    }),

    password: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .required()
      .messages({
        "string.min": "La contraseña debe tener al menos 8 caracteres",
        "string.pattern.base":
          "La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial",
        "any.required": "La contraseña es requerida",
      }),
  }),
}

module.exports = {
  authSchemas,
}
