# Lab-Microservicios

Laboratorio de aprendizaje de arquitectura de microservicios con .NET 8. Enfocado 100% en infraestructura, sin base de datos. Datos in-memory con ConcurrentDictionary.

## Stack

- .NET 8.0 (ASP.NET Core Web API)
- YARP 2.3.0 (API Gateway / Reverse Proxy)
- Asp.Versioning 8.1.1 (Versionamiento de APIs por URL)
- OpenTelemetry 1.15.0 (Observabilidad: traces, metrics)
- Health Checks (Monitoreo de servicios)

## IDE

- Visual Studio Enterprise 2022

## Estructura

```
Lab-Microservicios/
├── Lab-Microservicios.sln
├── src/
│   ├── ApiGateway/       (puerto 5000) YARP reverse proxy + Dashboard visual
│   ├── Catalogo.Api/     (puerto 5010) Microservicio de productos
│   └── Pedidos.Api/      (puerto 5020) Microservicio de pedidos
└── docs/
    ├── estudios/         Documentos Word de cada sesion de estudio
    └── .tools/           Scripts para generar los documentos (no tocar)
```

## Rutas del Gateway

| Ruta Gateway | Destino |
|---|---|
| `/api/catalogo/v{ver}/productos` | Catalogo.Api → `/api/v{ver}/productos` |
| `/api/pedidos/v{ver}/pedidos` | Pedidos.Api → `/api/v{ver}/pedidos` |
| `/health` | Health check del gateway (verifica microservicios) |
| `/` (raiz) | Dashboard visual didactico (index.html) |

## Dashboard Visual

El ApiGateway sirve un dashboard HTML en `http://localhost:5000` con:
- Diagrama de arquitectura animado
- Estado de servicios en tiempo real (health checks)
- Probador de rutas paso a paso (explica visualmente que hace el Gateway en cada peticion)
- Links a Swagger de cada microservicio

Archivos: `src/ApiGateway/wwwroot/index.html` (static files habilitados en Program.cs)

## Swagger Multi-Version

Catalogo.Api y Pedidos.Api tienen Swagger configurado con dropdown para v1 y v2:
- `http://localhost:5010/swagger` (Catalogo)
- `http://localhost:5020/swagger` (Pedidos)

## Ejecutar

```bash
# Terminal 1
cd src/Catalogo.Api && dotnet run

# Terminal 2
cd src/Pedidos.Api && dotnet run

# Terminal 3
cd src/ApiGateway && dotnet run
```

## Comandos

```bash
dotnet build                    # Compilar toda la solucion
dotnet run --project src/X      # Ejecutar proyecto individual
dotnet add package NombrePkg    # Agregar paquete NuGet
```

---

## Reglas del Proyecto

### CERO Base de Datos
- Este proyecto es SOLO infraestructura. NO agregar SQL Server, Entity Framework, ni ningun ORM.
- Datos siempre in-memory con `ConcurrentDictionary` o listas estaticas.
- Si se necesita persistencia para algun experimento, usar archivos JSON como maximo.

### Context7 Obligatorio
- **SIEMPRE** usar Context7 (`resolve-library-id` + `query-docs`) antes de escribir codigo.
- NO confiar en conocimiento de entrenamiento para APIs de .NET 8. Verificar siempre.
- Consultar Context7 obligatoriamente cuando se trabaje con:
  - YARP (configuracion, rutas, transforms, load balancing, health checks)
  - Asp.Versioning (versionamiento por URL, por header, deprecation)
  - OpenTelemetry (traces, metrics, logs, exporters, instrumentation)
  - ASP.NET Core 8 (middleware, DI, configuracion, health checks)
  - Cualquier paquete NuGet nuevo que se agregue
  - Cualquier feature que pueda haber cambiado entre versiones de .NET

### Mejores Practicas .NET 8
- Usar top-level statements en `Program.cs` (sin clase Program)
- Usar `WebApplication.CreateBuilder(args)` (no Generic Host a menos que sea necesario)
- Preferir `builder.Services.AddXxx()` sobre configuracion manual
- Configuracion via `appsettings.json`, no hardcodeada
- `using var` declarations (no blocks)
- Nullable reference types habilitados
- Async/await en todo lo que sea I/O
- Records para DTOs inmutables cuando aplique
- Primary constructors donde simplifique el codigo
- `IHttpClientFactory` en vez de `new HttpClient()` para comunicacion entre servicios

### Patrones de Microservicios
- Cada microservicio es independiente: su propio puerto, su propia configuracion
- Comunicacion entre servicios via HTTP (por ahora). Preparar para gRPC/mensajeria en el futuro
- Configurar URLs de otros servicios en `appsettings.json` seccion `Servicios`
- Health checks en cada servicio (`/health`)
- API versionada por URL: `api/v{version:apiVersion}/recurso`
- OpenTelemetry en cada servicio para trazabilidad distribuida

### Conceptos a Explorar (en orden)
1. ~~API Gateway con YARP~~ (hecho - Sesion #1)
2. ~~Versionamiento de API por URL~~ (implementado, pero pendiente profundizar - Sesion #2)
3. ~~Observabilidad basica (OpenTelemetry consola)~~ (hecho)
4. ~~Comunicacion HTTP entre microservicios~~ (hecho)
5. Resilencia (Polly: retry, circuit breaker, timeout)
6. Rate Limiting en el Gateway
7. Autenticacion centralizada en el Gateway (JWT)
8. Service Discovery (configuracion → dinamico)
9. OpenTelemetry con exporters reales (Jaeger, Prometheus)
10. Docker y docker-compose para orquestar los servicios
11. gRPC para comunicacion interna entre servicios
12. Mensajeria asincrona (RabbitMQ o similar)
13. CQRS basico
14. Patron Saga para transacciones distribuidas

### Codigo
- Sin emojis
- Comentarios solo cuando la logica no es obvia
- Nombres en ingles para clases/metodos (es un lab de infraestructura, no dominio de negocio)
- Mantener cada Program.cs bien organizado con secciones comentadas (--- Seccion ---)

---

## Sesiones de Estudio

Este proyecto es un laboratorio DIDACTICO. El usuario aprende visualmente y prefiere explicaciones con analogias y vocabulario simple antes de la terminologia tecnica.

### Metodologia
- Seguimos el roadmap de "Conceptos a Explorar" en orden
- Cada sesion genera un documento Word en `docs/estudios/` con formato: `YYYY-MM-DD_SesionNN_Tema.docx`
- Los documentos se generan con el script `docs/.tools/generar-doc.mjs` (Node.js + libreria docx)
- El dashboard (`src/ApiGateway/wwwroot/index.html`) se actualiza para visualizar cada concepto nuevo
- Los documentos deben ser MUY didacticos: analogias, tablas paso a paso, diagramas, vocabulario del usuario
- Incluir siempre: resumen de lo aprendido, lo que quedo pendiente, y el siguiente tema del roadmap

### Preferencias del Usuario
- Es backend developer, aprende mejor VISUALMENTE
- Prefiere probar las cosas el mismo (Postman, browser, dashboard) en vez de ver outputs de curl
- Las explicaciones deben ir de lo simple a lo tecnico (primero "el guardia del edificio", luego "reverse proxy")
- Swagger debe estar disponible y multi-version para explorar los endpoints interactivamente
- Cada sesion se cierra con un documento Word resumen

### Historial de Sesiones
| Sesion | Fecha | Temas | Documento |
|---|---|---|---|
| #1 | 2026-02-19 | API Gateway, YARP, Clusters, Routes, Transforms, Remainder | `2026-02-19_Sesion01_API-Gateway-YARP.docx` |

### Pendiente para Proxima Sesion
- Profundizar versionamiento de API (Asp.Versioning, [ApiVersion], como decide a cual controlador ir)
- Luego continuar con Resiliencia (Polly)
