-- Migración 002: Crear tabla de clubes/discotecas
-- Fecha: 2024-01-01
-- Descripción: Tabla para gestión de clubes y discotecas

CREATE TABLE IF NOT EXISTS clubs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Colombia',
    postal_code VARCHAR(20),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    phone VARCHAR(20),
    email VARCHAR(255),
    website VARCHAR(500),
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    logo_url VARCHAR(500),
    cover_image_url VARCHAR(500),
    capacity INTEGER DEFAULT 0 CHECK (capacity >= 0),
    min_age INTEGER DEFAULT 18 CHECK (min_age >= 0),
    dress_code TEXT,
    music_genres TEXT[], -- Array de géneros musicales
    amenities TEXT[], -- Array de amenidades (bar, vip, parking, etc.)
    social_media JSONB, -- Links a redes sociales
    business_hours JSONB, -- Horarios de operación por día
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_clubs_owner_id ON clubs(owner_id);
CREATE INDEX IF NOT EXISTS idx_clubs_city ON clubs(city);
CREATE INDEX IF NOT EXISTS idx_clubs_active ON clubs(is_active);
CREATE INDEX IF NOT EXISTS idx_clubs_verified ON clubs(is_verified);
CREATE INDEX IF NOT EXISTS idx_clubs_slug ON clubs(slug);

-- Índice geoespacial para búsquedas por ubicación
CREATE INDEX IF NOT EXISTS idx_clubs_location ON clubs USING GIST (
    ll_to_earth(latitude, longitude)
) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Comentarios
COMMENT ON TABLE clubs IS 'Tabla de clubes y discotecas registradas en la plataforma';
COMMENT ON COLUMN clubs.slug IS 'URL amigable única para el club';
COMMENT ON COLUMN clubs.music_genres IS 'Array de géneros musicales que maneja el club';
COMMENT ON COLUMN clubs.amenities IS 'Servicios disponibles: bar, vip, parking, etc.';
COMMENT ON COLUMN clubs.social_media IS 'JSON con links a redes sociales';
COMMENT ON COLUMN clubs.business_hours IS 'JSON con horarios de operación';
