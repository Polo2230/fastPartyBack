# FastParty - Esquema de Base de Datos PostgreSQL

## Diagrama de Relaciones

\`\`\`
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    users    │    │   clubs     │    │   events    │
├─────────────┤    ├─────────────┤    ├─────────────┤
│ id (PK)     │    │ id (PK)     │    │ id (PK)     │
│ email       │◄──┐│ name        │    │ club_id (FK)│
│ password    │   ││ owner_id(FK)│◄───┤ title       │
│ role        │   │└─────────────┘    │ date        │
│ created_at  │   │                   │ capacity    │
└─────────────┘   │                   │ price       │
                  │                   └─────────────┘
                  │                          │
                  │                          │
┌─────────────┐   │   ┌─────────────┐       │
│   tickets   │   │   │  payments   │       │
├─────────────┤   │   ├─────────────┤       │
│ id (PK)     │   │   │ id (PK)     │       │
│ user_id(FK) │───┘   │ ticket_id(FK)│◄──────┘
│ event_id(FK)│───────┤ amount      │
│ qr_code     │       │ status      │
│ status      │       │ provider    │
│ created_at  │       │ created_at  │
└─────────────┘       └─────────────┘
\`\`\`

## Definición de Tablas

### 1. Tabla: users
\`\`\`sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'club_owner', 'user', 'staff')),
    email_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2. Tabla: clubs
\`\`\`sql
CREATE TABLE clubs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    logo_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 3. Tabla: events
\`\`\`sql
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    club_id INTEGER REFERENCES clubs(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_date TIMESTAMP NOT NULL,
    doors_open TIME,
    doors_close TIME,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    min_age INTEGER DEFAULT 18,
    dress_code VARCHAR(255),
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 4. Tabla: ticket_categories
\`\`\`sql
CREATE TABLE ticket_categories (
    id SERIAL PRIMARY KEY,
    event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- 'General', 'VIP', 'Early Bird'
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    quantity_available INTEGER NOT NULL CHECK (quantity_available >= 0),
    quantity_sold INTEGER DEFAULT 0 CHECK (quantity_sold >= 0),
    sale_start TIMESTAMP,
    sale_end TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 5. Tabla: tickets
\`\`\`sql
CREATE TABLE tickets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES ticket_categories(id) ON DELETE CASCADE,
    qr_code VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'used', 'cancelled', 'refunded')),
    purchase_price DECIMAL(10,2) NOT NULL,
    used_at TIMESTAMP,
    validated_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 6. Tabla: payments
\`\`\`sql
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER REFERENCES tickets(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    provider VARCHAR(50) NOT NULL, -- 'stripe', 'paypal', 'mercadopago'
    provider_transaction_id VARCHAR(255),
    provider_response JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 7. Tabla: club_staff
\`\`\`sql
CREATE TABLE club_staff (
    id SERIAL PRIMARY KEY,
    club_id INTEGER REFERENCES clubs(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'scanner' CHECK (role IN ('manager', 'scanner', 'security')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(club_id, user_id)
);
\`\`\`

### 8. Tabla: event_analytics
\`\`\`sql
CREATE TABLE event_analytics (
    id SERIAL PRIMARY KEY,
    event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,2),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

## Índices para Optimización

\`\`\`sql
-- Índices para mejorar performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_events_club_id ON events(club_id);
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_tickets_user_id ON tickets(user_id);
CREATE INDEX idx_tickets_event_id ON tickets(event_id);
CREATE INDEX idx_tickets_qr_code ON tickets(qr_code);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_payments_ticket_id ON payments(ticket_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_club_staff_club_id ON club_staff(club_id);
\`\`\`

## Triggers y Funciones

### 1. Actualizar timestamp automáticamente
\`\`\`sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar a tablas relevantes
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clubs_updated_at BEFORE UPDATE ON clubs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
\`\`\`

### 2. Validar capacidad de evento
\`\`\`sql
CREATE OR REPLACE FUNCTION check_event_capacity()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT SUM(quantity_sold) FROM ticket_categories WHERE event_id = NEW.event_id) >= 
       (SELECT capacity FROM events WHERE id = NEW.event_id) THEN
        RAISE EXCEPTION 'Event capacity exceeded';
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER check_capacity_before_ticket_sale 
    BEFORE INSERT ON tickets
    FOR EACH ROW EXECUTE FUNCTION check_event_capacity();
\`\`\`

## Datos de Ejemplo (Seeds)

### Usuarios de prueba
\`\`\`sql
INSERT INTO users (email, password, first_name, last_name, role) VALUES
('admin@fastparty.com', '$2b$10$hashedpassword', 'Admin', 'System', 'admin'),
('club@example.com', '$2b$10$hashedpassword', 'Club', 'Owner', 'club_owner'),
('user@example.com', '$2b$10$hashedpassword', 'John', 'Doe', 'user');
\`\`\`

### Club de ejemplo
\`\`\`sql
INSERT INTO clubs (name, description, address, city, owner_id) VALUES
('Club Nocturno Elite', 'La mejor experiencia nocturna de la ciudad', 
 'Av. Principal 123', 'Ciudad', 2);
\`\`\`

### Evento de ejemplo
\`\`\`sql
INSERT INTO events (club_id, title, description, event_date, capacity) VALUES
(1, 'Noche de Reggaeton', 'Los mejores DJs de reggaeton', 
 '2024-12-31 22:00:00', 500);
\`\`\`

## Consideraciones de Seguridad

### 1. Encriptación de Contraseñas
- Usar bcrypt con salt rounds >= 10
- Nunca almacenar contraseñas en texto plano

### 2. Validación de Datos
- Validar todos los inputs antes de insertar
- Usar prepared statements para prevenir SQL injection

### 3. Auditoría
- Registrar cambios críticos en tablas de auditoría
- Mantener logs de acceso y modificaciones

### 4. Backup y Recuperación
- Backups automáticos diarios
- Punto de recuperación objetivo (RPO): 1 hora
- Tiempo de recuperación objetivo (RTO): 30 minutos
