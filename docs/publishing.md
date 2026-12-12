# Cómo se publica el sitio

El sitio se publica **solo desde GitHub Actions** y **solo si pasa todo**: estilo, auditoría
de dependencias, pruebas, páginas generadas al día y que no haya páginas en borrador
(job `deploy` en `.github/workflows/ci.yml`, decisión D-043). Nadie sube archivos a mano.

## Configuración inicial (una sola vez, la hace Álvaro)

Calcula unos 30 minutos. Ningún paso pide pagar.

### 1. Cuenta de GitHub
1. El repositorio vive en la cuenta personal `elcerebrohabla` (D-044).
2. Activa la verificación en dos pasos con app o llave física (*Settings → Password and
   authentication*).
3. Crea el repositorio público (hoy se llama `observatorio-jalisco`; el sitio ya es nacional, D-076, y conviene renombrarlo a `observatorio-electoral-2027` en *Settings → General*: GitHub redirige el nombre anterior) (vacío, sin README). Claude puede
   crearlo y subir el código si inicias sesión con esa cuenta en `gh` (`gh auth login`).

### 2. Cuenta de Cloudflare
1. Crea la cuenta en cloudflare.com (plan gratuito) y activa la verificación en dos pasos
   (*My Profile → Authentication*).
2. Crea el proyecto: *Workers & Pages → Create → Pages → Upload assets (Direct Upload)*,
   con el nombre **`observatorio-jalisco`** (si eliges otro nombre, cámbialo también en `--project-name` de `.github/workflows/ci.yml`). Sube cualquier archivo de prueba; la CI lo
   reemplazará. **No uses «Connect to Git»**: publicaría aunque la CI falle.
3. Copia el **Account ID** (aparece en la página de *Workers & Pages*, columna derecha).
4. Crea un token: *My Profile → API Tokens → Create Token → Custom token*, con un solo
   permiso: *Account · Cloudflare Pages · Edit*, limitado a tu cuenta. Cópialo; solo se
   muestra una vez.

### 3. Secretos y protección en GitHub
1. En el repositorio: *Settings → Environments → New environment* llamado `production`.
   Opcional y recomendado: *Required reviewers* contigo, para aprobar cada publicación
   con un clic.
2. Dentro de ese environment agrega dos secretos: `CLOUDFLARE_API_TOKEN` y
   `CLOUDFLARE_ACCOUNT_ID`.
3. *Settings → Branches → Add rule* para `main`: exigir que pasen los checks
   *Estilo y dependencias* y *Sin borradores pendientes*; prohibir *force push* y borrado.

### 4. Primera publicación
1. Aprueba la página «Sobre» y quita su comentario `BORRADOR`.
2. Haz push a `main`. Cuando la CI termine, el sitio queda en
   `https://observatorio-jalisco.pages.dev`.

## En cada publicación
1. Cambios en una rama; la CI corre sola.
2. Antes de fusionar a `main`: revisión de código y de seguridad, y el agente
   `electoral-data-auditor` si cambiaron reglas, cifras o textos con cifras.
3. Entrada en `CHANGELOG.md` (y en `site/correcciones.html` si corrige algo publicado).
4. Fusionar a `main` publica.

## Veda electoral
Del 3 al 5 de junio de 2027 no se publican cambios. Si hace falta, desactiva
el job `deploy` esos días (*Actions → CI → Disable workflow*) o no fusiones a `main`.

## Antes de la primera publicación: la dirección

Cuando se decida la dirección del sitio, se escribe una sola vez en `config/site.json` (`url`,
con `https://` y la diagonal final) y se corre `npm run build:figures`. Con eso las páginas ganan
canonical, og:url y la imagen de vista previa de cada pieza (D-078), y las tarjetas para redes
muestran el dominio. Hasta entonces, los botones de compartir usan la dirección de la página
abierta.
