# Seguridad

## Reportar un problema

Si encuentras una vulnerabilidad o un dato alterado en el sitio, escribe por mensaje
directo a [@elcerebrohabla](https://x.com/elcerebrohabla). No abras un issue público con
los detalles. Respondo en un máximo de 72 horas.

## Qué protege a este sitio

- **No hay servidor ni base de datos.** El sitio son archivos estáticos: no hay
  formularios, sesiones ni datos personales que robar.
- **Política de seguridad de contenido (CSP).** El navegador solo ejecuta scripts del
  propio sitio (`site/_headers` y una copia en cada página). Ningún script de terceros,
  ni rastreadores ni CDN.
- **Texto seguro.** Lo que viene de archivos de datos se pone con `textContent` o nodos,
  nunca con `innerHTML`; los enlaces de los datos se validan contra el dominio esperado.
- **Cifras oficiales con huella.** Cada documento oficial de donde salen cifras lleva su
  SHA-256 en `config/history/`.
- **Dependencias fijas y auditadas.** Versiones exactas en `package-lock.json`; auditoría
  en cada cambio y Dependabot semanal. El sitio no usa librerías de JavaScript de terceros;
  las fuentes tipográficas se sirven desde `site/assets/fonts/`, con versión y huella en
  `site/vendor/VERSIONS.json`.
- **Integración continua.** Falla si fallan las pruebas, el linter o la auditoría, o si
  una página generada no coincide con su fuente. Para que eso impida publicar, el
  hospedaje debe exigir que la CI pase (ver abajo).
- **Sin estilos ni scripts en línea.** La CSP no permite `unsafe-inline` ni `unsafe-eval`;
  las figuras aplican anchos y posiciones por CSSOM.

## Lo que depende de las cuentas (tareas de Álvaro)

El riesgo más probable no es un ataque al código, sino que alguien entre a una cuenta y
cambie el contenido. Antes de publicar:

- [ ] **GitHub:** verificación en dos pasos con app o llave física (no SMS); revisar
      sesiones y tokens activos en *Settings → Sessions* y *Developer settings*.
- [ ] **Repositorio:** proteger la rama `main` (*Settings → Branches*): exigir que pase la
      CI y prohibir *force push* y borrado.
- [ ] **Cloudflare Pages:** verificación en dos pasos; proyecto de *Direct Upload* (no
      «Connect to Git», que publica aunque la CI falle y crea vistas previas públicas);
      token con un solo permiso (*Cloudflare Pages · Edit*) guardado como secreto del
      environment `production`. Pasos completos en `docs/publishing.md`.
- [ ] **Dominio:** verificación en dos pasos en el registrador y bloqueo de transferencia.
- [ ] **Correo de recuperación** de esas cuentas, también con verificación en dos pasos.

## Antes de cada publicación

1. La CI pasa en `main`.
2. Revisión de código y de seguridad del cambio (`/code-review`, `/security-review`).
3. Si cambiaron reglas o cifras: auditoría con el agente del proyecto.
4. Entrada en `CHANGELOG.md`; si corrige un error publicado, también en
   `site/correcciones.html`.
