-- Migración 005: Crear tabla de boletos
-- Fecha: 2024-01-01
-- Descripción: Boletos individuales comprados por usuarios

CREATE TABLE IF NOT EXISTS tickets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES ticket_categories(id) ON DELETE CASCADE,
    qr_code VARCHAR(255) UNIQUE NOT NULL,
    ticket_number VARCHAR(50) UNIQUE NOT NULL, -- Número de boleto legible
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'used', 'cancelled', 'refunded', 'expired')),
    purchase_price DECIMAL(10,2) NOT NULL CHECK (purchase_price >= 0),
    fees DECIMAL(10,2) DEFAULT 0 CHECK (fees >= 0),
    total_paid DECIMAL(10,2) NOT NULL CHECK (total_paid >= 0),
    currency VARCHAR(3) DEFAULT 'COP',
    
    -- Información de uso
    used_at TIMESTAMP,
    validated_by INTEGER REFERENCES users(id),
    validation_location VARCHAR(255),
    
    -- Información del comprador (puede diferir del usuario)
    buyer_name VARCHAR(255),
    buyer_email VARCHAR(255),
    buyer_phone VARCHAR(20),
    buyer_document VARCHAR(50),
    
    -- Metadata adicional
    purchase_ip VARCHAR(45),
    user_agent TEXT,
    referral_source VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_tickets_user_id ON tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_event_id ON tickets(event_id);
CREATE INDEX IF NOT EXISTS idx_tickets_category_id ON tickets(category_id);
CREATE INDEX IF NOT EXISTS idx_tickets_qr_code ON tickets(qr_code);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_ticket_number ON tickets(ticket_number);
CREATE INDEX IF NOT EXISTS idx_tickets_validated_by ON tickets(validated_by);

-- Índice compuesto para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_tickets_event_status ON tickets(event_id, status);
CREATE INDEX IF NOT EXISTS idx_tickets_user_status ON tickets(user_id, status);

-- Comentarios
COMMENT ON TABLE tickets IS 'Boletos individuales comprados por usuarios';
COMMENT ON COLUMN tickets.qr_code IS 'Código QR único para validación';
COMMENT ON COLUMN tickets.ticket_number IS 'Número de boleto legible para el usuario';
COMMENT ON COLUMN tickets.total_paid IS 'Precio + fees pagados por el usuario';
COMMENT ON COLUMN tickets.buyer_name IS 'Nombre del comprador (puede diferir del usuario)';
