const { Sequelize } = require("sequelize")
const logger = require("../utils/logger")

// Configuración de la base de datos
const sequelize = new Sequelize({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "fastparty_db",
  username: process.env.DB_USER || "fastparty_user",
  password: process.env.DB_PASSWORD,
  dialect: "postgres",

  // Configuraciones de pool de conexiones
  pool: {
    max: 20,
    min: 0,
    acquire: 60000,
    idle: 10000,
  },

  // Configuraciones de logging
  logging: process.env.NODE_ENV === "development" ? (msg) => logger.debug(msg) : false,

  // Configuraciones adicionales
  define: {
    timestamps: true,
    underscored: false,
    freezeTableName: true,
  },

  // Configuraciones de timezone
  timezone: "-05:00", // Colombia timezone

  // Configuraciones de SSL para producción
  dialectOptions:
    process.env.NODE_ENV === "production"
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
})

// Función para probar la conexión
async function testConnection() {
  try {
    await sequelize.authenticate()
    logger.info("✅ Conexión a PostgreSQL establecida correctamente")
    return true
  } catch (error) {
    logger.error("❌ Error conectando a PostgreSQL:", error)
    return false
  }
}

// Función para sincronizar modelos
async function syncModels(options = {}) {
  try {
    await sequelize.sync(options)
    logger.info("✅ Modelos sincronizados correctamente")
    return true
  } catch (error) {
    logger.error("❌ Error sincronizando modelos:", error)
    return false
  }
}

module.exports = {
  sequelize,
  testConnection,
  syncModels,
}
