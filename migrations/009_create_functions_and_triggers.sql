-- Migración 009: Funciones y triggers del sistema
-- Fecha: 2024-01-01
-- Descripción: Funciones auxiliares y triggers automáticos

-- Función para actualizar timestamp automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar trigger a todas las tablas con updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clubs_updated_at 
    BEFORE UPDATE ON clubs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at 
    BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ticket_categories_updated_at 
    BEFORE UPDATE ON ticket_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tickets_updated_at 
    BEFORE UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at 
    BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_club_staff_updated_at 
    BEFORE UPDATE ON club_staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para generar código QR único
CREATE OR REPLACE FUNCTION generate_qr_code()
RETURNS TEXT AS $$
BEGIN
    RETURN 'FP' || EXTRACT(EPOCH FROM NOW())::BIGINT || FLOOR(RANDOM() * 10000)::TEXT;
END;
$$ language 'plpgsql';

-- Función para generar número de boleto legible
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TEXT AS $$
BEGIN
    RETURN 'FP-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM() * 999999)::TEXT, 6, '0');
END;
$$ language 'plpgsql';

-- Trigger para generar QR y número de boleto automáticamente
CREATE OR REPLACE FUNCTION set_ticket_codes()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.qr_code IS NULL OR NEW.qr_code = '' THEN
        NEW.qr_code = generate_qr_code();
    END IF;
    
    IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' THEN
        NEW.ticket_number = generate_ticket_number();
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER set_ticket_codes_trigger
    BEFORE INSERT ON tickets
    FOR EACH ROW EXECUTE FUNCTION set_ticket_codes();

-- Función para actualizar cantidad vendida en categorías
CREATE OR REPLACE FUNCTION update_category_sold_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.status = 'paid' THEN
        UPDATE ticket_categories 
        SET quantity_sold = quantity_sold + 1 
        WHERE id = NEW.category_id;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Si cambió de no-pagado a pagado
        IF OLD.status != 'paid' AND NEW.status = 'paid' THEN
            UPDATE ticket_categories 
            SET quantity_sold = quantity_sold + 1 
            WHERE id = NEW.category_id;
        -- Si cambió de pagado a no-pagado
        ELSIF OLD.status = 'paid' AND NEW.status != 'paid' THEN
            UPDATE ticket_categories 
            SET quantity_sold = quantity_sold - 1 
            WHERE id = NEW.category_id;
        END IF;
    ELSIF TG_OP = 'DELETE' AND OLD.status = 'paid' THEN
        UPDATE ticket_categories 
        SET quantity_sold = quantity_sold - 1 
        WHERE id = OLD.category_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

CREATE TRIGGER update_category_sold_count_trigger
    AFTER INSERT OR UPDATE OR DELETE ON tickets
    FOR EACH ROW EXECUTE FUNCTION update_category_sold_count();

-- Función para validar capacidad del evento
CREATE OR REPLACE FUNCTION check_event_capacity()
RETURNS TRIGGER AS $$
DECLARE
    total_sold INTEGER;
    event_capacity INTEGER;
BEGIN
    SELECT SUM(quantity_sold) INTO total_sold
    FROM ticket_categories 
    WHERE event_id = NEW.event_id;
    
    SELECT capacity INTO event_capacity
    FROM events 
    WHERE id = NEW.event_id;
    
    IF total_sold >= event_capacity THEN
        RAISE EXCEPTION 'Event capacity exceeded. Capacity: %, Sold: %', event_capacity, total_sold;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER check_capacity_before_ticket_sale 
    BEFORE INSERT ON tickets
    FOR EACH ROW EXECUTE FUNCTION check_event_capacity();
