# AWI 2.0 — Backend Inteligente de Darwin Quevedo

Servicio Node.js / Express para **AWI 2.0**, el asesor conversacional inteligente de [`darwinquevedo.com`](https://darwinquevedo.com), actualizado con **Gemini 2.5 Flash** (`@google/genai` v1) y la base de conocimiento verificada **Edición 2027**.

## Novedades de AWI 2.0
- **SDK `@google/genai` v1 corregido y `gemini-2.5-flash`:** reemplaza la llamada rota `getGenerativeModel("gemini-1.5-flash")` y elimina la dependencia inexistente `dotenvx` que impedía `npm install`.
- **Catálogo Maestro 2027 (`catalog-2027.json` y `knowledge.md`):**
  - **39 programas de formación** (20 Corporativos In-Company, 4 formatos de Conferencias, 7 programas Academia DQ 2027 y 8 cursos disponibles hoy en Udemy con enlaces directos).
  - **11 kits profesionales descargables** (USD 27 – USD 97) + **Paquete Trilogía Esencial** (USD 97) con enlaces directos a `/recursos/` y Hotmart.
  - **3 libros en Amazon** (*IndelegAble IA*, *ConfIAble* y *VerificAble*).
  - **10 líneas de servicio** (5 principales + 5 Nuevos Servicios 2027), **Soluciones Antifraude (`/fraude/`)**, **Canal de Telegram (`/canal-telegram/`)**, autodiagnósticos gratuitos y **verificación de certificados**.
- **Conciencia contextual por página (`page`, `pageTitle`) e historial multiturno (`history`).**
- **Salida estructurada JSON sanitizada + compatibilidad retroactiva:** devuelve `html`, `suggestions`, `action` (`none` | `start_booking` | `verify_certificate`) y `reply` con marcadores `[LINK:...]` / `[BTN:...]` para clientes legacy.
- **Respaldo semántico local 2027 (`answerFromCatalog`):** garantiza respuestas precisas en `<10ms` incluso si `GEMINI_API_KEY` no está configurada o hay intermitencia externa.

## Instalación y pruebas

```bash
cp .env.example .env
npm install
npm test
npm start
```

## Endpoints
- `GET /api/health` — Estado del servicio, modelo activo y versión del catálogo.
- `GET /api/catalog` — Inventario estructurado 2027 completo en JSON.
- `POST /api/chat` — Conversación contextual (`{ message, history, page, pageTitle }`) o captura de cotización (`{ quoteLead, page }`).
