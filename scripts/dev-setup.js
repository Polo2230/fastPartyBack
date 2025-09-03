#!/usr/bin/env node

/**
 * Script de configuración para desarrollo
 * Configura la base de datos, ejecuta migraciones y seeds
 */

const { execSync } = require("child_process")
const fs = require("fs")
const path = require("path")

console.log("🚀 Configurando entorno de desarrollo FastParty...\n")

// Verificar si existe .env
if (!fs.existsSync(".env")) {
  console.log("📝 Creando archivo .env desde .env.example...")
  fs.copyFileSync(".env.example", ".env")
  console.log("✅ Archivo .env creado. Por favor configura las variables necesarias.\n")
}

// Verificar Node.js version
const nodeVersion = process.version
const requiredVersion = "18.0.0"
console.log(`📋 Verificando versión de Node.js: ${nodeVersion}`)

if (nodeVersion < `v${requiredVersion}`) {
  console.error(`❌ Se requiere Node.js ${requiredVersion} o superior`)
  process.exit(1)
}
console.log("✅ Versión de Node.js compatible\n")

// Instalar dependencias
console.log("📦 Instalando dependencias...")
try {
  execSync("npm install", { stdio: "inherit" })
  console.log("✅ Dependencias instaladas\n")
} catch (error) {
  console.error("❌ Error instalando dependencias:", error.message)
  process.exit(1)
}

// Verificar conexión a PostgreSQL
console.log("🐘 Verificando conexión a PostgreSQL...")
try {
  execSync("npm run db:test", { stdio: "pipe" })
  console.log("✅ Conexión a PostgreSQL exitosa\n")
} catch (error) {
  console.log("⚠️  No se pudo conectar a PostgreSQL. Iniciando con Docker...\n")

  try {
    execSync("docker-compose up -d postgres", { stdio: "inherit" })
    console.log("✅ PostgreSQL iniciado con Docker\n")

    // Esperar a que PostgreSQL esté listo
    console.log("⏳ Esperando a que PostgreSQL esté listo...")
    await new Promise((resolve) => setTimeout(resolve, 10000))
  } catch (dockerError) {
    console.error("❌ Error iniciando PostgreSQL con Docker:", dockerError.message)
    console.log("💡 Por favor instala PostgreSQL manualmente o configura Docker")
    process.exit(1)
  }
}

// Ejecutar migraciones
console.log("🔄 Ejecutando migraciones de base de datos...")
try {
  execSync("npm run migrate", { stdio: "inherit" })
  console.log("✅ Migraciones ejecutadas\n")
} catch (error) {
  console.error("❌ Error ejecutando migraciones:", error.message)
  process.exit(1)
}

// Ejecutar seeds
console.log("🌱 Ejecutando seeds de datos de prueba...")
try {
  execSync("npm run seed", { stdio: "inherit" })
  console.log("✅ Seeds ejecutados\n")
} catch (error) {
  console.error("❌ Error ejecutando seeds:", error.message)
  process.exit(1)
}

// Ejecutar tests
console.log("🧪 Ejecutando tests para verificar configuración...")
try {
  execSync("npm test", { stdio: "inherit" })
  console.log("✅ Tests pasaron correctamente\n")
} catch (error) {
  console.error("❌ Algunos tests fallaron:", error.message)
  console.log("⚠️  El entorno está configurado pero hay problemas en los tests\n")
}

console.log("🎉 ¡Configuración completada!")
console.log("📚 Comandos útiles:")
console.log("   npm run dev     - Iniciar servidor de desarrollo")
console.log("   npm test        - Ejecutar tests")
console.log("   npm run lint    - Verificar código con ESLint")
console.log("   npm run format  - Formatear código con Prettier")
console.log("\n🌐 El servidor estará disponible en: http://localhost:3000")
console.log("📖 Documentación API: http://localhost:3000/api-docs")
