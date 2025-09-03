const { sequelize } = require("../config/database")
const { DataTypes } = require("sequelize")

// Importar modelos
const User = require("./User")(sequelize, DataTypes)
const Club = require("./Club")(sequelize, DataTypes)
const Event = require("./Event")(sequelize, DataTypes)
const TicketCategory = require("./TicketCategory")(sequelize, DataTypes)
const Ticket = require("./Ticket")(sequelize, DataTypes)
const Payment = require("./Payment")(sequelize, DataTypes)
const ClubStaff = require("./ClubStaff")(sequelize, DataTypes)
const EventAnalytics = require("./EventAnalytics")(sequelize, DataTypes)

// Definir asociaciones
const models = {
  User,
  Club,
  Event,
  TicketCategory,
  Ticket,
  Payment,
  ClubStaff,
  EventAnalytics,
}

// Configurar asociaciones
Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models)
  }
})

module.exports = {
  sequelize,
  ...models,
}
