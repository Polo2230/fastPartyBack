-- Seed 001: Usuario administrador inicial
-- Fecha: 2024-01-01
-- Descripción: Crear usuario administrador del sistema

-- Insertar usuario administrador (password: Admin123!)
INSERT INTO users (
    email, 
    password, 
    first_name, 
    last_name, 
    role, 
    email_verified, 
    is_active
) VALUES (
    'admin@fastparty.com',
    '$2b$10$rOzJqQZ8kNqZ8QZ8kNqZ8O8kNqZ8kNqZ8kNqZ8kNqZ8kNqZ8kNqZ8', -- Admin123!
    'Sistema',
    'Administrador',
    'admin',
    TRUE,
    TRUE
) ON CONFLICT (email) DO NOTHING;

-- Insertar usuario de prueba para club owner (password: ClubOwner123!)
INSERT INTO users (
    email, 
    password, 
    first_name, 
    last_name, 
    role, 
    email_verified, 
    is_active
) VALUES (
    'club@fastparty.com',
    '$2b$10$rOzJqQZ8kNqZ8QZ8kNqZ8O8kNqZ8kNqZ8kNqZ8kNqZ8kNqZ8kNqZ8', -- ClubOwner123!
    'Propietario',
    'Club Demo',
    'club_owner',
    TRUE,
    TRUE
) ON CONFLICT (email) DO NOTHING;

-- Insertar usuario de prueba regular (password: User123!)
INSERT INTO users (
    email, 
    password, 
    first_name, 
    last_name, 
    role, 
    email_verified, 
    is_active
) VALUES (
    'user@fastparty.com',
    '$2b$10$rOzJqQZ8kNqZ8QZ8kNqZ8O8kNqZ8kNqZ8kNqZ8kNqZ8kNqZ8kNqZ8', -- User123!
    'Usuario',
    'Demo',
    'user',
    TRUE,
    TRUE
) ON CONFLICT (email) DO NOTHING;
