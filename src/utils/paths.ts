// La web puede servirse desde la raíz de un dominio o desde un subdirectorio
// (GitHub Pages: /venedepositos/). Todo enlace interno debe pasar por estas funciones.
const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Añade el subdirectorio de despliegue a una ruta interna que empieza por «/». */
export const link = (path: string) => `${base}${path}`;

/** Quita el subdirectorio de despliegue de una ruta real. */
export const stripBase = (pathname: string) =>
  base && (pathname === base || pathname.startsWith(`${base}/`))
    ? pathname.slice(base.length) || '/'
    : pathname;
