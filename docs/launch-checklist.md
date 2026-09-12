# Antes del lanzamiento

- Confirmar dominio definitivo y `PUBLIC_SITE_URL`. Mantener `PUBLIC_SITE_INDEXABLE=false` en previews y durante la validación de contenido.
- Validar teléfono, email, redes, coordenadas y enlaces «Cómo llegar». Añadir direcciones postales exactas. Confirmar horarios, acceso, metrajes, servicios y condiciones.
- Revisar copy comercial. No hay reseñas ni descuentos de ejemplo publicados como hechos.
- Calibrar coeficientes de la calculadora con las dimensiones reales y criterio comercial. La estimación actual usa valores orientativos provisionales.
- Completar política de privacidad y datos del responsable con revisión adecuada. La página actual explica la demostración; no sustituye una política definitiva.
- Configurar EmailJS, remitente, destinatario, Reply-To, dominios permitidos y medidas de abuso. Validar envío real solo con autorización y destinatario de prueba controlado.
- Revisar mapas y disponibilidad de proveedor de teselas para el tráfico esperado. OpenStreetMap estándar es best-effort, sin SLA; mantener atribución, Referer y caché normal del navegador. No descargar áreas, precargar mapas masivamente ni usar sus servidores en las pruebas automatizadas. Elegir proveedor con plan apropiado si aumenta el tráfico.
- Configurar Vercel, variables por entorno, dominio y HTTPS. No requiere adapter con output estático.
- Activar `PUBLIC_SITE_INDEXABLE=true` solo en producción con el contenido validado; reconstruir y verificar robots, sitemap, canonical y metadatos.
- Revisar capturas y flujos en dispositivos reales, incluido iOS. Ejecutar build y pruebas relevantes. Auditoría de Core Web Vitals en el despliegue real; no se debe prometer una puntuación Lighthouse sin medirla.
- Configurar Search Console y analítica si se solicitan. No se han instalado scripts de seguimiento.
