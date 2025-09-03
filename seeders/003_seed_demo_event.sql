-- Seed 003: Evento de demostración
-- Fecha: 2024-01-01
-- Descripción: Crear evento de ejemplo para pruebas

-- Insertar evento de demostración
INSERT INTO events (
    club_id,
    title,
    slug,
    description,
    event_date,
    doors_open,
    doors_close,
    capacity,
    min_age,
    music_genre,
    featured_artists,
    tags,
    is_featured,
    is_active,
    is_published,
    published_at
) VALUES (
    (SELECT id FROM clubs WHERE slug = 'club-nocturno-elite'),
    'Noche de Reggaeton 2024',
    'noche-reggaeton-2024',
    'La mejor noche de reggaeton con los DJs más reconocidos de la ciudad. Ven y disfruta de una noche inolvidable con la mejor música y ambiente.',
    '2024-12-31 22:00:00',
    '21:00:00',
    '04:00:00',
    600,
    18,
    'Reggaeton',
    ARRAY['DJ Maluma', 'DJ Karol G', 'MC Flow'],
    ARRAY['reggaeton', 'fiesta', 'año nuevo', 'dj', 'baile'],
    TRUE,
    TRUE,
    TRUE,
    CURRENT_TIMESTAMP
) ON CONFLICT (club_id, slug) DO NOTHING;

-- Insertar categorías de boletos para el evento
INSERT INTO ticket_categories (
    event_id,
    name,
    description,
    price,
    original_price,
    quantity_available,
    max_per_user,
    sale_start,
    sale_end,
    benefits,
    color_hex,
    sort_order,
    is_active
) VALUES 
-- Categoría General
(
    (SELECT id FROM events WHERE slug = 'noche-reggaeton-2024'),
    'General',
    'Acceso general al evento con barra libre hasta las 12:00 AM',
    45000.00,
    55000.00,
    400,
    6,
    CURRENT_TIMESTAMP,
    '2024-12-31 20:00:00',
    ARRAY['Acceso general', 'Barra libre hasta 12 AM', 'Guardarropa incluido'],
    '#3B82F6',
    1,
    TRUE
),
-- Categoría VIP
(
    (SELECT id FROM events WHERE slug = 'noche-reggaeton-2024'),
    'VIP',
    'Acceso VIP con mesa reservada y botella incluida',
    120000.00,
    150000.00,
    100,
    4,
    CURRENT_TIMESTAMP,
    '2024-12-31 20:00:00',
    ARRAY['Acceso VIP', 'Mesa reservada', 'Botella premium incluida', 'Entrada prioritaria', 'Servicio de mesero'],
    '#F59E0B',
    2,
    TRUE
),
-- Categoría Early Bird
(
    (SELECT id FROM events WHERE slug = 'noche-reggaeton-2024'),
    'Early Bird',
    'Precio especial por compra anticipada - Limitado',
    35000.00,
    45000.00,
    100,
    4,
    CURRENT_TIMESTAMP,
    '2024-12-15 23:59:59',
    ARRAY['Precio especial', 'Acceso general', 'Entrada prioritaria'],
    '#10B981',
    0,
    TRUE
) ON CONFLICT DO NOTHING;
