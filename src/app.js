const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const morgan = require("morgan")
const compression = require("compression")
const rateLimit = require("express-rate-limit")
require("dotenv").config()

const logger = require("./utils/logger")
const errorHandler = require("./middleware/errorHandler")
const notFound = require("./middleware/notFound")

// Importar rutas
const authRoutes = require("./routes/auth")
const userRoutes = require("./routes/users")
const clubRoutes = require("./routes/clubs")
const eventRoutes = require("./routes/events")
const ticketRoutes = require("./routes/tickets")
const paymentRoutes = require("./routes/payments")
const analyticsRoutes = require("./routes/analytics")

const app = express()

// Configuración de seguridad
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
)

// Configuración de CORS
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = process.env.CORS_ORIGIN?.split(",") || ["http://localhost:3001"]
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error("No permitido por CORS"))
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
}

app.use(cors(corsOptions))

// Rate limiting
const limiter = rateLimit({
  windowMs: Number.parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos
  max: Number.parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    error: "Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.",
  },
  standardHeaders: true,
  legacyHeaders: false,
})

app.use("/api/", limiter)

// Middlewares generales
app.use(compression())
app.use(morgan("combined", { stream: { write: (message) => logger.info(message.trim()) } }))
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    version: process.env.npm_package_version || "1.0.0",
  })
})

// API Routes
const API_VERSION = process.env.API_VERSION || "v1"

app.use(`/api/${API_VERSION}/auth`, authRoutes)
app.use(`/api/${API_VERSION}/users`, userRoutes)
app.use(`/api/${API_VERSION}/clubs`, clubRoutes)
app.use(`/api/${API_VERSION}/events`, eventRoutes)
app.use(`/api/${API_VERSION}/tickets`, ticketRoutes)
app.use(`/api/${API_VERSION}/payments`, paymentRoutes)
app.use(`/api/${API_VERSION}/analytics`, analyticsRoutes)

// Documentación API con Swagger
if (process.env.NODE_ENV !== "production") {
  const swaggerJsdoc = require("swagger-jsdoc")
  const swaggerUi = require("swagger-ui-express")

  const swaggerOptions = {
    definition: {
      openapi: "3.0.0",
      info: {
        title: "FastParty API",
        version: "1.0.0",
        description: "API para la plataforma de boletería digital FastParty",
        contact: {
          name: "FastParty Team",
          email: "dev@fastparty.com",
        },
      },
      servers: [
        {
          url: `http://localhost:${process.env.PORT || 3000}/api/${API_VERSION}`,
          description: "Servidor de desarrollo",
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
    apis: ["./src/routes/*.js", "./src/models/*.js"],
  }

  const specs = swaggerJsdoc(swaggerOptions)
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs))
}

// Middleware de manejo de errores
app.use(notFound)
app.use(errorHandler)

module.exports = app
