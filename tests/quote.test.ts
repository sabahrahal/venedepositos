import test from 'node:test';
import assert from 'node:assert/strict';
import { quoteSummary } from '../src/data/quote.ts';

test('quote summary includes calculator and commercial preferences without inventing a discount', () => {
  const summary = quoteSummary({
    inventory: { sofa: 1, cajaM: 2 },
    service: 'minidepositos',
    location: 'La Candelaria',
    start: 'Durante este mes',
    duration: '2 a 3 meses',
    currency: 'usd-efectivo',
    paymentPlan: 'contado',
    name: 'Cliente de prueba',
    phone: '+58 412 000 0000',
    notes: 'Necesito confirmar acceso.',
  });
  assert.match(summary, /Tipo de espacio: Minidepósito/);
  assert.match(summary, /• 1 × Sofá/);
  assert.match(summary, /• 2 × Caja mediana/);
  assert.match(summary, /Superficie estimada: 4,5 m²/);
  assert.match(summary, /Moneda preferida: Dólares en efectivo/);
  assert.match(summary, /Modalidad preferida: De contado/);
  assert.doesNotMatch(summary, /descuento/i);
});
