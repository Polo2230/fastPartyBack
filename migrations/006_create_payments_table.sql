-- Migración 006: Crear tabla de pagos
-- Fecha: 2024-01-01
-- Descripción: Registro de transacciones de pago

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    fees DECIMAL(10,2) DEFAULT 0 CHECK (fees >= 0),
    total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount > 0),
    currency VARCHAR(3) DEFAULT 'COP',
    
    -- Estado del pago
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'partially_refunded')),
    
    -- Información del proveedor de pago
    provider VARCHAR(50) NOT NULL, -- 'stripe', 'paypal', 'mercadopago', 'nequi', 'daviplata'
    provider_transaction_id VARCHAR(255),
    provider_payment_method VARCHAR(100), -- 'card', 'bank_transfer', 'digital_wallet'
    provider_response JSONB,
    
    -- Información de la tarjeta/método (enmascarada)
    payment_method_last4 VARCHAR(4),
    payment_method_brand VARCHAR(50),
    payment_method_type VARCHAR(50),
    
    -- Información de reembolso
    refund_amount DECIMAL(10,2) DEFAULT 0 CHECK (refund_amount >= 0),
    refund_reason TEXT,
    refunded_at TIMESTAMP,
    refunded_by INTEGER REFERENCES users(id),
    
    -- Timestamps importantes
    processed_at TIMESTAMP,
    failed_at TIMESTAMP,
    failure_reason TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_payments_ticket_id ON payments(ticket_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_provider ON payments(provider);
CREATE INDEX IF NOT EXISTS idx_payments_provider_transaction_id ON payments(provider_transaction_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

-- Índice para reportes financieros
CREATE INDEX IF NOT EXISTS idx_payments_completed_date ON payments(status, created_at) WHERE status = 'completed';

-- Comentarios
COMMENT ON TABLE payments IS 'Registro de todas las transacciones de pago';
COMMENT ON COLUMN payments.provider_response IS 'Respuesta completa del proveedor de pago en JSON';
COMMENT ON COLUMN payments.payment_method_last4 IS 'Últimos 4 dígitos de la tarjeta (enmascarado)';
