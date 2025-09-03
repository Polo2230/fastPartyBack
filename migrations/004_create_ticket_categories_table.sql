-- Migración 004: Crear tabla de categorías de boletos
-- Fecha: 2024-01-01
-- Descripción: Diferentes tipos de boletos por evento (General, VIP, etc.)

CREATE TABLE IF NOT EXISTS ticket_categories (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- 'General', 'VIP', 'Early Bird', 'Presale'
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    original_price DECIMAL(10,2), -- Precio original para mostrar descuentos
    quantity_available INTEGER NOT NULL CHECK (quantity_available >= 0),
    quantity_sold INTEGER DEFAULT 0 CHECK (quantity_sold >= 0),
    max_per_user INTEGER DEFAULT 10 CHECK (max_per_user > 0),
    sale_start TIMESTAMP,
    sale_end TIMESTAMP,
    benefits TEXT[], -- Array de beneficios incluidos
    color_hex VARCHAR(7) DEFAULT '#3B82F6', -- Color para UI
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint para evitar sobreventa
    CHECK (quantity_sold <= quantity_available)
);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_ticket_categories_event_id ON ticket_categories(event_id);
CREATE INDEX IF NOT EXISTS idx_ticket_categories_active ON ticket_categories(is_active);
CREATE INDEX IF NOT EXISTS idx_ticket_categories_sale_period ON ticket_categories(sale_start, sale_end);
CREATE INDEX IF NOT EXISTS idx_ticket_categories_sort ON ticket_categories(event_id, sort_order);

-- Comentarios
COMMENT ON TABLE ticket_categories IS 'Categorías de boletos disponibles por evento';
COMMENT ON COLUMN ticket_categories.benefits IS 'Beneficios incluidos: acceso VIP, bebida gratis, etc.';
COMMENT ON COLUMN ticket_categories.max_per_user IS 'Máximo de boletos por usuario en esta categoría';
COMMENT ON COLUMN ticket_categories.color_hex IS 'Color hexadecimal para mostrar en la UI';
