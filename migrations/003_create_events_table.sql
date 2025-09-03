-- Migración 003: Crear tabla de eventos
-- Fecha: 2024-01-01
-- Descripción: Tabla para gestión de eventos y fiestas

CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    club_id INTEGER NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,
    event_date TIMESTAMP NOT NULL,
    doors_open TIME,
    doors_close TIME,
    end_date TIMESTAMP,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    min_age INTEGER DEFAULT 18 CHECK (min_age >= 0),
    dress_code VARCHAR(255),
    music_genre VARCHAR(100),
    featured_artists TEXT[], -- Array de artistas principales
    image_url VARCHAR(500),
    gallery_urls TEXT[], -- Array de URLs de imágenes adicionales
    terms_and_conditions TEXT,
    cancellation_policy TEXT,
    special_instructions TEXT,
    tags TEXT[], -- Tags para categorización y búsqueda
    is_featured BOOLEAN DEFAULT FALSE,
    is_sold_out BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint para asegurar que el slug sea único por club
    UNIQUE(club_id, slug)
);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_events_club_id ON events(club_id);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_active ON events(is_active);
CREATE INDEX IF NOT EXISTS idx_events_published ON events(is_published);
CREATE INDEX IF NOT EXISTS idx_events_featured ON events(is_featured);
CREATE INDEX IF NOT EXISTS idx_events_sold_out ON events(is_sold_out);
CREATE INDEX IF NOT EXISTS idx_events_slug ON events(club_id, slug);

-- Índice para búsquedas por fecha y estado
CREATE INDEX IF NOT EXISTS idx_events_date_active ON events(event_date, is_active, is_published);

-- Comentarios
COMMENT ON TABLE events IS 'Tabla de eventos organizados por los clubes';
COMMENT ON COLUMN events.slug IS 'URL amigable única por club';
COMMENT ON COLUMN events.featured_artists IS 'Array de artistas principales del evento';
COMMENT ON COLUMN events.tags IS 'Tags para categorización: reggaeton, electronica, etc.';
COMMENT ON COLUMN events.is_featured IS 'Evento destacado en la plataforma';
