module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      first_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          len: [2, 100],
        },
      },
      last_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          len: [2, 100],
        },
      },
      phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
        validate: {
          is: /^[+]?[1-9][\d]{0,15}$/,
        },
      },
      role: {
        type: DataTypes.ENUM("admin", "club_owner", "user", "staff"),
        defaultValue: "user",
      },
      email_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      email_verification_token: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      password_reset_token: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      password_reset_expires: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      last_login: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "users",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [{ fields: ["email"] }, { fields: ["role"] }, { fields: ["is_active"] }, { fields: ["email_verified"] }],
    },
  )

  User.associate = (models) => {
    // Un usuario puede ser propietario de múltiples clubes
    User.hasMany(models.Club, {
      foreignKey: "owner_id",
      as: "ownedClubs",
    })

    // Un usuario puede comprar múltiples boletos
    User.hasMany(models.Ticket, {
      foreignKey: "user_id",
      as: "tickets",
    })

    // Un usuario puede validar múltiples boletos (staff)
    User.hasMany(models.Ticket, {
      foreignKey: "validated_by",
      as: "validatedTickets",
    })

    // Un usuario puede ser staff de múltiples clubes
    User.belongsToMany(models.Club, {
      through: models.ClubStaff,
      foreignKey: "user_id",
      as: "staffClubs",
    })

    // Un usuario puede procesar reembolsos
    User.hasMany(models.Payment, {
      foreignKey: "refunded_by",
      as: "processedRefunds",
    })
  }

  // Método para obtener nombre completo
  User.prototype.getFullName = function () {
    return `${this.first_name} ${this.last_name}`
  }

  // Método para verificar si es admin
  User.prototype.isAdmin = function () {
    return this.role === "admin"
  }

  // Método para verificar si es propietario de club
  User.prototype.isClubOwner = function () {
    return this.role === "club_owner"
  }

  return User
}
