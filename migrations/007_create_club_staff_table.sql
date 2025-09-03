-- Migración 007: Crear tabla de personal de clubes
-- Fecha: 2024-01-01
-- Descripción: Personal autorizado para validar boletos

CREATE TABLE IF NOT EXISTS club_staff (
    id SERIAL PRIMARY KEY,
    club_id INTEGER NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'scanner' CHECK (role IN ('manager', 'scanner', 'security', 'cashier', 'promoter')),
    permissions TEXT[], -- Array de permisos específicos
    is_active BOOLEAN DEFAULT TRUE,
    hired_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    terminated_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Un usuario solo puede tener un rol activo por club
    UNIQUE(club_id, user_id, is_active) DEFERRABLE INITIALLY DEFERRED
);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_club_staff_club_id ON club_staff(club_id);
CREATE INDEX IF NOT EXISTS idx_club_staff_user_id ON club_staff(user_id);
CREATE INDEX IF NOT EXISTS idx_club_staff_active ON club_staff(is_active);
CREATE INDEX IF NOT EXISTS idx_club_staff_role ON club_staff(role);

-- Comentarios
COMMENT ON TABLE club_staff IS 'Personal autorizado de cada club para operaciones específicas';
COMMENT ON COLUMN club_staff.permissions IS 'Permisos específicos: validate_tickets, manage_events, view_reports';
COMMENT ON COLUMN club_staff.role IS 'Rol del personal: manager, scanner, security, cashier, promoter';
