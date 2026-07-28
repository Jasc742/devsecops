# Convención de Evidencias — EvidenciaSegura

## Formato de nombre de archivo

```
E##_<hallazgo>_<version>_<tipo>.<ext>
```

### Partes
- `E##`: Número de evidencia (E01, E02, …)
- `<hallazgo>`: Identificador del hallazgo o descripción breve (`auth-hash`, `idor-lectura`, etc.)
- `<version>`: `v1` o `v2`
- `<tipo>`: `captura`, `test`, `log`, `codigo`, `pipeline`
- `<ext>`: `.png`, `.json`, `.txt`, `.html`

---

## Lista de Capturas Obligatorias

| ID Evidencia | Nombre de archivo | Descripción | Hallazgo |
|-------------|-------------------|-------------|---------|
| E01 | `E01_login_v1_pantalla.png` | Pantalla de login de V1 | Funcional |
| E02 | `E02_login_v2_pantalla.png` | Pantalla de login de V2 | Funcional |
| E03 | `E03_panel_v1_principal.png` | Panel principal de evidencias V1 | Funcional |
| E04 | `E04_panel_v2_principal.png` | Panel principal de evidencias V2 | Funcional |
| E05 | `E05_crud_v1_crear.png` | Crear evidencia en V1 | Funcional |
| E06 | `E06_upload_v1_valido.png` | Carga de archivo válido en V1 | Funcional |
| E07 | `E07_auth_v1_hash-debil_codigo.png` | Código con hash MD5 en V1 | LAB-VULN-01 |
| E08 | `E08_auth_v1_hash-debil_bd.png` | Hash MD5 en base de datos | LAB-VULN-01 |
| E09 | `E09_auth_v2_argon2id_codigo.png` | Código con Argon2id en V2 | LAB-VULN-01 corregido |
| E10 | `E10_idor_v1_lectura.png` | IDOR: student1 lee evidencia de student2 | LAB-VULN-02 |
| E11 | `E11_idor_v2_403.png` | V2 devuelve 403 al intentar IDOR | LAB-VULN-02 corregido |
| E12 | `E12_sqli_v1_payload.png` | Payload SQL injection en búsqueda V1 | LAB-VULN-03 |
| E13 | `E13_sqli_v2_orm.png` | Prisma ORM en V2 — sin vulnerabilidad | LAB-VULN-03 corregido |
| E14 | `E14_upload_v1_bypass.png` | Archivo con MIME/extensión alterada aceptado en V1 | LAB-VULN-04 |
| E15 | `E15_upload_v2_rechazo.png` | V2 rechaza archivo con tipo incorrecto (400/415) | LAB-VULN-04 corregido |
| E16 | `E16_error_v1_stacktrace.png` | Stack trace expuesto en respuesta de V1 | LAB-VULN-05 |
| E17 | `E17_error_v2_generico.png` | V2 devuelve mensaje genérico con correlation_id | LAB-VULN-05 corregido |
| E18 | `E18_log_v1_ausente.png` | Ausencia de logs en V1 | LAB-VULN-06 |
| E19 | `E19_log_v2_estructurado.png` | Log estructurado Pino en V2 | LAB-VULN-06 corregido |
| E20 | `E20_test_v2_verde.png` | Suite de pruebas de V2 en verde | General |
| E21 | `E21_ci_pipeline_completo.png` | Pipeline CI completo en GitHub Actions | DevSecOps |
| E22 | `E22_sast_semgrep_v1.png` | Reporte Semgrep — hallazgos en V1 | SAST |
| E23 | `E23_sca_npm-audit.png` | Reporte npm audit | SCA |
| E24 | `E24_secrets_gitleaks.png` | Gitleaks — sin secretos confirmados | Secretos |
| E25 | `E25_container_trivy.png` | Trivy scan de imagen Docker v2 | Container |
| E26 | `E26_dast_zap_report.png` | Reporte ZAP Baseline | DAST |
| E27 | `E27_logs_auditoria_redactados.png` | Logs de auditoría con datos redactados | Auditoría |
| E28 | `E28_arquitectura_diagrama.png` | Diagrama de arquitectura | Documentación |
| E29 | `E29_threat-model_diagrama.png` | Diagrama del modelo de amenazas | Documentación |

---

## Ficha de Evidencia

Cada evidencia debe documentar:

```
ID:                E##
Hallazgo:          LAB-VULN-XX o nombre del control
Fecha:             YYYY-MM-DD
Versión/Commit:    v1-insecure @ <hash> o v2-secure @ <hash>
Precondición:      Estado del sistema antes de la acción
Acción realizada:  Qué se hizo (credenciales usadas, payload enviado)
Resultado esperado: Lo que debería ocurrir
Resultado observado: Lo que ocurrió realmente
Interpretación:    Qué demuestra esta evidencia
Archivo de prueba: test/archivo-test.ts (función específica)
Datos redactados:  Confirmar que no hay tokens, IPs públicas ni secretos
```

---

## Advertencias

- **Sanitizar** tokens de sesión, IDs de sesión, rutas absolutas locales, IPs públicas y cualquier secreto antes de incluir capturas en el informe.
- No usar capturas como **única** evidencia; conservar salida de tests y reportes exportables.
- Las capturas deben estar en formato PNG o JPG. No incluir archivos ejecutables ni scripts en esta carpeta.
