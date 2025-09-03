-- Script de configuración inicial de la base de datos FastParty
-- Ejecutar como superusuario de PostgreSQL

-- Crear base de datos
CREATE DATABASE fastparty_db
    WITH 
    OWNER = fastparty_user
    ENCODING = 'UTF8'
    LC_COLLATE = 'es_CO.UTF-8'
    LC_CTYPE = 'es_CO.UTF-8'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Conectar a la base de datos
\c fastparty_db;

-- Crear extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "cube";
CREATE EXTENSION IF NOT EXISTS "earthdistance";

-- Crear usuario de aplicación
CREATE USER fastparty_user WITH PASSWORD 'secure_password_here';

-- Otorgar permisos
GRANT ALL PRIVILEGES ON DATABASE fastparty_db TO fastparty_user;
GRANT ALL ON SCHEMA public TO fastparty_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO fastparty_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO fastparty_user;

-- Configurar permisos por defecto para objetos futuros
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO fastparty_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO fastparty_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO fastparty_user;

-- Configuraciones de rendimiento
ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements';
ALTER SYSTEM SET track_activity_query_size = 2048;
ALTER SYSTEM SET pg_stat_statements.track = 'all';

-- Configuraciones específicas para la aplicación
SET timezone = 'America/Bogota';
