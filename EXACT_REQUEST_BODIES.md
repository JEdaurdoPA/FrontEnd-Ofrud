# 📤 BODIES EXACTOS para Postman - oFraud API

**⚠️ IMPORTANTE: Estos son los bodies EXACTOS según los DTOs del backend**

Base URL: `http://localhost:3000`

---

## 🔐 AUTH

### POST /auth/login
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

### GET /auth/profile
**No requiere body**

### POST /auth/refresh
```json
{
  "refreshToken": "tu_refresh_token_aqui"
}
```

### POST /auth/logout 🔒
```json
{
  "refreshToken": "tu_refresh_token_aqui"
}
```

**Reglas:**
- Requiere estar autenticado (enviar access token en header)
- El refresh token será revocado en la base de datos
- No podrás usar ese refresh token nuevamente

---

## 👥 USERS

### POST /users (Registro - Campos Obligatorios)
```json
{
  "email": "john@example.com",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "password": "Password123"
}
```

### POST /users (Registro - Con campos opcionales)
```json
{
  "email": "john@example.com",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "password": "Password123",
  "phoneNumber": "+1234567890",
  "role": "user"
}
```

**Reglas de validación:**
- `email`: Email válido
- `username`: 3-30 caracteres, solo letras, números, puntos, guiones y guiones bajos
- `firstName`: Requerido, string no vacío
- `lastName`: Requerido, string no vacío
- `password`: Mínimo 8 caracteres, debe incluir al menos una letra y un número
- `phoneNumber`: Opcional, mínimo 7 dígitos, puede incluir +, espacios y guiones
- `role`: Opcional, valores: "user" o "admin"

### PATCH /users/me 🔒
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "username": "johnsmith"
}
```

**Campos opcionales (envía solo los que quieras actualizar):**
```json
{
  "firstName": "John"
}
```

```json
{
  "phoneNumber": "+9876543210"
}
```

### PATCH /users/me/password 🔒
```json
{
  "currentPassword": "Password123",
  "newPassword": "NewPassword456"
}
```

**Reglas:**
- `currentPassword`: Requerido
- `newPassword`: Mínimo 8 caracteres

---

## 📝 REPORTS

### GET /reports
**No requiere body** (usa query parameters en URL)

Ejemplos de URL:
```
GET /reports
GET /reports?page=1&limit=10
GET /reports?category=phishing
```

### GET /reports/{id}
**No requiere body**

Ejemplo: `GET /reports/1`

### POST /reports (Crear reporte) 🔒

**⚠️ IMPORTANTE: El campo se llama `incidentUrl` NO `url`**
**⚠️ IMPORTANTE: `media` es OBLIGATORIO (mínimo 1 item, máximo 5)**

```json
{
  "categoryId": 1,
  "description": "Este sitio promete ganancias falsas y solicita datos bancarios",
  "incidentUrl": "https://scam-site.com",
  "media": [
    {
      "fileUrl": "https://example.com/screenshot1.png",
      "mediaType": "image",
      "position": 1
    }
  ]
}
```

**Con título (opcional):**
```json
{
  "categoryId": 1,
  "title": "Sitio de phishing bancario",
  "description": "Página que simula ser mi banco y solicita credenciales",
  "incidentUrl": "https://fake-bank.com/login",
  "media": [
    {
      "fileUrl": "https://i.imgur.com/screenshot1.png",
      "mediaType": "image",
      "position": 1
    }
  ]
}
```

**Con múltiples media:**
```json
{
  "categoryId": 1,
  "title": "Sitio fraudulento completo",
  "description": "Sitio que roba información personal y bancaria",
  "incidentUrl": "https://scam-site.com",
  "isAnonymous": false,
  "publisherHost": "scam-site.com",
  "media": [
    {
      "fileUrl": "https://i.imgur.com/screenshot1.png",
      "mediaType": "image",
      "position": 1
    },
    {
      "fileUrl": "https://i.imgur.com/screenshot2.png",
      "mediaType": "image",
      "position": 2
    },
    {
      "fileUrl": "https://youtube.com/watch?v=example",
      "mediaType": "video",
      "position": 3
    }
  ]
}
```

**Campos:**
- `categoryId` (number, requerido): ID de la categoría
- `title` (string, opcional): Máximo 180 caracteres
- `description` (string, requerido): Descripción del fraude
- `incidentUrl` (string, requerido): URL del sitio fraudulento
- `isAnonymous` (boolean, opcional): Default false
- `publisherHost` (string, opcional): Máximo 255 caracteres
- `media` (array, requerido): Mínimo 1, máximo 5 elementos
  - `fileUrl` (string, requerido): URL del archivo
  - `mediaType` (string, requerido): "image" o "video"
  - `position` (number, opcional): 1-5

### PATCH /reports/{id} 🔒
**NO HAY DTO PARA UPDATE - Revisar backend**

### DELETE /reports/{id} 🔒
**No requiere body**

Ejemplo: `DELETE /reports/5`

### GET /reports/mine 🔒
**No requiere body** (usa query parameters)

Ejemplos:
```
GET /reports/mine
GET /reports/mine?page=1&limit=10
GET /reports/mine?status=pending
```

### POST /reports/moderate (Moderar) 🔒 Admin

**Aprobar:**
```json
{
  "action": "approve",
  "reportId": 5
}
```

**Aprobar con nota:**
```json
{
  "action": "approve",
  "reportId": 5,
  "note": "Reporte válido y bien documentado"
}
```

**Rechazar:**
```json
{
  "action": "reject",
  "reportId": 5,
  "rejectionReasonText": "No hay suficiente evidencia"
}
```

**Rechazar con todos los campos opcionales:**
```json
{
  "action": "reject",
  "reportId": 5,
  "revisionId": 1,
  "rejectionReasonId": 1,
  "rejectionReasonCode": "insufficient",
  "rejectionReasonText": "Información incompleta",
  "note": "Se requiere más detalle"
}
```

**Campos:**
- `action` (string, requerido): "approve" o "reject"
- `reportId` (number, requerido): ID del reporte
- `revisionId` (number, opcional)
- `rejectionReasonId` (number, opcional)
- `rejectionReasonCode` (string, opcional): Máximo 50 caracteres
- `rejectionReasonText` (string, opcional): Máximo 255 caracteres
- `note` (string, opcional): Máximo 255 caracteres

### GET /reports/{id}/comments
**No requiere body** (usa query parameters)

Ejemplo: `GET /reports/1/comments?page=1&limit=20`

### POST /reports/{id}/comments 🔒
```json
{
  "content": "Gracias por reportar este sitio fraudulento"
}
```

**Con respuesta a otro comentario:**
```json
{
  "content": "Totalmente de acuerdo con tu punto",
  "parentCommentId": 5
}
```

**Reglas:**
- `content` (string, requerido): Máximo 2000 caracteres
- `parentCommentId` (number, opcional): ID del comentario padre

### PATCH /reports/{id}/comments/{commentId} 🔒
**NO HAY DTO PARA UPDATE - Revisar backend**

### DELETE /reports/{id}/comments/{commentId} 🔒
**No requiere body**

Ejemplo: `DELETE /reports/1/comments/3`

### POST /reports/{id}/ratings 🔒
```json
{
  "score": 5
}
```

**Con comentario:**
```json
{
  "score": 4,
  "comment": "Muy buen reporte, información útil"
}
```

**Reglas:**
- `score` (number, requerido): Valores permitidos: 1, 2, 3, 4, 5
- `comment` (string, opcional): Máximo 500 caracteres

### PATCH /reports/{id}/ratings/{ratingId} 🔒
**NO HAY DTO PARA UPDATE - Revisar backend**

### DELETE /reports/{id}/ratings/{ratingId} 🔒
**No requiere body**

Ejemplo: `DELETE /reports/1/ratings/2`

### POST /reports/{id}/flags 🔒

**⚠️ IMPORTANTE: El campo se llama `reasonCode` NO `reason`**

```json
{
  "reasonCode": "spam"
}
```

**Con detalles:**
```json
{
  "reasonCode": "abuse",
  "details": "Este reporte contiene lenguaje ofensivo y no aporta información útil"
}
```

**Valores permitidos para `reasonCode`:**
- "spam"
- "abuse"
- "copyright"
- "other"

**Reglas:**
- `reasonCode` (string, requerido): Uno de los valores de arriba
- `details` (string, opcional): Máximo 2000 caracteres

---

## 👨‍💼 ADMIN

### GET /admin/metrics/overview 🔒
**No requiere body**

### GET /admin/metrics/top-categories 🔒
**No requiere body** (usa query parameters)

Ejemplo: `GET /admin/metrics/top-categories?limit=5`

### GET /admin/metrics/top-hosts 🔒
**No requiere body** (usa query parameters)

Ejemplo: `GET /admin/metrics/top-hosts?limit=10`

### GET /admin/reports 🔒
**No requiere body** (usa query parameters)

Ejemplo: `GET /admin/reports?page=1&limit=20&status=pending`

### GET /admin/report-flags 🔒
**No requiere body** (usa query parameters)

Ejemplo: `GET /admin/report-flags?page=1&limit=20&status=pending`

### PATCH /admin/report-flags/{id} 🔒

**⚠️ IMPORTANTE: El campo se llama `status` y NO `action`**

**Validar:**
```json
{
  "status": "validated"
}
```

**Descartar:**
```json
{
  "status": "dismissed"
}
```

**Valores permitidos:**
- "validated"
- "dismissed"

### GET /admin/categories 🔒
**No requiere body**

### POST /admin/categories 🔒
```json
{
  "name": "Criptomonedas",
  "slug": "crypto-scam"
}
```

**Con todos los campos:**
```json
{
  "name": "Robo de Identidad",
  "slug": "identity-theft",
  "description": "Casos de suplantación de identidad y robo de datos personales",
  "is_active": true
}
```

**Reglas:**
- `name` (string, requerido): Máximo 120 caracteres
- `slug` (string, requerido): Máximo 140 caracteres
- `description` (string, opcional)
- `is_active` (boolean, opcional): Default true

### PUT /admin/categories/{id} 🔒
```json
{
  "name": "Criptomonedas Fraudulentas"
}
```

**Actualizar múltiples campos:**
```json
{
  "name": "Criptomonedas Fraudulentas",
  "slug": "crypto-fraud",
  "description": "Estafas con criptomonedas, NFTs y esquemas piramidales",
  "is_active": true,
  "reports_count": 50,
  "search_count": 200
}
```

**Campos (todos opcionales):**
- `name` (string): Máximo 120 caracteres
- `slug` (string): Máximo 140 caracteres
- `description` (string)
- `is_active` (boolean)
- `reports_count` (number): Mínimo 0
- `search_count` (number): Mínimo 0

### POST /admin/users/{id}/block 🔒
```json
{
  "reason": "Spam repetido y contenido inapropiado"
}
```

**Sin razón (opcional):**
```json
{}
```

**Reglas:**
- `reason` (string, opcional): Máximo 255 caracteres

### DELETE /admin/users/{id}/block 🔒
**No requiere body**

Ejemplo: `DELETE /admin/users/5/block`

### DELETE /admin/reports/{id} 🔒
**No requiere body**

Ejemplo: `DELETE /admin/reports/10`

---

## 📊 INSIGHTS

### GET /insights/fraud-stats
**No requiere body**

### GET /insights/top-hosts
**No requiere body** (usa query parameters)

Ejemplos:
```
GET /insights/top-hosts
GET /insights/top-hosts?period=weekly&limit=10
GET /insights/top-hosts?period=monthly&limit=5
```

**Query parameters:**
- `period`: "weekly" o "monthly"
- `limit`: Número (máximo 50)

### GET /insights/top-categories
**No requiere body** (usa query parameters)

Ejemplo: `GET /insights/top-categories?limit=10`

### GET /insights/educational
**No requiere body**

### GET /insights/educational/{topic}
**No requiere body**

**Topics disponibles:**
- phishing
- what-to-do
- preventive-tips
- identity-theft
- detection-time

Ejemplo: `GET /insights/educational/phishing`

---

## 🗂️ CATEGORIES

### GET /categories
**No requiere body**

---

## 📝 HEADERS

### Sin autenticación:
```
Content-Type: application/json
```

### Con autenticación 🔒:
```
Content-Type: application/json
Authorization: Bearer {tu_access_token}
```

### GET con autenticación:
```
Authorization: Bearer {tu_access_token}
```

---

## 🚨 ERRORES COMUNES Y SOLUCIONES

### 1. "property url should not exist"
❌ Incorrecto:
```json
{
  "url": "https://..."
}
```

✅ Correcto:
```json
{
  "incidentUrl": "https://..."
}
```

### 2. "media must contain at least 1 elements"
❌ Incorrecto:
```json
{
  "categoryId": 1,
  "description": "...",
  "incidentUrl": "https://..."
}
```

✅ Correcto:
```json
{
  "categoryId": 1,
  "description": "...",
  "incidentUrl": "https://...",
  "media": [
    {
      "fileUrl": "https://example.com/image.png",
      "mediaType": "image"
    }
  ]
}
```

### 3. "property reason should not exist"
❌ Incorrecto (al crear flag):
```json
{
  "reason": "spam"
}
```

✅ Correcto:
```json
{
  "reasonCode": "spam"
}
```

### 4. "property action should not exist"
❌ Incorrecto (al resolver flag):
```json
{
  "action": "validate"
}
```

✅ Correcto:
```json
{
  "status": "validated"
}
```

### 5. "property firstName should not exist"
❌ Incorrecto (nombres de campos):
```json
{
  "first_name": "John",
  "last_name": "Doe"
}
```

✅ Correcto (camelCase):
```json
{
  "firstName": "John",
  "lastName": "Doe"
}
```

---

## ✅ CHECKLIST PARA CREAR REPORTE

1. ✅ Usar `incidentUrl` NO `url`
2. ✅ Incluir array `media` con al menos 1 elemento
3. ✅ Cada media debe tener `fileUrl` y `mediaType`
4. ✅ `mediaType` solo puede ser "image" o "video"
5. ✅ `categoryId` debe ser un número válido
6. ✅ Incluir token de autenticación en el header

---

## 🎯 ORDEN RECOMENDADO PARA PROBAR

1. **POST /auth/login** → Obtén access token
2. **GET /auth/profile** → Verifica autenticación
3. **GET /categories** → Obtén IDs de categorías
4. **POST /reports** → Crea un reporte (usa categoryId del paso 3)
5. **GET /reports** → Ve el feed
6. **POST /reports/{id}/comments** → Comenta
7. **POST /reports/{id}/ratings** → Califica
8. **POST /reports/moderate** → Aprueba (si eres admin)
9. **GET /admin/metrics/overview** → Ve métricas (admin)

---

**Actualizado con DTOs exactos del backend - v1.0**
