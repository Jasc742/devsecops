# Orden maestra para Antigravity: proyecto comparativo de Seguridad Informática

## 0. Rol y objetivo

Actúa como arquitecto de software, desarrollador full-stack, especialista en seguridad de aplicaciones y DevSecOps. Construye un repositorio académico, autocontenido y ejecutable únicamente en un laboratorio local mediante Docker Compose. El proyecto debe comparar dos versiones de la misma aplicación:

1. **Versión 1 (`v1-insecure`)**: funcional, deliberadamente insegura y sin un proceso DevSecOps.
2. **Versión 2 (`v2-secure`)**: misma funcionalidad y experiencia general, pero corregida, refactorizada y construida con prácticas de Secure SDLC/DevSecOps.

No desplegar en Internet. No usar datos reales. Incluir advertencias visibles de laboratorio. Las vulnerabilidades solo deben ser demostrables contra la propia aplicación y datos ficticios. No incorporar funciones de acceso al sistema operativo, ejecución de comandos, malware, persistencia, escaneo de terceros ni mecanismos que faciliten dañar otros sistemas.

---

## 1. Contexto elegido

### Nombre
**EvidenciaSegura — Gestor académico de evidencias**

### Problema que resuelve
Una aplicación pequeña para que estudiantes registren evidencias de trabajos académicos y adjunten un archivo. Un usuario inicia sesión y administra únicamente sus propias evidencias. Un administrador puede consultar y moderar todos los registros.

### Justificación académica
Este contexto es suficientemente pequeño para terminarlo y documentarlo, pero permite probar autenticación, autorización, CRUD, validación, carga de archivos, protección de datos, sesiones, registro de eventos, manejo de errores, dependencias y controles del pipeline.

### Alcance funcional mínimo
- Inicio y cierre de sesión.
- Dos roles: `student` y `admin`.
- Listado y búsqueda simple de evidencias.
- Creación de evidencia mediante `POST`.
- Consulta individual mediante `GET`.
- Actualización mediante `PUT` o `PATCH`.
- Eliminación mediante `DELETE`.
- Subida y descarga controlada de un archivo por evidencia.
- Página de perfil básica.
- Panel administrativo mínimo para listar usuarios y evidencias; no añadir más módulos.

### Entidad principal
`Evidence`:
- `id`
- `title`
- `description`
- `course`
- `status` (`draft`, `submitted`)
- `owner_id`
- `stored_filename`
- `original_filename`
- `mime_type`
- `size_bytes`
- `created_at`
- `updated_at`

---

## 2. Stack obligatorio y estructura

### Stack
- Node.js LTS + TypeScript.
- Express.
- Vistas server-side con EJS y CSS sencillo; evitar un frontend SPA.
- PostgreSQL.
- Prisma ORM en la versión segura. La versión insegura puede usar consultas SQL sin parametrizar solamente en puntos explícitamente documentados para la demostración académica.
- Docker y Docker Compose.
- Jest + Supertest para pruebas.
- GitHub Actions para CI de la versión segura.

### Motivo del stack
Mantiene el proyecto pequeño, facilita mostrar métodos HTTP, permite comparar consultas inseguras frente a ORM/parametrización, y soporta herramientas de análisis estático, dependencias, secretos, contenedores y pruebas dinámicas.

### Estructura esperada
```text
/
├── README.md
├── SECURITY.md
├── LICENSE
├── docker-compose.yml
├── .env.example
├── docs/
│   ├── architecture/
│   ├── evidence/
│   ├── threat-model.md
│   ├── risk-register.md
│   ├── test-plan.md
│   ├── report-outline.md
│   └── traceability-matrix.md
├── v1-insecure/
│   ├── src/
│   ├── tests/
│   ├── Dockerfile
│   └── README.md
├── v2-secure/
│   ├── src/
│   ├── tests/
│   ├── Dockerfile
│   └── README.md
├── scripts/
│   ├── seed-lab-data.*
│   └── collect-evidence.*
└── .github/workflows/
    └── secure-ci.yml
```

Crear además etiquetas o ramas comparables: `v1-insecure` y `v2-secure`. Preferir un mismo repositorio con dos carpetas para que el docente pueda revisar la diferencia sin cambiar de rama; usar tags `v1.0-insecure` y `v2.0-secure` al final.

---

## 3. Criterio de OWASP y del sílabo

No intentar implementar las diez categorías completas. Seleccionar un conjunto pequeño, observable y trazable. Mapear cada hallazgo a **OWASP Top 10:2025**, CWE cuando sea posible, y un requisito aplicable de **OWASP ASVS 5.0.0**. Tratar OWASP Top 10 como marco de concientización y ASVS como lista verificable de controles.

El proyecto debe cubrir principalmente:
- A01 Broken Access Control.
- A02 Security Misconfiguration.
- A04 Cryptographic Failures.
- A05 Injection.
- A06 Insecure Design.
- A07 Authentication Failures.
- A09 Security Logging and Alerting Failures.
- A10 Mishandling of Exceptional Conditions.

No es obligatorio afirmar que se cubrió una categoría si la evidencia no lo demuestra.

---

## 4. Versión 1: comportamiento funcional e inseguridades controladas

Implementar exactamente la funcionalidad mínima. Introducir solo las siguientes debilidades, identificadas en comentarios con `LAB-VULN-XX`, sin incluir instrucciones ofensivas contra sistemas externos:

### V1-01: autenticación y contraseñas débiles
- Usuarios ficticios precargados.
- Una contraseña almacenada débilmente o con hash inadecuado para comparar con Argon2id/bcrypt en V2.
- Sin limitación de intentos.
- Sesión con configuración insegura de laboratorio.
- Evidencia esperada: configuración/código, prueba automatizada y captura de comportamiento.

### V1-02: control de acceso roto / IDOR
- El servidor confía en un `owner_id` enviado por el cliente o no verifica que la evidencia solicitada pertenezca al usuario autenticado.
- Debe permitir demostrar, con dos cuentas ficticias, que un estudiante puede consultar o modificar un registro ajeno.
- No incluir datos personales reales.

### V1-03: inyección SQL acotada
- Una búsqueda o login usa concatenación de entrada en la consulta.
- Aislar el defecto en un repositorio/adaptador pequeño para que sea claramente reemplazable.
- La demostración y las pruebas deben ejecutarse solo sobre la base local del laboratorio.

### V1-04: carga de archivos insuficientemente validada
- Validación basada solo en extensión o `Content-Type` proporcionado por el cliente.
- Nombre original usado de manera insegura o predecible.
- Límite de tamaño ausente o demasiado amplio.
- Aun en V1, almacenar los archivos fuera de cualquier directorio ejecutable y no permitir ejecución de archivos. La demostración debe usar archivos de texto inocuos con extensión o MIME alterado.

### V1-05: configuración y manejo de errores inseguros
- Modo de depuración, mensajes de error demasiado detallados o encabezados de seguridad ausentes.
- Secretos de ejemplo inseguros solo en un archivo de laboratorio; nunca usar credenciales reales ni confirmar secretos reales en Git.

### V1-06: registros insuficientes
- No registrar eventos relevantes de autenticación, autorización, carga, modificación o eliminación, o registrar de manera inconsistente.
- No registrar contraseñas, tokens ni contenido completo de archivos.

### V1-07 opcional: XSS almacenado
- Solo si no aumenta demasiado el alcance: renderizar `description` sin escape en una vista concreta.
- La prueba debe usar una cadena de marcador inocua y verificar falta de codificación; no usar código que robe cookies o envíe información.

La V1 debe incluir un archivo `VULNERABILITIES.md` con: identificador, ubicación, causa raíz, precondición, activo afectado, impacto CIA, OWASP, CWE, evidencia prevista y corrección aplicada en V2. No ocultar que es deliberadamente vulnerable.

---

## 5. Versión 2: correcciones y arquitectura segura

Mantener las mismas historias de usuario y rutas principales, pero aplicar:

### Arquitectura
- Separación: `routes/controllers/services/repositories/middlewares/validators/config`.
- Validación de entrada con Zod o Joi.
- Repositorios con Prisma o consultas parametrizadas.
- Autorización centralizada y denegación por defecto.
- Configuración tipada y validada al iniciar.
- Manejo centralizado de errores con mensajes genéricos al cliente y detalles solo en logs protegidos.

### Autenticación y sesión
- Hash robusto con Argon2id o bcrypt con factor apropiado para laboratorio.
- Cookies `HttpOnly`, `SameSite=Lax` o `Strict`; `Secure` condicionado al entorno TLS y documentado.
- Rotación del identificador de sesión tras autenticación.
- Expiración de sesión e invalidación en logout.
- Rate limiting en login y mensajes que no permitan enumerar usuarios.
- Protección CSRF en operaciones con estado si se usan sesiones/cookies.

### Autorización
- Verificar autenticación y propiedad del recurso en cada GET individual, descarga, PATCH/PUT y DELETE.
- El rol admin debe verificarse en servidor, nunca solo en la interfaz.
- Ignorar o rechazar `owner_id` proporcionado por estudiantes; derivarlo de la sesión.
- Incluir pruebas negativas de acceso entre dos usuarios.

### Archivos
- Lista permitida reducida: PDF, PNG, JPG y TXT, según decisión documentada.
- Verificar extensión, MIME declarado y firma/magic bytes cuando corresponda.
- Tamaño máximo configurable, por ejemplo 5 MB.
- Generar nombre aleatorio mediante UUID; conservar nombre original solo como metadato saneado.
- Guardar fuera de la carpeta pública y servir mediante una ruta autorizada.
- Evitar sobrescritura, traversal y tipos activos.
- Eliminar el archivo de forma coherente al eliminar la evidencia; manejar rollback o compensación.
- Documentar que un antivirus real queda fuera de alcance y dejar una interfaz preparada para escaneo.

### Defensa web y datos
- Helmet y encabezados revisados.
- Escape contextual de salida y CSP razonable.
- Consultas parametrizadas/ORM.
- Límites de body, validación, normalización mínima y protección contra mass assignment.
- No mostrar stack traces.
- Secretos únicamente por variables de entorno; `.env` ignorado y `.env.example` sin secretos.

### Auditoría
- Logs estructurados con Pino o Winston.
- `correlation_id`, fecha, actor, acción, recurso, resultado y motivo seguro.
- Eventos: login exitoso/fallido, acceso denegado, creación, actualización, eliminación, carga y descarga.
- Redactar cookies, tokens, contraseñas y datos sensibles.
- Evitar afirmar que existe un SOC; presentar el logging como base para monitorización futura.

---

## 6. Modelo de amenazas y análisis de riesgo

Crear `docs/threat-model.md` con:
- Diagrama de contexto Mermaid: navegador, aplicación, PostgreSQL, almacenamiento local de archivos y pipeline CI.
- Activos: credenciales, sesiones, evidencias, archivos, logs, secretos y artefactos de build.
- Fronteras de confianza.
- Casos de abuso por STRIDE, limitados al alcance.

Crear `docs/risk-register.md` con una matriz 1–5:
- Probabilidad.
- Impacto.
- Riesgo inherente = probabilidad × impacto.
- Control aplicado.
- Riesgo residual.
- Responsable y estado.

No presentar números como mediciones científicas; documentar criterios cualitativos para asignarlos.

---

## 7. DevSecOps de la V2

Crear `.github/workflows/secure-ci.yml` con etapas que fallen de forma clara:

1. Checkout y versión fija de Node.
2. Instalación reproducible con `npm ci`.
3. Lint y TypeScript type-check.
4. Pruebas unitarias e integración.
5. SAST con Semgrep usando reglas apropiadas para TypeScript/Express.
6. SCA con `npm audit` y generación de SBOM CycloneDX.
7. Detección de secretos con Gitleaks.
8. Construcción de imagen Docker multi-stage.
9. Escaneo de imagen con Trivy.
10. Levantar el entorno efímero y ejecutar pruebas de seguridad automatizadas propias.
11. DAST con OWASP ZAP Baseline solo contra el contenedor local del job, si es estable; guardar reporte como artefacto.
12. Publicar artefactos de pruebas y escaneos aunque una etapa controlada falle, sin publicar secretos.

Añadir:
- Dependabot para npm y GitHub Actions.
- `SECURITY.md` con política de reporte académico.
- Dockerfile con usuario no root, imagen mínima, versiones fijadas cuando sea viable, `HEALTHCHECK`, sin secretos y `.dockerignore`.
- Base no expuesta públicamente por defecto; usar red interna de Compose.
- Perfil `v1` y perfil `v2` o archivos Compose separados para evitar ejecutar ambas accidentalmente.

Aclarar en el informe que DevSecOps es el proceso y sus controles; "SecDevOps" puede aparecer como término usado en la consigna, pero usar preferentemente **DevSecOps / Secure SDLC**, es decir, seguridad integrada desde requisitos y diseño hasta CI, pruebas y mantenimiento.

---

## 8. Pruebas y trazabilidad

Crear pruebas reproducibles para cada hallazgo, sin depender exclusivamente de capturas manuales.

### Pruebas funcionales
- Login válido e inválido.
- CRUD completo.
- Subida y descarga permitida.
- Respuestas HTTP esperadas.

### Pruebas de seguridad comparativas
Para cada `V1-XX`, incluir:
- Una prueba que demuestre el fallo en V1.
- La prueba equivalente que verifique el control en V2.
- Resultado esperado explícito.
- Mapeo a requisito de seguridad.

Ejemplos de resultados, sin instrucciones ofensivas externas:
- V1 permite leer el recurso ficticio de otro usuario; V2 devuelve 403 o 404 según política documentada.
- V1 acepta archivo de prueba incompatible; V2 devuelve 400/415 y no lo almacena.
- V1 revela detalle interno; V2 devuelve un error genérico con `correlation_id`.
- V1 carece de bloqueo/limitación; V2 responde 429 tras el umbral de prueba.

Crear `docs/traceability-matrix.md` con columnas:
`ID | requisito/historia | amenaza | V1 | corrección V2 | prueba | OWASP 2025 | CWE | ASVS 5.0.0 | evidencia`.

Verificar los identificadores ASVS contra la versión oficial antes de escribirlos; no inventarlos. Si no se conoce un identificador preciso, dejar `POR VERIFICAR`.

---

## 9. Evidencias para el informe

Crear `docs/evidence/README.md` con convención:
`E##_<hallazgo>_<v1-o-v2>_<tipo>.png`.

Preparar una lista de capturas obligatorias:
1. Pantalla de login y panel principal.
2. CRUD funcionando.
3. Carga de archivo válida.
4. Código/configuración de la causa raíz en V1.
5. Resultado observable de V1 con dos cuentas ficticias.
6. Código/configuración corregida en V2.
7. Prueba automatizada en verde para V2.
8. Pipeline completo y artefactos SAST/SCA/secret scan/container scan/DAST.
9. Logs de auditoría redactados.
10. Diagrama de arquitectura y modelo de amenazas.

Cada evidencia debe registrar:
- ID del hallazgo.
- Fecha y versión/commit.
- Precondición.
- Acción realizada.
- Resultado esperado y observado.
- Interpretación.
- Archivo de prueba asociado.

No usar únicamente capturas como prueba: conservar salida de tests y reportes exportables. Sanitizar tokens, IDs de sesión, rutas locales, IP pública y cualquier secreto.

---

## 10. Esquema del informe técnico

Crear `docs/report-outline.md` con el siguiente contenido detallado:

1. **Portada**: universidad, facultad, curso, título, docente, autor(es), lugar y fecha.
2. **Resumen ejecutivo**: contexto, método comparativo, principales riesgos, controles y resultado.
3. **Introducción**: problema, motivación, relación con seguridad de aplicaciones y DevSecOps.
4. **Objetivos**:
   - Objetivo general.
   - Objetivos específicos medibles.
5. **Alcance y limitaciones**: laboratorio local, datos ficticios, sin despliegue, antivirus/TLS/SOC si quedan fuera.
6. **Marco conceptual**: CIA, amenaza-vulnerabilidad-riesgo, OWASP Top 10:2025, ASVS 5.0.0, autenticación vs. autorización, SAST/SCA/DAST, hardening, DevSecOps.
7. **Contexto inicial y requisitos**: actores, historias, reglas, endpoints y criterios de aceptación.
8. **Arquitectura V1**: diagrama, componentes, flujo de datos y decisiones inseguras.
9. **Metodología de evaluación**: revisión de código, pruebas manuales controladas, pruebas automatizadas y herramientas.
10. **Hallazgos V1**: una subsección por hallazgo con ID, descripción, causa raíz, precondición, activo, CIA, probabilidad/impacto, OWASP/CWE/ASVS, evidencia y recomendación.
11. **Diseño seguro V2**: requisitos de seguridad, modelo de amenazas, decisiones arquitectónicas y defensa en profundidad.
12. **Correcciones implementadas**: comparación antes/después por hallazgo; explicar por qué el control mitiga la causa raíz y qué riesgo residual queda.
13. **Implementación DevSecOps**: workflow, gates, artefactos, SBOM, dependencias, secretos e imagen.
14. **Resultados comparativos**: matriz V1/V2, pruebas pasadas/fallidas, severidad antes/después y limitaciones.
15. **Discusión**: falsos positivos, costo/usabilidad, controles no implementados, lecciones.
16. **Conclusiones**: responder cada objetivo, sin afirmar “100 % seguro”.
17. **Recomendaciones**: TLS real, almacenamiento de objetos, antivirus, observabilidad, pentest independiente, gestión de secretos.
18. **Referencias**: fuentes oficiales y formato bibliográfico consistente.
19. **Anexos**: endpoints, comandos de laboratorio, usuarios ficticios, reportes, matriz de trazabilidad, commits y capturas.

### Plantilla de un hallazgo
```text
ID y título:
Severidad y criterio:
Categoría OWASP / CWE / ASVS:
Componente y versión:
Descripción:
Precondiciones:
Pasos de reproducción en laboratorio:
Resultado observado:
Resultado esperado:
Causa raíz:
Impacto en confidencialidad, integridad y disponibilidad:
Evidencia (captura, test, log, commit):
Corrección V2:
Validación de la corrección:
Riesgo residual:
```

---

## 11. API/rutas mínimas

Implementar, como mínimo:
```text
GET    /login
POST   /auth/login
POST   /auth/logout
GET    /evidences
GET    /evidences/:id
POST   /evidences
PATCH  /evidences/:id
DELETE /evidences/:id
POST   /evidences/:id/file
GET    /evidences/:id/file
GET    /admin/evidences
```

Si los formularios HTML no soportan PATCH/DELETE directamente, usar method override de forma documentada o rutas POST equivalentes internamente mapeadas, conservando pruebas HTTP reales para PATCH y DELETE.

---

## 12. Datos semilla

Crear solo datos ficticios:
- `student1@example.test`
- `student2@example.test`
- `admin@example.test`
- Dos evidencias por estudiante.

Las credenciales de laboratorio se documentan en cada README y no se reutilizan fuera del proyecto. V1 y V2 deben tener semillas equivalentes para comparar.

---

## 13. README y experiencia de ejecución

El README raíz debe permitir:
```bash
cp .env.example .env

docker compose --profile insecure up --build
# o
docker compose --profile secure up --build
```

Incluir:
- Requisitos.
- Arquitectura resumida.
- Puertos locales.
- Cómo sembrar/restablecer la base.
- Cómo ejecutar tests.
- Cómo ejecutar scanners localmente.
- Advertencia: V1 es deliberadamente vulnerable y solo debe vincularse a `127.0.0.1`.
- Cómo recolectar evidencias.
- Tabla comparativa de controles.
- Enlaces internos al informe, threat model y matriz.

---

## 14. Criterios de aceptación finales

No declarar terminado hasta verificar:
- Ambas versiones arrancan desde cero con Docker Compose.
- Las mismas funciones básicas existen en ambas.
- Cada vulnerabilidad V1 tiene prueba y corrección V2 trazable.
- Los archivos no pueden ejecutarse y el laboratorio queda restringido a localhost.
- V2 no tiene secretos confirmados, usa usuario no root y valida configuración.
- Pruebas de autorización horizontal y vertical pasan.
- CI genera resultados de lint, test, SAST, SCA, secretos, SBOM e imagen; DAST si es estable.
- Documentación no afirma seguridad absoluta.
- Todos los ejemplos usan datos ficticios.
- Existe historial Git comprensible: commits pequeños por requisito, hallazgo y corrección.

---

## 15. Forma de trabajo solicitada a Antigravity

1. Primero genera el diseño, backlog, modelo de datos, endpoints, threat model inicial y matriz de trazabilidad vacía.
2. Después implementa V1 con funcionalidad completa y debilidades etiquetadas.
3. Añade pruebas que documenten el comportamiento de V1.
4. Implementa V2 por correcciones separadas y commits atómicos.
5. Añade CI/DevSecOps y documentación.
6. Ejecuta Docker, tests y análisis; corrige errores de construcción.
7. Produce un resumen final con archivos creados, comandos, resultados, limitaciones y evidencias pendientes de captura manual.

No amplíes el producto con registro público, recuperación de contraseña, notificaciones, almacenamiento cloud, dashboards complejos ni microservicios. Prioriza trazabilidad, reproducibilidad y calidad del informe.
