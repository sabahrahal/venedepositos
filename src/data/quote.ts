import { catalog, estimate, formatArea, sanitizeInventory, type Inventory } from './calculator';

export const quoteOptions = {
  services: [
    { value: 'minidepositos', label: 'Minidepósito', detail: 'Desde 10 m²' },
    { value: 'ofidepositos', label: 'Ofidepósito', detail: 'Depósito + oficina' },
    { value: 'por-m2', label: 'Depósito por m²', detail: 'Para operaciones de mayor tamaño' },
    { value: 'por-definir', label: 'Aún no lo sé', detail: 'Te ayudamos a elegir' },
  ],
  currencies: [
    { value: 'usd-efectivo', label: 'Dólares en efectivo' },
    { value: 'bolivares', label: 'Bolívares' },
    { value: 'por-definir', label: 'Quiero conocer las opciones' },
  ],
  paymentPlans: [
    { value: 'contado', label: 'De contado' },
    { value: 'plazos', label: 'A plazos' },
    { value: 'por-definir', label: 'Por definir' },
  ],
} as const;

export type QuoteDraft = {
  inventory: Inventory;
  service: string;
  location: string;
  start: string;
  duration: string;
  currency: string;
  paymentPlan: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
};

const clean = (value: string, max = 180) => value.trim().replace(/\s+/g, ' ').slice(0, max);
const labelFor = (items: readonly { value: string; label: string }[], value: string) =>
  items.find((item) => item.value === value)?.label || 'Por definir';

export function quoteSummary(input: QuoteDraft) {
  const inventory = sanitizeInventory(input.inventory);
  const result = estimate(inventory);
  const serviceLabel = input.service
    ? labelFor(quoteOptions.services, input.service)
    : result.count
      ? 'A confirmar según cálculo y uso'
      : 'Por definir';
  const lines = [
    'Hola, completé la cotización guiada en Venedepósitos.',
    '',
    `Nombre: ${clean(input.name, 80)}`,
    `Teléfono: ${clean(input.phone, 40)}`,
  ];
  if (input.email) lines.push(`Correo: ${clean(input.email, 120)}`);
  lines.push(
    '',
    `Tipo de espacio: ${serviceLabel}`,
    `Sede preferida: ${clean(input.location, 80) || 'Por definir'}`,
    `Cuándo lo necesita: ${clean(input.start, 80) || 'Por definir'}`,
    `Tiempo estimado: ${clean(input.duration, 80) || 'Por definir'}`,
  );
  if (result.count) {
    lines.push(
      `Objetos calculados: ${result.count}`,
      ...Object.entries(result.inventory).map(([id, quantity]) => {
        const item = catalog.find((candidate) => candidate.id === id)!;
        return `• ${quantity} × ${item.name}`;
      }),
      `Superficie estimada: ${formatArea(result.total)} m²`,
      `Tamaño orientativo: ${result.tier ? `${result.tier} m²` : 'consulta a medida'}`,
    );
  } else {
    lines.push('Lista de objetos: pendiente');
  }
  lines.push(
    '',
    `Moneda preferida: ${labelFor(quoteOptions.currencies, input.currency)}`,
    `Modalidad preferida: ${labelFor(quoteOptions.paymentPlans, input.paymentPlan)}`,
  );
  if (input.notes) lines.push('', `Comentario: ${clean(input.notes, 500)}`);
  lines.push('', '¿Pueden confirmar disponibilidad, tarifa y condiciones?');
  return lines.join('\n');
}
