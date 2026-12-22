# MotoLog — Esquema de Base de Datos

## Tecnología

- **Motor:** PostgreSQL (NeonDB)
- **ORM (planeado):** Entity Framework Core (ASP.NET)

---

## Script SQL

```sql
-- ============================================
-- MotoLog - Esquema completo de base de datos
-- PostgreSQL
-- ============================================

-- -------------------------------------------
-- 1. Motocicletas
-- -------------------------------------------
CREATE TABLE motorcycles (
    plate       VARCHAR(20) PRIMARY KEY,
    brand       VARCHAR(100) NOT NULL,
    model       VARCHAR(100) NOT NULL,
    color       VARCHAR(50),
    photo_url   TEXT,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    archived_at TIMESTAMPTZ,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- -------------------------------------------
-- 2. SOAT
-- -------------------------------------------
CREATE TABLE soat_records (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    motorcycle_plate VARCHAR(20) NOT NULL REFERENCES motorcycles(plate) ON DELETE CASCADE,
    issue_date       DATE NOT NULL,
    expiry_date      DATE NOT NULL,
    file_name        VARCHAR(255),
    file_url         TEXT,
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_soat_plate ON soat_records(motorcycle_plate);

-- -------------------------------------------
-- 3. Revisión Técnico-Mecánica
-- -------------------------------------------
CREATE TABLE technical_review_records (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    motorcycle_plate VARCHAR(20) NOT NULL REFERENCES motorcycles(plate) ON DELETE CASCADE,
    review_date      DATE NOT NULL,
    next_review_date DATE NOT NULL,
    file_name        VARCHAR(255),
    file_url         TEXT,
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tm_plate ON technical_review_records(motorcycle_plate);

-- -------------------------------------------
-- 4. Mantenimiento
-- -------------------------------------------
CREATE TABLE maintenance_records (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    motorcycle_plate        VARCHAR(20) NOT NULL REFERENCES motorcycles(plate) ON DELETE CASCADE,
    maintenance_type        VARCHAR(100) NOT NULL,
    description             TEXT,
    mileage                 INTEGER,
    maintenance_date        DATE NOT NULL,
    next_maintenance_mileage INTEGER,
    next_maintenance_date   DATE,
    next_maintenance_completed BOOLEAN DEFAULT FALSE,
    cost                    NUMERIC(10,2),
    file_name               VARCHAR(255),
    file_url                TEXT,
    created_at              TIMESTAMPTZ DEFAULT NOW(),
    updated_at              TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_maintenance_plate ON maintenance_records(motorcycle_plate);
CREATE INDEX idx_maintenance_type ON maintenance_records(maintenance_type);
```

---

## Decisiones de diseño

| Aspecto | Opción elegida | Motivo |
|---|---|---|
| **IDs** | `UUID` con `gen_random_uuid()` | Seguro para APIs públicas, evita enumeración de recursos |
| **Clave foránea** | `motorcycle_plate VARCHAR(20)` tipo texto (misma PK) | La placa es el identificador natural de la moto |
| **Borrado en cascada** | `ON DELETE CASCADE` en todas las FK | Si se elimina una moto, se eliminan automáticamente todos sus registros asociados |
| **Archivos (fotos/adjuntos)** | `file_url TEXT` almacena la ruta/URL | Más eficiente que base64 en DB. El archivo físico va en disco/S3/Blob |
| **Timestamps** | `created_at` y `updated_at` con `DEFAULT NOW()` | Trazabilidad de cambios. `updated_at` se actualiza desde el backend o trigger |
| **Índices** | Índices sobre `motorcycle_plate` en cada tabla hija | Optimiza la consulta más frecuente: "tráeme todo lo de esta moto" |
| **Nulos permitidos** | `color`, `photo_url`, `file_url`, `description`, `mileage`, `cost`, etc. son opcionales | Coincide con el frontend donde estos campos no son obligatorios |

---

## Preguntas pendientes

| Pregunta | Opciones |
|---|---|
| **¿Dónde se almacenan los archivos?** | Sistema de archivos local / AWS S3 / Cloudinary / Azure Blob Storage |
| **¿`updated_at` se maneja con trigger o desde ASP.NET?** | Trigger en DB / Intercepción en EF Core / Manual en cada endpoint |
| **¿Asociar motos a usuarios desde el inicio?** | Si → agregar `user_id` a `motorcycles` desde ahora / No → se agrega después con JWT |

---

## Mapeo Frontend ↔ Base de Datos

### Motorcycles

| Frontend (camelCase) | Base de Datos (snake_case) | Tipo |
|---|---|---|
| `plate` | `plate` | `VARCHAR(20) PK` |
| `brand` | `brand` | `VARCHAR(100)` |
| `model` | `model` | `VARCHAR(100)` |
| `color` | `color` | `VARCHAR(50)` |
| `photoData` (base64) | `photo_url` (URL/ruta) | `TEXT` |
| `isArchived` | `is_archived` | `BOOLEAN NOT NULL DEFAULT FALSE` |
| `archivedAt` | `archived_at` | `TIMESTAMPTZ NULL` |

### SOAT Records

| Frontend | Base de Datos | Tipo |
|---|---|---|
| `id` | `id` | `UUID PK` |
| `motorcyclePlate` | `motorcycle_plate` | `VARCHAR(20) FK` |
| `issueDate` | `issue_date` | `DATE` |
| `expiryDate` | `expiry_date` | `DATE` |
| `fileName` | `file_name` | `VARCHAR(255)` |
| `fileData` (base64) → `fileUrl` | `file_url` | `TEXT` |

### Technical Review Records

| Frontend | Base de Datos | Tipo |
|---|---|---|
| `id` | `id` | `UUID PK` |
| `motorcyclePlate` | `motorcycle_plate` | `VARCHAR(20) FK` |
| `reviewDate` | `review_date` | `DATE` |
| `nextReviewDate` | `next_review_date` | `DATE` |
| `fileName` | `file_name` | `VARCHAR(255)` |
| `fileData` (base64) → `fileUrl` | `file_url` | `TEXT` |

### Maintenance Records

| Frontend | Base de Datos | Tipo |
|---|---|---|
| `id` | `id` | `UUID PK` |
| `motorcyclePlate` | `motorcycle_plate` | `VARCHAR(20) FK` |
| `maintenanceType` | `maintenance_type` | `VARCHAR(100)` |
| `description` | `description` | `TEXT` |
| `mileage` | `mileage` | `INTEGER` |
| `maintenanceDate` | `maintenance_date` | `DATE` |
| `nextMaintenanceMileage` | `next_maintenance_mileage` | `INTEGER` |
| `nextMaintenanceDate` | `next_maintenance_date` | `DATE` |
| `nextMaintenanceCompleted` | `next_maintenance_completed` | `BOOLEAN` |
| `cost` | `cost` | `NUMERIC(10,2)` |
| `fileName` | `file_name` | `VARCHAR(255)` |
| `fileData` (base64) → `fileUrl` | `file_url` | `TEXT` |
