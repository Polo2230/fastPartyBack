const crypto = require("crypto")
const bcrypt = require("bcryptjs")

/**
 * Generar hash de contraseña
 */
async function hashPassword(password) {
  const saltRounds = 12
  return await bcrypt.hash(password, saltRounds)
}

/**
 * Verificar contraseña
 */
async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash)
}

/**
 * Generar token aleatorio
 */
function generateRandomToken(length = 32) {
  return crypto.randomBytes(length).toString("hex")
}

/**
 * Generar código QR único
 */
function generateQRCode() {
  const timestamp = Date.now()
  const random = Math.floor(Math.random() * 10000)
  return `FP${timestamp}${random}`
}

/**
 * Generar número de boleto legible
 */
function generateTicketNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "")
  const random = Math.floor(Math.random() * 999999)
    .toString()
    .padStart(6, "0")
  return `FP-${date}-${random}`
}

/**
 * Crear slug desde texto
 */
function createSlug(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remover acentos
    .replace(/[^a-z0-9\s-]/g, "") // Solo letras, números, espacios y guiones
    .trim()
    .replace(/\s+/g, "-") // Reemplazar espacios con guiones
    .replace(/-+/g, "-") // Remover guiones múltiples
}

/**
 * Formatear respuesta de paginación
 */
function formatPaginationResponse(data, page, limit, total) {
  const totalPages = Math.ceil(total / limit)

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  }
}

/**
 * Validar formato de email
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validar formato de teléfono colombiano
 */
function isValidColombianPhone(phone) {
  const phoneRegex = /^(\+57|57)?[1-9]\d{9}$/
  return phoneRegex.test(phone.replace(/\s/g, ""))
}

/**
 * Formatear precio en pesos colombianos
 */
function formatCurrency(amount, currency = "COP") {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: currency,
  }).format(amount)
}

/**
 * Calcular distancia entre dos puntos geográficos
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371 // Radio de la Tierra en km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c // Distancia en km
}

/**
 * Sanitizar datos de entrada
 */
function sanitizeInput(input) {
  if (typeof input !== "string") return input

  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "")
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateRandomToken,
  generateQRCode,
  generateTicketNumber,
  createSlug,
  formatPaginationResponse,
  isValidEmail,
  isValidColombianPhone,
  formatCurrency,
  calculateDistance,
  sanitizeInput,
}
