module.exports = (sequelize, DataTypes) => {
  const Club = sequelize.define(
    "Club",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          len: [3, 255],
        },
      },
      slug: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          is: /^[a-z0-9-]+$/,
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      city: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      state: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      country: {
        type: DataTypes.STRING(100),
        defaultValue: "Colombia",
      },
      postal_code: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true,
      },
      longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isEmail: true,
        },
      },
      website: {
        type: DataTypes.STRING(500),
        allowNull: true,
        validate: {
          isUrl: true,
        },
      },
      owner_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      logo_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      cover_image_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      capacity: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      min_age: {
        type: DataTypes.INTEGER,
        defaultValue: 18,
        validate: {
          min: 0,
          max: 99,
        },
      },
      dress_code: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      music_genres: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        defaultValue: [],
      },
      amenities: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        defaultValue: [],
      },
      social_media: {
        type: DataTypes.JSONB,
        defaultValue: {},
      },
      business_hours: {
        type: DataTypes.JSONB,
        defaultValue: {},
      },
      is_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "clubs",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        { fields: ["owner_id"] },
        { fields: ["city"] },
        { fields: ["is_active"] },
        { fields: ["is_verified"] },
        { fields: ["slug"] },
      ],
    },
  )

  Club.associate = (models) => {
    // Un club pertenece a un propietario
    Club.belongsTo(models.User, {
      foreignKey: "owner_id",
      as: "owner",
    })

    // Un club puede tener múltiples eventos
    Club.hasMany(models.Event, {
      foreignKey: "club_id",
      as: "events",
    })

    // Un club puede tener múltiples miembros del staff
    Club.belongsToMany(models.User, {
      through: models.ClubStaff,
      foreignKey: "club_id",
      as: "staff",
    })

    // Un club puede tener analytics
    Club.hasMany(models.EventAnalytics, {
      foreignKey: "club_id",
      as: "analytics",
    })
  }

  return Club
}
