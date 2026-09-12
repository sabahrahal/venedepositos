# Arquitectura

Astro pre-renderiza el contenido y envía JavaScript solo donde aporta interacción. Los componentes y páginas importan sus hojas desde `src/styles/components` y `src/styles/pages`; no mantienen bloques `<style>` ni atributos `style`. La entrada cliente `src/scripts/site.ts` reúne módulos TypeScript separados por responsabilidad. Leaflet se importa dinámicamente al aproximarse el mapa al viewport y EmailJS solo tras una solicitud válida. La calculadora usa un custom element, evitando enviar React solo para manejar cantidades.

El SEO se centraliza en `src/components/seo/SeoHead.astro` y `src/data/seo.ts`. `robots.txt` y los sitemaps responden a `PUBLIC_SITE_INDEXABLE`: previews conservan meta `noindex` y producción solo genera sitemap al habilitar expresamente la indexación. El bloque `application/ld+json` es datos estructurados no ejecutables y constituye la única excepción a la ausencia de scripts inline.

El contenido comercial reside en `src/data/site.ts`. Las tres categorías comparten plantilla porque su estructura es realmente común; sus textos, usos y tamaños son datos. Las sedes también comparten plantilla. Inicio, calculadora, FAQ y contacto tienen composiciones propias.

`src/data/calculator.ts` contiene catálogo, normalización, estimación y resumen. Los datos de URL/localStorage nunca se utilizan como HTML ni se confían sin validar. Máximo 99 unidades por objeto. La escena representa hasta 24 objetos para acotar DOM y muestra la limitación; el cálculo incluye todos. No guarda datos personales.

El resultado se redondea a una décima tras sumar el 25 % de circulación; se elige el primer tamaño >= resultado. Cero objetos no recomienda espacio. Si supera 310 m² se propone revisar a medida, sin recortar la cifra. Las dimensiones de objetos y tamaños son referencias del prototipo, no medidas garantizadas.

No hay API propia: la cotización abre WhatsApp con el resumen solo por acción explícita del usuario; el formulario transmite únicamente cuando está configurado y se pulsa Enviar. Sin credenciales muestra una alternativa honesta.

La ruta `/cotizar/` reúne el flujo comercial antes de abrir WhatsApp. La calculadora funciona tanto de forma independiente como embebida en el primer paso y comunica el inventario saneado mediante eventos del custom element. Si la cotización recibe una lista desde `/calculadora/`, omite la elección de categoría y continúa directamente con sede y tiempo: son cuatro etapas reales y se mantiene un resumen editable con objetos, metraje y tamaño orientativo. Quien continúa sin cálculo conserva el recorrido de cinco etapas y sí puede indicar un tipo de depósito. Los contextos de servicio y sede preseleccionan sus campos; nunca se infiere un ofidepósito únicamente a partir del metraje.

El estado de cotización se centraliza en un borrador en memoria. Los datos personales no se guardan en `localStorage`; el inventario conserva la persistencia propia de la calculadora. Las opciones de moneda y modalidad viven en `src/data/quote.ts`. Beneficios, descuentos y precios no se calculan hasta contar con reglas comerciales verificadas.

Los enlaces compartidos importan una lista una vez. Se retiran los parámetros del historial al importar para que vaciar/reiniciar y recargar no reintroduzca la selección anterior. Si localStorage falla, el cálculo sigue funcionando durante la sesión.

Preferir mantener esta estructura hasta que haya una necesidad de contenido editorial, reservas reales, precios dinámicos o backend. No añadir esas capas preventivamente.
