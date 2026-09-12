# Sistema visual

## Fundamentos

Fuente de referencia: identidad gráfica, SVG y capturas aprobadas durante el desarrollo. La implementación de producción usa componentes nativos de Astro.

Negro cálido y textura de puntos dan continuidad. Naranja marca acciones y estados seleccionados; ámbar distingue volúmenes secundarios. Blanco cálido conserva una lectura suave y el texto secundario se ha aclarado respecto al mock para mejorar contraste.

Poppins 600/700/800 para titulares, Inter 400/500/600 para interfaz y cuerpo, JetBrains Mono 500 para etiquetas, cantidades y detalles técnicos. Todas las fuentes se sirven localmente con font-display swap.

Los tokens están en `src/styles/tokens.css`: colores semánticos, escala de espacios, radios, contenedor, gutters, separación de secciones y easing. Los estilos scoped de cada componente definen su composición; global.css limita su responsabilidad a base tipográfica, layout y primitivas repetidas.

## Composición

Contenedor máximo 1240 px, gutters fluidos 20–48 px. Secciones 64–112 px, con reducciones fluidas. El hero usa composición editorial de dos columnas y detalle isométrico. Las tarjetas de servicio tienen jerarquía propia y los bloques informativos evitan envoltorios innecesarios.

Los títulos tienen line-height explícito y text-wrap balance para impedir el solapamiento visto en las referencias. Los grids cambian según su contenido; el menú pasa a móvil antes de que la navegación se comprima.

## Interacciones

- Navegación: subrayado ondulado, submenús con hover/clic y Escape; menú móvil con dialog modal y retorno de foco.
- Hero: entrada corta escalonada y parallax leve solo para puntero preciso sin movimiento reducido.
- Objetos: inserción SVG animada, selección por borde/color y cantidad visible. El dock móvil muestra la escena sin obligar a bajar al resumen tras cada pulsación.
- No scroll hijacking, bucles infinitos ni contenido dependiente de animaciones para ser visible.

## Accesibilidad y responsive

El breakpoint de navegación es 1100 px; grids principales se apilan en 760 px. También se revisan 320 px y anchuras intermedias. El tamaño de fuente de formularios debe evitar zoom involuntario en iOS. Siempre comprobar foco, teclado, contraste, targets y reduced motion al modificar componentes.

No usar screenshots como prueba de accesibilidad: combinar inspección visual, navegación y análisis automatizado. No afirmar accesibilidad total por pasar axe.
