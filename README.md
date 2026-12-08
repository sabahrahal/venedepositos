# Venedepósitos · Astro

Sitio web estático de Venedepósitos construido con Astro y TypeScript, preparado para desplegarse en GitHub Pages.

## Arrancar

Node >=22.12; recomendado Node 24 LTS para desarrollo y Vercel.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abrir http://127.0.0.1:4321. Para construir: `pnpm build`. Para servir producción local: `pnpm preview`.

## Incluye

- Inicio, catálogo, tres categorías de depósitos, ubicaciones, tres sedes, calculadora, cotización guiada, FAQ y contacto.
- Privacidad provisional y página 404.
- Calculadora de objetos, filtros, listas de ejemplo, cantidades, escena SVG animada, estimación, persistencia local y enlaces compartibles.
- Dock móvil con escena y estimación en vivo mientras se agregan objetos.
- Leaflet con selección de sede, marcadores y enlaces alternativos. Teselas estándar OpenStreetMap con atribución; adaptación visual oscura mediante CSS. Se sustituyó CARTO al detectar que sus teselas mostraban «API key required».
- EmailJS listo para configurar, validación y estados de envío. Nunca simula un envío exitoso; sin configuración ofrece explícitamente continuar por WhatsApp.
- Fuentes locales, tokens CSS, SEO técnico y protección contra indexación del mock.

## Arquitectura

```text
src/
  pages/                 Rutas estáticas y robots.txt
  layouts/               HTML, metadatos y shell compartido
  components/
    layout/              Header, Footer
    ui/                  Iconos, breadcrumb
    illustrations/       Cubos y símbolos SVG de objetos
    sections/            Servicios, FAQ, mapas y CTAs
    calculator/          Interfaz de la calculadora
    contact/             Formulario
  data/                  Contenido, contactos, catálogo y cálculo puro
  scripts/               Interacción de la calculadora
  styles/                Tokens, base y estilos de calculadora
tests/                   Lógica, navegador y accesibilidad
docs/                    Arquitectura, diseño y lanzamiento
```

No hay framework cliente, backend propio, CMS, autenticación ni librería 3D. La escena es SVG; no se necesita WebGL. La estructura no impide añadir islas más adelante si existe una necesidad real.

## Configuración

Copiar `.env.example` a `.env` y completar valores. Las credenciales públicas de EmailJS están diseñadas para navegador; no añadir claves privadas. Configurar:

- `PUBLIC_EMAILJS_SERVICE_ID`
- `PUBLIC_EMAILJS_TEMPLATE_ID`
- `PUBLIC_EMAILJS_PUBLIC_KEY`

El template recibe `from_name`, `reply_to`, `phone`, `service`, `location`, `message`. Configurar el destinatario en EmailJS y usar `reply_to` como Reply-To. Restringir dominios permitidos en EmailJS; habilitar protección de abuso según la cuenta. El honeypot y el cooldown cliente ayudan a UX, pero no equivalen a rate limiting de servidor.

`PUBLIC_SITE_URL` configura el dominio canónico. `PUBLIC_SITE_INDEXABLE` queda en `false` mientras el contenido sea mock. Habilitarlo solo después de revisar `docs/launch-checklist.md`. Las variables `PUBLIC_*` se fijan al construir: cambiar configuración requiere rebuild.

## GitHub Pages

Cada push a `main` ejecuta `.github/workflows/deploy-pages.yml`: pruebas, build, verificación y publicación en https://sabahrahal.github.io/venedepositos/. El workflow toma la URL y el subdirectorio de la configuración de Pages, así que al añadir un dominio propio no hay que cambiar código.

Las variables `PUBLIC_EMAILJS_*` y `PUBLIC_SITE_INDEXABLE` se definen en GitHub: Settings → Secrets and variables → Actions → Variables. Pages no permite cabeceras HTTP propias, por lo que las de `vercel.json` no se aplican ahí.

Los enlaces internos deben usar `link()` de `src/utils/paths.ts`. Para probar el subdirectorio en local, construir con `SITE_BASE=/venedepositos`.

## Vercel (alternativa)

Importar este repositorio en Vercel, preset Astro, Node 24, build `pnpm build`, output `dist`. `vercel.json` incluye la configuración y cabeceras básicas. Astro estático no necesita `@astrojs/vercel`; añadirlo solo si se requiere renderizado de servidor. No se ha creado ni publicado ningún proyecto remoto.

## Pruebas

```sh
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

Las pruebas de navegador cubren desktop/móvil, rutas y metadatos, overflow, calculadora, persistencia, parámetros manipulados, formulario sin configuración, navegación por teclado y auditoría axe. Las capturas se guardan en `artifacts/` (no versionadas). No se envían mensajes reales durante las pruebas.

## Diferencias intencionadas respecto al prototipo

- Conserva paleta, fuentes, textura y sistema isométrico, con ajustes de composición y responsive. No es una afirmación de equivalencia pixel-perfect con las capturas imperfectas.
- Reemplaza bloques genéricos de la calculadora por objetos SVG identificables. Mantiene los coeficientes de área y el 25 % extra de circulación; no implementa packing físico.
- Elimina precios, tipo de cambio, descuentos y reseñas ficticias de la interfaz pública. No hay tarifas calculadas ni disponibilidad en tiempo real.
- Corrige la ambigüedad entre vigilancia 24 h y horario de acceso.
- Conserva contactos y coordenadas provisionales centralizados. Faltan direcciones postales exactas y fotografías reales de las sedes.

## Referencias técnicas

- [Astro en Vercel](https://docs.astro.build/en/guides/deploy/vercel/)
- [Leaflet Quick Start](https://leafletjs.com/examples/quick-start/)
- [Política de uso de teselas OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/)
- [EmailJS browser send](https://www.emailjs.com/docs/sdk/send/)
