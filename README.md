# oFraud Admin Dashboard

Panel de moderación y métricas para la plataforma oFraud. Este frontend en React consume la API expuesta en `Documents/oFraudClean`.

## Requisitos

- Node.js 18 o superior
- Backend `oFraudClean` ejecutándose en `http://localhost:3000`
- Base de datos MySQL configurada según el README del backend

## Configuración rápida

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Crea el archivo `.env` en la raíz del proyecto:
   ```bash
   VITE_API_BASE_URL=http://localhost:3000
   ```
3. Ejecuta el entorno de desarrollo:
   ```bash
   npm run dev
   ```
4. Accede a `http://localhost:5173` y autentícate con un usuario administrador.

## Flujo para subir multimedia

1. Sube imágenes o videos con `POST /files/upload` enviando `FormData` con la clave `file`.
2. La API devuelve:
   ```jsonc
   {
     "filename": "uuid-1737323899.png",
     "path": "http://localhost:3000/public/uploads/uuid-1737323899.png"
   }
   ```
3. Usa el campo `path` en el array `media` al crear o editar un reporte:
   ```jsonc
   {
     "categoryId": 1,
     "description": "Descripción",
     "incidentUrl": "https://sitio.ejemplo",
     "media": [
       {
         "fileUrl": "http://localhost:3000/public/uploads/uuid-1737323899.png",
         "mediaType": "image",
         "position": 1
       }
     ]
   }
   ```
4. La primera media (`position = 1`) se mostrará como miniatura en `/admin/reports`.

## Scripts disponibles

- `npm run dev` — entorno de desarrollo
- `npm run build` — genera el build optimizado
- `npm run preview` — sirve el build generado

## Buenas prácticas

- Ejecuta `npm run build` antes de entregar o desplegar.
- Ajusta la lista de orígenes permitidos en `src/main.ts` del backend si usas URLs distintas.
- Mantén persistente la carpeta `public/uploads` o conecta un almacenamiento externo en producción.

## Página de auditoría

La vista de auditoría está disponible solo para usuarios con rol `superadmin`.

1. Inicia sesión con un superadministrador.
2. Accede a la sección **Auditoría de acciones administrativas** desde el menú.
3. Usa los filtros (acción, objetivo, rango de fechas) y revisa los detalles expandibles en la tabla.
4. Los valores mostrados corresponden a los `actionType` documentados en el backend (`login`, `approve_report`, `delete_report`, etc.).

---

Para dudas adicionales revisa el README del backend o la documentación Swagger en `http://localhost:3000/docs`.
