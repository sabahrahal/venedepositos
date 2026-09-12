export const catalog = [
  { id: 'sofa', name: 'Sofá', category: 'Muebles', area: 3, color: 'orange' },
  { id: 'cama', name: 'Cama', category: 'Muebles', area: 4, color: 'yellow' },
  { id: 'mesa', name: 'Mesa + sillas', category: 'Muebles', area: 2.5, color: 'cream' },
  { id: 'estanteria', name: 'Estantería', category: 'Muebles', area: 1.5, color: 'orange' },
  { id: 'nevera', name: 'Nevera', category: 'Electrodomésticos', area: 1.5, color: 'yellow' },
  { id: 'lavadora', name: 'Lavadora', category: 'Electrodomésticos', area: 1, color: 'cream' },
  { id: 'tv', name: 'Televisor', category: 'Electrodomésticos', area: 0.4, color: 'orange' },
  {
    id: 'cocina',
    name: 'Cocina completa',
    category: 'Electrodomésticos',
    area: 6,
    color: 'yellow',
  },
  { id: 'palet', name: 'Palet', category: 'Cajas y logística', area: 1.2, color: 'cream' },
  { id: 'cajaM', name: 'Caja mediana', category: 'Cajas y logística', area: 0.3, color: 'orange' },
  { id: 'cajaG', name: 'Caja grande', category: 'Cajas y logística', area: 0.6, color: 'yellow' },
  { id: 'moto', name: 'Moto', category: 'Cajas y logística', area: 2, color: 'cream' },
] as const;
export type ItemId = (typeof catalog)[number]['id'];
export type Inventory = Partial<Record<ItemId, number>>;
export const TIERS = [10, 15, 20, 25, 30, 40, 50, 65, 80, 100, 150, 200, 250, 310];
export const MAX_QUANTITY = 99;
export const ACCESS_FACTOR = 1.25;
export const STORAGE_KEY = 'venedepositos:inventory:v1';
export const presets: Record<string, Inventory> = {
  mudanza: { sofa: 1, cama: 1, mesa: 1, nevera: 1, lavadora: 1, cajaM: 8 },
  negocio: { estanteria: 3, palet: 4, cajaG: 12 },
  archivo: { estanteria: 4, mesa: 1, cajaM: 16 },
};
export function sanitizeInventory(value: unknown): Inventory {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const clean: Inventory = {};
  for (const item of catalog) {
    const quantity = (value as Record<string, unknown>)[item.id];
    if (typeof quantity === 'number' && Number.isFinite(quantity) && quantity > 0)
      clean[item.id] = Math.min(MAX_QUANTITY, Math.floor(quantity));
  }
  return clean;
}
export function estimate(value: Inventory) {
  const inventory = sanitizeInventory(value);
  const count = Object.values(inventory).reduce((sum, q) => sum + (q || 0), 0);
  const raw =
    Math.round(
      catalog.reduce((sum, item) => sum + (inventory[item.id] || 0) * item.area, 0) * 100,
    ) / 100;
  const total = Math.round(raw * ACCESS_FACTOR * 10) / 10;
  const tier = count ? (TIERS.find((t) => t >= total) ?? null) : null;
  return {
    inventory,
    count,
    raw,
    total,
    tier,
    overflow: count > 0 && tier === null,
    utilization: tier ? Math.min(100, Math.round((total / tier) * 100)) : 0,
  };
}
export const formatArea = (n: number) =>
  new Intl.NumberFormat('es-VE', { maximumFractionDigits: 1 }).format(n);
export function inventorySummary(inventory: Inventory) {
  const result = estimate(inventory);
  return [
    'Hola, calculé mi espacio en Venedepósitos.',
    ...catalog
      .filter((i) => result.inventory[i.id])
      .map((i) => `• ${result.inventory[i.id]} × ${i.name}`),
    `Superficie estimada: ${formatArea(result.total)} m² (incluye 25 % de circulación).`,
    `Tamaño orientativo: ${result.tier ? `${result.tier} m²` : 'consulta a medida'}.`,
    '¿Me ayudan a confirmar espacio y disponibilidad?',
  ].join('\n');
}
