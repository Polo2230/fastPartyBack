-- Seed 002: Club de demostración
-- Fecha: 2024-01-01
-- Descripción: Crear club de ejemplo para pruebas

-- Insertar club de demostración
INSERT INTO clubs (
    name,
    slug,
    description,
    address,
    city,
    state,
    country,
    phone,
    email,
    owner_id,
    capacity,
    min_age,
    music_genres,
    amenities,
    social_media,
    business_hours,
    is_verified,
    is_active
) VALUES (
    'Club Nocturno Elite',
    'club-nocturno-elite',
    'La mejor experiencia nocturna de la ciudad con los mejores DJs y ambiente exclusivo.',
    'Carrera 15 #85-32, Zona Rosa',
    'Bogotá',
    'Cundinamarca',
    'Colombia',
    '+57 1 234-5678',
    'info@clubelite.com',
    (SELECT id FROM users WHERE email = 'club@fastparty.com'),
    800,
    18,
    ARRAY['Reggaeton', 'Electronica', 'Hip Hop', 'Salsa'],
    ARRAY['Bar Premium', 'Zona VIP', 'Parqueadero', 'Seguridad 24/7', 'Terraza'],
    '{"instagram": "@clubelite", "facebook": "clubelitebogota", "tiktok": "@clubelite"}',
    '{
        "monday": {"open": null, "close": null, "closed": true},
        "tuesday": {"open": null, "close": null, "closed": true},
        "wednesday": {"open": "20:00", "close": "03:00", "closed": false},
        "thursday": {"open": "20:00", "close": "03:00", "closed": false},
        "friday": {"open": "20:00", "close": "04:00", "closed": false},
        "saturday": {"open": "20:00", "close": "04:00", "closed": false},
        "sunday": {"open": "18:00", "close": "02:00", "closed": false}
    }',
    TRUE,
    TRUE
) ON CONFLICT (slug) DO NOTHING;
