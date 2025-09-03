const app = require("./src/app")
const { sequelize } = require("./src/config/database")
const logger = require("./src/utils/logger")

const PORT = process.env.PORT || 3000

// Función para iniciar el servidor
async function startServer() {
  try {
    // Verificar conexión a la base de datos
    await sequelize.authenticate()
    logger.info("✅ Conexión a PostgreSQL establecida correctamente")

    // Sincronizar modelos (solo en desarrollo)
    if (process.env.NODE_ENV === "development") {
      await sequelize.sync({ alter: true })
      logger.info("✅ Modelos sincronizados con la base de datos")
    }

    // Iniciar servidor
    const server = app.listen(PORT, () => {
      logger.info(`🚀 Servidor FastParty ejecutándose en puerto ${PORT}`)
      logger.info(`📚 Documentación API: http://localhost:${PORT}/api-docs`)
      logger.info(`🌍 Entorno: ${process.env.NODE_ENV || "development"}`)
    })

    // Manejo graceful de cierre del servidor
    process.on("SIGTERM", () => {
      logger.info("🛑 Recibida señal SIGTERM, cerrando servidor...")
      server.close(() => {
        logger.info("✅ Servidor cerrado correctamente")
        sequelize.close()
        process.exit(0)
      })
    })

    process.on("SIGINT", () => {
      logger.info("🛑 Recibida señal SIGINT, cerrando servidor...")
      server.close(() => {
        logger.info("✅ Servidor cerrado correctamente")
        sequelize.close()
        process.exit(0)
      })
    })
  } catch (error) {
    logger.error("❌ Error al iniciar el servidor:", error)
    process.exit(1)
  }
}

// Manejo de errores no capturados
process.on("unhandledRejection", (reason, promise) => {
  logger.error("❌ Unhandled Rejection at:", promise, "reason:", reason)
  process.exit(1)
})

process.on("uncaughtException", (error) => {
  logger.error("❌ Uncaught Exception:", error)
  process.exit(1)
})

// Iniciar servidor
startServer()
