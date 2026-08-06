# Agregar `nextMaintenanceDate` al backend — Guía paso a paso

Esta guía documenta cada paso necesario para que el nuevo campo `nextMaintenanceDate` (Próximo control por fecha) del módulo de mantenimiento funcione de extremo a extremo: base de datos → backend → frontend.

El frontend ya envía `nextMaintenanceDate` en el `FormData`. Falta que el backend lo reciba, lo persista y lo devuelva.

---

## 1. Backend (ASP.NET) — Actualizar el modelo

### 1.1. Entidad `MaintenanceRecord`

Agregá la nueva propiedad a la entidad:

```csharp
// Models/MaintenanceRecord.cs
public class MaintenanceRecord
{
    // … resto de propiedades …
    public int? NextMaintenanceMileage { get; set; }
    public DateTime? NextMaintenanceDate { get; set; }       // ← nuevo
    public bool NextMaintenanceCompleted { get; set; }
    // …
}
```

---

## 2. Base de datos — Generar y aplicar migración

Con el modelo actualizado, generá la migración y aplicala.

### 2.1. Generar migración

```bash
dotnet ef migrations add AddNextMaintenanceDateToMaintenanceRecords
```

Esto crea un archivo de migración en `Migrations/` con el `ALTER TABLE` correspondiente.

### 2.2. Aplicar migración

```bash
dotnet ef database update
```

**Nota:** si usás NeonDB o tu entorno de producción no permite comandos directos, generá el script SQL desde la migración y ejecutalo manualmente:

```bash
dotnet ef migrations script -o migrate-next-maintenance-date.sql
```

### 2.3. Columna resultante

| Columna | Tipo | Nullable |
|---|---|---|
| `next_maintenance_mileage` | `INTEGER` | Sí |
| `next_maintenance_date` | `DATE` | Sí |

---

## 3. Backend — Actualizar DTOs

### 3.1. DTO de creación / actualización

```csharp
// DTOs/MaintenanceRecordDto.cs
public class CreateMaintenanceRecordDto
{
    // … resto de campos …
    public int? NextMaintenanceMileage { get; set; }
    public DateTime? NextMaintenanceDate { get; set; }       // ← nuevo
    public bool NextMaintenanceCompleted { get; set; }
    // …
}

public class UpdateMaintenanceRecordDto : CreateMaintenanceRecordDto
{
    public bool RemoveFile { get; set; }
}
```

### 3.2. DTO de respuesta

```csharp
// DTOs/MaintenanceRecordResponseDto.cs
public class MaintenanceRecordResponseDto
{
    // … resto de campos …
    public int? NextMaintenanceMileage { get; set; }
    public DateTime? NextMaintenanceDate { get; set; }       // ← nuevo
    public bool NextMaintenanceCompleted { get; set; }
    // …
}
```

---

## 4. Backend — Actualizar el controlador

### 4.1. `POST /api/maintenance` (crear)

En el método `Create`, leer el campo desde `FormCollection` o el binding del DTO:

```csharp
// Controllers/MaintenanceController.cs — POST
[HttpPost]
public async Task<IActionResult> Create([FromForm] CreateMaintenanceRecordDto dto, IFormFile file)
{
    var record = new MaintenanceRecord
    {
        // … mapeo de campos …
        NextMaintenanceMileage = dto.NextMaintenanceMileage,
        NextMaintenanceDate = dto.NextMaintenanceDate,   // ← nuevo
        NextMaintenanceCompleted = dto.NextMaintenanceCompleted,
        // …
    };

    if (file != null) { /* guardar archivo */ }

    _context.MaintenanceRecords.Add(record);
    await _context.SaveChangesAsync();

    return Ok(MapToResponse(record));
}
```

### 4.2. `POST /api/maintenance/{id}` (actualizar)

Igual que crear, pero con `RemoveFile`:

```csharp
// Controllers/MaintenanceController.cs — POST update
[HttpPost("{id}")]
public async Task<IActionResult> Update(Guid id, [FromForm] UpdateMaintenanceRecordDto dto, IFormFile file)
{
    var record = await _context.MaintenanceRecords.FindAsync(id);
    if (record == null) return NotFound();

    // … mapeo de campos …
    record.NextMaintenanceMileage = dto.NextMaintenanceMileage;
    record.NextMaintenanceDate = dto.NextMaintenanceDate;   // ← nuevo
    record.NextMaintenanceCompleted = dto.NextMaintenanceCompleted;
    // …

    if (dto.RemoveFile) { /* eliminar archivo */ }
    if (file != null)    { /* guardar nuevo archivo */ }

    await _context.SaveChangesAsync();
    return Ok(MapToResponse(record));
}
```

### 4.3. Método de mapeo a DTO de respuesta

```csharp
private MaintenanceRecordResponseDto MapToResponse(MaintenanceRecord entity)
{
    return new MaintenanceRecordResponseDto
    {
        // … resto de campos …
        NextMaintenanceMileage = entity.NextMaintenanceMileage,
        NextMaintenanceDate = entity.NextMaintenanceDate,     // ← nuevo
        NextMaintenanceCompleted = entity.NextMaintenanceCompleted,
        // …
    };
}
```

---

## 5. Backend — Configuración de EF Core (si aplica)

Si usás Fluent API en lugar de Data Annotations:

```csharp
// Data/AppDbContext.cs — OnModelCreating
modelBuilder.Entity<MaintenanceRecord>(entity =>
{
    // … resto de configuraciones …
    entity.Property(e => e.NextMaintenanceMileage).IsRequired(false);
    entity.Property(e => e.NextMaintenanceDate).IsRequired(false);   // ← nuevo
});
```

---

## 6. Verificación del contrato API

Después de aplicar los cambios, la respuesta del backend debería incluir el nuevo campo:

```json
{
  "id": "a1b2c3d4-...",
  "motorcyclePlate": "ABC123",
  "maintenanceType": "Cambio de Aceite",
  "mileage": 15000,
  "maintenanceDate": "2026-08-01",
  "nextMaintenanceMileage": 20000,
  "nextMaintenanceDate": "2026-12-15",
  "nextMaintenanceCompleted": false,
  "cost": 95.00,
  "fileName": "factura.pdf",
  "fileUrl": "https://..."
}
```

---

## 7. Lo que ya está listo en el frontend

El frontend ya envía y consume este campo sin necesidad de más cambios:

| Archivo | Cambio ya aplicado |
|---|---|
| `src/components/Maintenance/MaintenanceForm.js` | Campo `Próximo control (fecha)` con `DateInput`, estado, envío, resumen rápido y checkbox habilitado con OR (km o fecha). |
| `src/services/maintenance.js` | `nextMaintenanceDate` se agrega al `FormData` tanto en `create` como en `update`. |
| `src/components/Maintenance/MaintenanceHistory.js` | Muestra fila `Próx. fecha` en las cards. El chip de `Próximo control` aparece si hay km o fecha. El estado `Pendiente/Realizado` se muestra si hay cualquiera de los dos. |
| `src/components/Home.js` | El calendario del dashboard incluye las fechas de próximo control como eventos tipo `Mantenimiento` con título `Próximo: [tipo]`. |

---

## 8. Orden recomendado de despliegue

1. Mergear el cambio del modelo C# y generar la migración.
2. Aplicar la migración en la base de datos:
   ```bash
   dotnet ef database update
   ```
   O, si el entorno de producción no permite comandos directos:
   ```bash
   dotnet ef migrations script -o migrate-next-maintenance-date.sql
   ```
   y ejecutar ese `.sql` manualmente contra la base de datos de producción.
3. Desplegar el backend con los cambios en modelo, DTOs y controlador.
4. Desplegar el frontend (ya incluye los cambios).
5. Probar el flujo completo: crear un mantenimiento con fecha próxima, verificar que aparece en el historial y en el calendario del dashboard.
