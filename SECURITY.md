# Política de Seguridad — EvidenciaSegura

## Contexto académico

Este repositorio es un proyecto académico de laboratorio para la enseñanza de **Seguridad de Aplicaciones y DevSecOps**. Las vulnerabilidades en `v1-insecure` son **deliberadas y controladas**, documentadas explícitamente, y solo demostrables contra datos ficticios en un entorno local aislado.

## Alcance

Este repositorio **no** es un producto de software en producción. No hay usuarios reales, datos sensibles ni infraestructura expuesta a Internet.

## Reportar un problema de seguridad (contexto académico)

Si encuentras un problema en `v2-secure` que no debería estar ahí (es decir, una vulnerabilidad no intencional), puedes reportarlo de las siguientes formas:

1. **Abrir un Issue** en GitHub con la etiqueta `security-unintentional`
2. **Contactar directamente** al autor/docente responsable del repositorio

Por favor incluir:
- Descripción del comportamiento inesperado
- Pasos de reproducción
- Impacto potencial
- Sugerencia de corrección si es posible

## Lo que NO es un reporte válido

Las siguientes condiciones son **intencionales** y están documentadas en `v1-insecure/VULNERABILITIES.md`:

- SQL injection en el adaptador de búsqueda de v1-insecure
- IDOR en rutas de evidencias de v1-insecure
- Hash débil de contraseñas en v1-insecure
- Falta de validación de archivos en v1-insecure
- Ausencia de logging en v1-insecure
- Headers de seguridad ausentes en v1-insecure

## Tiempo de respuesta

Al ser un proyecto académico, no existen SLAs formales. Se procesarán reportes en la medida de lo posible durante el período activo del curso.

## Divulgación responsable

No publicar detalles de vulnerabilidades de `v2-secure` sin coordinación previa. No usar este repositorio para aprender técnicas ofensivas contra sistemas de terceros.
