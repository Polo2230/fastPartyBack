const jwt = require("jsonwebtoken")
const logger = require("../utils/logger")

const JWT_SECRET = process.env.JWT_SECRET
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET
const JWT_EXPIRE = process.env.JWT_EXPIRE || "15m"
const JWT_REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRE || "7d"

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  logger.error("❌ JWT_SECRET y JWT_REFRESH_SECRET son requeridos")
  process.exit(1)
}

/**
 * Generar token de acceso
 */
function generateAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRE,
    issuer: "fastparty-api",
    audience: "fastparty-app",
  })
}

/**
 * Generar token de refresh
 */
function generateRefreshToken(payload) {
  return jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRE,
    issuer: "fastparty-api",
    audience: "fastparty-app",
  })
}

/**
 * Verificar token de acceso
 */
function verifyAccessToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET, {
      issuer: "fastparty-api",
      audience: "fastparty-app",
    })
  } catch (error) {
    throw new Error("Token inválido")
  }
}

/**
 * Verificar token de refresh
 */
function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET, {
      issuer: "fastparty-api",
      audience: "fastparty-app",
    })
  } catch (error) {
    throw new Error("Refresh token inválido")
  }
}

/**
 * Generar par de tokens
 */
function generateTokenPair(user) {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  }

  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken({ id: user.id }),
    expiresIn: JWT_EXPIRE,
  }
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateTokenPair,
}
