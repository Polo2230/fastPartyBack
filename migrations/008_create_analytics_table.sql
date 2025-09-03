-- Migración 008: Crear tabla de analytics
-- Fecha: 2024-01-01
-- Descripción: Métricas y analytics del sistema

CREATE TABLE IF NOT EXISTS event_analytics (
    id SERIAL PRIMARY KEY,
    event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
    club_id INTEGER REFERENCES clubs(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,2),
    metric_count INTEGER,
    metric_data JSONB, -- Datos adicionales en formato JSON
    dimension_1 VARCHAR(100), -- Dimensión adicional (ej: categoria_boleto)
    dimension_2 VARCHAR(100), -- Dimensión adicional (ej: metodo_pago)
    recorded_date DATE DEFAULT CURRENT_DATE,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimización de reportes
CREATE INDEX IF NOT EXISTS idx_analytics_event_id ON event_analytics(event_id);
CREATE INDEX IF NOT EXISTS idx_analytics_club_id ON event_analytics(club_id);
CREATE INDEX IF NOT EXISTS idx_analytics_metric_name ON event_analytics(metric_name);
CREATE INDEX IF NOT EXISTS idx_analytics_recorded_date ON event_analytics(recorded_date);

-- Índice compuesto para consultas de reportes
CREATE INDEX IF NOT EXISTS idx_analytics_club_metric_date ON event_analytics(club_id, metric_name, recorded_date);

-- Comentarios
COMMENT ON TABLE event_analytics IS 'Métricas y analytics de eventos y clubes';
COMMENT ON COLUMN event_analytics.metric_name IS 'Nombre de la métrica: tickets_sold, revenue, attendance, etc.';
COMMENT ON COLUMN event_analytics.metric_data IS 'Datos adicionales de la métrica en formato JSON';
