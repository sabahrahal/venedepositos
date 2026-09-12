// Provisional business content. Validate before enabling indexing.
export const business = {
  name: 'Venedepósitos',
  phone: '+584129350326',
  phoneLabel: '+58 412-935-0326',
  email: 'ventas@venedepositos.com',
  instagram: 'https://www.instagram.com/venedepositos/',
  hours: 'Lunes a viernes · 7:00 a. m. – 5:00 p. m.',
};
export const whatsapp = (message = 'Hola, quiero cotizar un depósito en Venedepósitos.') =>
  `https://wa.me/${business.phone.replace('+', '')}?text=${encodeURIComponent(message)}`;

export const locations = [
  {
    id: 'candelaria',
    name: 'La Candelaria',
    tag: 'En el centro de Caracas',
    description: 'Una ubicación céntrica para tener tus cosas siempre cerca.',
    lat: 10.5049,
    lng: -66.9146,
    directions: 'https://maps.app.goo.gl/s5PFx8P6TtUqrxTf6',
  },
  {
    id: 'cortijos',
    name: 'Los Cortijos',
    tag: 'Espacio para tu negocio',
    description: 'Amplia zona de carga y descarga para empresas y logística.',
    lat: 10.4931,
    lng: -66.8558,
    directions: 'https://maps.app.goo.gl/gfvtBwsyC5DDreaz6',
  },
  {
    id: 'lebrun',
    name: 'La Lebrun',
    tag: 'Más cerca del este',
    description: 'Nuestra sede más reciente. Más posibilidades para guardar y crecer.',
    lat: 10.489,
    lng: -66.8103,
    directions: 'https://maps.app.goo.gl/p1SH5NsHKkdQphuv7',
  },
] as const;

export const services = [
  {
    slug: 'minidepositos',
    title: 'Minidepósitos',
    range: 'DESDE 10 M²',
    color: 'orange',
    description:
      'Para esa mudanza, los muebles que quieres conservar o un poco más de espacio en casa.',
    headline: 'Un espacio extra. Una preocupación menos.',
    intro:
      'Espacios desde 10 m² para mudanzas, exceso de muebles o guardar lo que no usas todos los días. En nuestras tres sedes de Caracas, con vigilancia 24 horas.',
    detail:
      'Guarda lo que no necesitas a diario y recupera espacio para lo que sí. Una solución flexible para particulares y pequeños comerciantes, con servicios incluidos.',
    useCases: [
      'Mudanzas y remodelaciones',
      'Muebles y objetos personales',
      'Inventario de pequeños comercios',
    ],
    sizes: ['10 m²', '15–20 m²', '30–40 m²'],
  },
  {
    slug: 'ofidepositos',
    title: 'Ofidepósitos',
    range: 'DESDE 20 M²',
    color: 'yellow',
    description: 'Tu oficina y tu inventario, en el mismo lugar. Menos vueltas, más posibilidades.',
    headline: 'Tu negocio, todo en un mismo lugar.',
    intro:
      'Depósito con oficina propia dentro del mismo espacio. Guarda archivo o mercancía y gestiona tu negocio desde ahí mismo. Desde 20 m² en Caracas.',
    detail:
      'Un espacio para trabajar, recibir clientes y gestionar documentos junto a tu mercancía. El punto de encuentro entre una oficina y un depósito.',
    useCases: ['Archivo y documentación', 'Pequeñas empresas', 'Gestión y despacho de paquetes'],
    sizes: ['20 m²', '30–40 m²', 'A tu medida'],
  },
  {
    slug: 'por-m2',
    title: 'Depósitos por m²',
    range: 'HASTA 310 M²',
    color: 'cream',
    description: 'Cuando tu negocio crece, tu espacio también. Para mercancía, equipos o carga.',
    headline: 'Piensa en grande. Nosotros hacemos espacio.',
    intro:
      'Espacio a tu medida, desde 40 m² hasta 310 m², para inventario, mercancía o equipos. Con zona de carga y descarga y vigilancia 24 horas.',
    detail:
      'Elige el metraje que necesita tu operación. Espacios para empresas, comercios y servicios de mensajería, con acceso a zonas de carga y estacionamiento.',
    useCases: ['Inventario y mercancía', 'Logística y mensajería', 'Equipos y maquinaria'],
    sizes: ['40–65 m²', '80–150 m²', 'Hasta 310 m²'],
  },
] as const;

export const faqs = [
  {
    category: 'Espacios',
    q: '¿Qué tamaños de depósitos manejan?',
    a: 'Los espacios del catálogo van desde 10 m² hasta 310 m². La disponibilidad y el metraje exacto se confirman al cotizar. Nuestra calculadora te ayuda a tener una primera referencia.',
  },
  {
    category: 'Espacios',
    q: '¿Qué diferencia hay entre un minidepósito y un ofidepósito?',
    a: 'El minidepósito está pensado para almacenar. El ofidepósito incluye un espacio de oficina propio dentro de la unidad, para gestionar tu negocio junto a tu inventario.',
  },
  {
    category: 'Servicios',
    q: '¿Qué servicios están incluidos?',
    a: 'El catálogo contempla agua, electricidad, internet y vigilancia 24 horas. Confirma las condiciones específicas de tu espacio con nuestro equipo.',
  },
  {
    category: 'Servicios',
    q: '¿Cuál es el horario de acceso?',
    a: 'El horario de atención y acceso indicado es de lunes a viernes, de 7:00 a. m. a 5:00 p. m. La vigilancia 24 horas no implica acceso al depósito durante todo el día.',
  },
  {
    category: 'Servicios',
    q: '¿Tienen estacionamiento y zona de carga?',
    a: 'Las tres sedes cuentan con estacionamiento y zona de carga y descarga. Consulta con el equipo las condiciones de acceso para tu vehículo.',
  },
  {
    category: 'Alquiler',
    q: '¿Qué formas de pago aceptan?',
    a: 'Puedes consultar las opciones en bolívares y dólares, así como las condiciones de prepago. Nuestro equipo confirma tarifas, moneda y condiciones en la cotización.',
  },
  {
    category: 'Alquiler',
    q: '¿Puedo alquilar por poco tiempo?',
    a: 'Cuéntanos durante cuánto tiempo necesitas el espacio. El equipo te indicará las modalidades y condiciones disponibles para tu caso.',
  },
  {
    category: 'Espacios',
    q: '¿Atienden a particulares y empresas?',
    a: 'Sí. Hay opciones para mudanzas, objetos personales, archivo, inventario y operaciones de pequeñas y grandes empresas.',
  },
  {
    category: 'Alquiler',
    q: '¿Cómo cotizo o reservo un depósito?',
    a: 'Puedes enviarnos el resultado de la calculadora por WhatsApp o escribirnos desde Contacto. Te ayudamos a revisar el metraje y confirmar disponibilidad antes de contratar.',
  },
  {
    category: 'Calculadora',
    q: '¿El resultado de la calculadora es exacto?',
    a: 'Es una estimación orientativa de superficie, no una simulación exacta de embalaje. Añade un 25 % para circulación y maniobra. Las medidas reales, la altura y lo que se puede apilar cambian el espacio final.',
  },
] as const;
