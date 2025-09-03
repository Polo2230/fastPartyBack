-- Script para backup de la base de datos FastParty
-- Ejecutar con pg_dump

-- Comando para backup completo:
-- pg_dump -h localhost -U fastparty_user -d fastparty_db -f backup_$(date +%Y%m%d_%H%M%S).sql

-- Comando para backup solo de datos:
-- pg_dump -h localhost -U fastparty_user -d fastparty_db --data-only -f data_backup_$(date +%Y%m%d_%H%M%S).sql

-- Comando para backup solo de estructura:
-- pg_dump -h localhost -U fastparty_user -d fastparty_db --schema-only -f schema_backup_$(date +%Y%m%d_%H%M%S).sql

-- Script de restauración:
-- psql -h localhost -U fastparty_user -d fastparty_db -f backup_file.sql

-- Configuración de backup automático (crontab):
-- 0 2 * * * pg_dump -h localhost -U fastparty_user -d fastparty_db -f /backups/fastparty_$(date +\%Y\%m\%d_\%H\%M\%S).sql

-- Limpieza de backups antiguos (mantener últimos 30 días):
-- find /backups -name "fastparty_*.sql" -mtime +30 -delete
