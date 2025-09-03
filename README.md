# FastParty Backend API

Backend API para la plataforma de boletería digital FastParty, sistema de gestión de eventos y venta de boletos para discotecas y eventos nocturnos.

## Características Principales

- 🎫 **Gestión de Boletos**: Compra, validación y control de acceso con códigos QR
- 🏢 **Gestión de Clubes**: Registro y administración de discotecas y venues
- 🎉 **Gestión de Eventos**: Creación, publicación y administración de eventos
- 💳 **Procesamiento de Pagos**: Integración con Stripe, PayPal y MercadoPago
- 👥 **Sistema de Usuarios**: Autenticación JWT con roles diferenciados
- 📊 **Analytics**: Métricas y reportes en tiempo real
- 🔐 **Seguridad**: Rate limiting, validación de datos, encriptación
- 📧 **Notificaciones**: Sistema de emails automatizado

## Stack Tecnológico

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Base de Datos**: PostgreSQL 14+
- **ORM**: Sequelize
- **Autenticación**: JWT + bcrypt
- **Validación**: Joi
- **Documentación**: Swagger/OpenAPI
- **Testing**: Jest + Supertest
- **Logging**: Winston

## Requisitos Previos

- Node.js 18.0.0 o superior
- PostgreSQL 14.0 o superior
- npm 8.0.0 o superior

## Instalación

### 1. Clonar el repositorio

\`\`\`bash
git clone https://github.com/tu-usuario/fastparty-backend.git
cd fastparty-backend
\`\`\`

### 2. Instalar dependencias

\`\`\`bash
npm install
\`\`\`

### 3. Configurar variables de entorno

\`\`\`bash
cp .env.example .env
\`\`\`

Editar el archivo `.env` con tus configuraciones:

\`\`\`env
# Base de Datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fastparty_db
DB_USER=fastparty_user
DB_PASSWORD=tu_password_seguro

# JWT
JWT_SECRET=tu_jwt_secret_muy_seguro_minimo_32_caracteres
JWT_REFRESH_SECRET=tu_refresh_secret_muy_seguro_minimo_32_caracteres

# Stripe
STRIPE_SECRET_KEY=sk_test_tu_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_tu_webhook_secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu_email@gmail.com
SMTP_PASS=tu_app_password
\`\`\`

### 4. Configurar la base de datos

#### Opción A: Usando Docker (Recomendado)

\`\`\`bash
# Iniciar PostgreSQL con Docker
docker-compose up -d postgres

# Ejecutar migraciones
npm run migrate

# Ejecutar seeds (datos de prueba)
npm run seed
\`\`\`

#### Opción B: PostgreSQL local

\`\`\`bash
# Crear base de datos y usuario
sudo -u postgres psql
CREATE DATABASE fastparty_db;
CREATE USER fastparty_user WITH PASSWORD 'tu_password';
GRANT ALL PRIVILEGES ON DATABASE fastparty_db TO fastparty_user;
\q

# Ejecutar script de configuración
psql -U fastparty_user -d fastparty_db -f scripts/setup_database.sql

# Ejecutar migraciones
npm run migrate

# Ejecutar seeds
npm run seed
\`\`\`

### 5. Iniciar el servidor

\`\`\`bash
# Desarrollo
npm run dev

# Producción
npm start
\`\`\`

El servidor estará disponible en `http://localhost:3000`

## Scripts Disponibles

\`\`\`bash
# Desarrollo
npm run dev          # Iniciar con nodemon
npm start           # Iniciar en producción

# Base de datos
npm run migrate     # Ejecutar migraciones
npm run migrate:undo # Deshacer última migración
npm run seed        # Ejecutar seeds

# Testing
npm test            # Ejecutar tests
npm run test:watch  # Tests en modo watch
npm run test:coverage # Tests con coverage

# Linting y formato
npm run lint        # Ejecutar ESLint
npm run lint:fix    # Corregir errores de ESLint
npm run format      # Formatear código con Prettier

# Docker
npm run docker:build   # Construir imagen Docker
npm run docker:run     # Ejecutar contenedor
\`\`\`

## Estructura del Proyecto

\`\`\`
fastparty-backend/
├── src/
│   ├── config/          # Configuraciones (DB, JWT, etc.)
│   ├── controllers/     # Controladores de rutas
│   ├── middleware/      # Middlewares personalizados
│   ├── models/         # Modelos de Sequelize
│   ├── routes/         # Definición de rutas
│   ├── services/       # Lógica de negocio
│   ├── utils/          # Utilidades y helpers
│   ├── validators/     # Esquemas de validación
│   └── app.js          # Configuración de Express
├── migrations/         # Migraciones de base de datos
├── seeders/           # Datos de prueba
├── tests/             # Tests unitarios e integración
├── docs/              # Documentación adicional
├── scripts/           # Scripts de utilidad
├── .env.example       # Variables de entorno ejemplo
├── docker-compose.yml # Configuración Docker
├── Dockerfile         # Imagen Docker
└── server.js          # Punto de entrada
\`\`\`

## API Endpoints

### Autenticación
- `POST /api/v1/auth/register` - Registrar usuario
- `POST /api/v1/auth/login` - Iniciar sesión
- `POST /api/v1/auth/refresh` - Renovar token
- `POST /api/v1/auth/logout` - Cerrar sesión
- `POST /api/v1/auth/verify-email` - Verificar email
- `POST /api/v1/auth/forgot-password` - Recuperar contraseña
- `POST /api/v1/auth/reset-password` - Restablecer contraseña

### Usuarios
- `GET /api/v1/users` - Listar usuarios (admin)
- `GET /api/v1/users/profile` - Perfil del usuario
- `PUT /api/v1/users/profile` - Actualizar perfil
- `GET /api/v1/users/:id` - Obtener usuario por ID
- `PUT /api/v1/users/:id` - Actualizar usuario

### Clubes
- `GET /api/v1/clubs` - Listar clubes
- `POST /api/v1/clubs` - Crear club
- `GET /api/v1/clubs/:id` - Obtener club por ID
- `PUT /api/v1/clubs/:id` - Actualizar club
- `GET /api/v1/clubs/:id/events` - Eventos del club

### Eventos
- `GET /api/v1/events` - Listar eventos
- `POST /api/v1/events` - Crear evento
- `GET /api/v1/events/:id` - Obtener evento por ID
- `PUT /api/v1/events/:id` - Actualizar evento
- `DELETE /api/v1/events/:id` - Eliminar evento
- `PATCH /api/v1/events/:id/publish` - Publicar/despublicar

### Boletos
- `POST /api/v1/tickets/purchase` - Comprar boleto
- `GET /api/v1/tickets/my-tickets` - Mis boletos
- `GET /api/v1/tickets/:id` - Obtener boleto por ID
- `GET /api/v1/tickets/:id/qr` - Código QR del boleto
- `POST /api/v1/tickets/validate` - Validar boleto
- `PATCH /api/v1/tickets/:id/cancel` - Cancelar boleto

### Pagos
- `POST /api/v1/payments/process` - Procesar pago
- `POST /api/v1/payments/webhook/stripe` - Webhook Stripe
- `POST /api/v1/payments/:id/refund` - Procesar reembolso

### Analytics
- `GET /api/v1/analytics/dashboard` - Métricas del dashboard
- `GET /api/v1/analytics/events/:id` - Analytics de evento
- `GET /api/v1/analytics/sales` - Reporte de ventas

## Documentación de la API

La documentación interactiva de la API está disponible en:
- **Desarrollo**: `http://localhost:3000/api-docs`
- **Producción**: `https://api.fastparty.com/api-docs`

## Testing

\`\`\`bash
# Ejecutar todos los tests
npm test

# Tests con coverage
npm run test:coverage

# Tests en modo watch
npm run test:watch

# Tests específicos
npm test -- --grep "Auth"
\`\`\`

### Estructura de Tests

\`\`\`
tests/
├── unit/              # Tests unitarios
│   ├── controllers/
│   ├── services/
│   └── utils/
├── integration/       # Tests de integración
│   ├── auth.test.js
│   ├── events.test.js
│   └── tickets.test.js
└── fixtures/          # Datos de prueba
\`\`\`

## Deployment

### Docker

\`\`\`bash
# Construir imagen
docker build -t fastparty-backend .

# Ejecutar contenedor
docker run -p 3000:3000 --env-file .env fastparty-backend
\`\`\`

### Docker Compose

\`\`\`bash
# Iniciar todos los servicios
docker-compose up -d

# Ver logs
docker-compose logs -f api

# Parar servicios
docker-compose down
\`\`\`

### Producción

1. **Variables de entorno**: Configurar todas las variables en el servidor
2. **Base de datos**: Ejecutar migraciones en producción
3. **SSL**: Configurar certificados SSL
4. **Reverse Proxy**: Usar Nginx como proxy reverso
5. **Monitoreo**: Configurar logs y métricas

## Seguridad

### Medidas Implementadas

- **Rate Limiting**: Límite de requests por IP
- **CORS**: Configuración restrictiva de orígenes
- **Helmet**: Headers de seguridad HTTP
- **Input Validation**: Validación estricta con Joi
- **SQL Injection**: Prevención con ORM
- **XSS Protection**: Sanitización de inputs
- **JWT Security**: Tokens seguros con expiración

### Configuración de Seguridad

\`\`\`javascript
// Rate limiting
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // máximo 100 requests por ventana
}))

// CORS restrictivo
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true
}))
\`\`\`

## Monitoreo y Logs

### Logging

Los logs se almacenan en:
- **Desarrollo**: Console output
- **Producción**: Archivos en `/logs/`

Niveles de log:
- `error`: Errores críticos
- `warn`: Advertencias
- `info`: Información general
- `debug`: Información de depuración

### Métricas

- Tiempo de respuesta de APIs
- Tasa de errores
- Conexiones activas a DB
- Uso de memoria y CPU

## Contribución

1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

### Estándares de Código

- Usar ESLint y Prettier
- Escribir tests para nuevas funcionalidades
- Documentar APIs con JSDoc
- Seguir convenciones de naming
- Commits descriptivos

## Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## Soporte

- **Email**: dev@fastparty.com
- **Issues**: [GitHub Issues](https://github.com/polo2230/fastparty-backend/issues)
- **Documentación**: [Wiki del proyecto](https://github.com/polo2230/fastparty-backend/wiki)

## Changelog

Ver [CHANGELOG.md](CHANGELOG.md) para la lista de cambios por versión.

---

**FastParty** - La mejor forma de vivir la noche 🎉
