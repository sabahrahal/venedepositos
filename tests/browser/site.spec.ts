import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
// Deterministic tiles: do not request community map servers from automated tests.
test.beforeEach(async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#ddd"/><path d="M0 128h256M128 0v256" stroke="#999"/></svg>',
    }),
  );
});
const routes = [
  '/',
  '/depositos/',
  '/depositos/minidepositos/',
  '/depositos/ofidepositos/',
  '/depositos/por-m2/',
  '/ubicaciones/',
  '/ubicaciones/candelaria/',
  '/ubicaciones/cortijos/',
  '/ubicaciones/lebrun/',
  '/calculadora/',
  '/cotizar/',
  '/preguntas-frecuentes/',
  '/contacto/',
  '/privacidad/',
];
test('every page renders, has unique metadata and fits the viewport', async ({
  page,
}, testInfo) => {
  const titles = new Set<string>();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    const title = await page.title();
    expect(titles.has(title), route).toBe(false);
    titles.add(title);
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      route,
    ).toBe(true);
    await expect(page.locator('body')).not.toContainText('{{');
  }
  expect(errors).toEqual([]);
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `artifacts/home-${testInfo.project.name}.png`,
    fullPage: true,
    animations: 'disabled',
  });
  await page.screenshot({
    path: `artifacts/home-viewport-${testInfo.project.name}.png`,
    animations: 'disabled',
  });
});
test('calculator edits, filters, persists, shares correct quotation and resets', async ({
  page,
}, testInfo) => {
  await page.goto('/calculadora/');
  await expect(page.locator('.inventory-heading .eyebrow')).toHaveText('LO QUE VAS A GUARDAR');
  await expect(page.locator('.scene-header .eyebrow')).toHaveText('TU DEPÓSITO EN VIVO');
  await expect(page.locator('[data-feedback]')).toBeHidden();
  await page.getByRole('button', { name: 'Agregar Sofá', exact: true }).click();
  await expect(page.locator('[data-total]')).toHaveText('3,8');
  await page.getByRole('button', { name: 'Agregar Cama', exact: true }).click();
  await expect(page.locator('[data-total]')).toHaveText('8,8');
  await expect(page.locator('.scene-objects > g')).toHaveCount(2);
  await expect(page.locator('[data-quote]')).toHaveAttribute('href', /\/cotizar\/\?items=/);
  const href = await page.locator('[data-quote]').getAttribute('href');
  expect(decodeURIComponent(href!)).toContain('"sofa":1');
  await page.reload();
  await expect(page.getByLabel('Cantidad de Sofá', { exact: true })).toHaveValue('1');
  await page.getByRole('searchbox').fill('sofa');
  await expect(page.locator('.object-card:visible')).toHaveCount(1);
  await page.getByRole('searchbox').fill('');
  await page.getByRole('button', { name: 'Una mudanza', exact: true }).click();
  await expect(page.locator('[data-total]')).toHaveText('18');
  await page.getByRole('button', { name: 'Copiar resumen' }).click();
  const feedback = page.locator('[data-feedback]');
  await expect(feedback).not.toBeEmpty();
  await expect(feedback).toHaveCSS('background-color', 'rgba(28, 23, 18, 0.97)');
  if (testInfo.project.name === 'mobile') {
    const feedbackBox = await feedback.boundingBox();
    expect(feedbackBox).not.toBeNull();
    expect(feedbackBox!.x).toBeGreaterThanOrEqual(0);
    expect(feedbackBox!.x + feedbackBox!.width).toBeLessThanOrEqual(390);
  }
  await page.locator('#mi-deposito').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({
    path: `artifacts/calculator-${testInfo.project.name}.png`,
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('button', { name: 'Vaciar', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Conservar lista' }).click();
  await expect(page.locator('[data-total]')).toHaveText('18');
  await page.getByRole('button', { name: 'Vaciar', exact: true }).click();
  await page.getByRole('button', { name: 'Vaciar lista', exact: true }).click();
  await expect(page.locator('[data-total]')).toHaveText('0');
  await expect(page.locator('.scene-objects > g')).toHaveCount(0);
});
test('home calculator demo previews presets before opening the calculator', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('calculator-demo');
  await demo.getByRole('button', { name: /Una mudanza/ }).click();
  await expect(demo.locator('[data-demo-count]')).toHaveText('13 objetos');
  await expect(demo.locator('[data-demo-total]')).toHaveText('18 M² ESTIMADOS');
  await expect(demo.locator('[data-demo-objects] > g')).toHaveCount(13);
  await expect(demo.getByRole('button', { name: /Una mudanza/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(demo.locator('[data-demo-continue]')).toHaveAttribute(
    'href',
    '/calculadora/?preset=mudanza',
  );
  await demo.getByRole('button', { name: /Mi negocio/ }).click();
  await expect(demo.locator('[data-demo-count]')).toHaveText('19 objetos');
  await expect(demo.locator('[data-demo-objects] > g')).toHaveCount(19);
  await expect(demo.getByRole('button', { name: /Una mudanza/ })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});
test('shared inventory clamps malicious input and reset survives reload', async ({ page }) => {
  await page.goto(
    `/calculadora/?items=${encodeURIComponent(JSON.stringify({ sofa: 999, cama: -1, unknown: 2 }))}`,
  );
  await expect(page.getByLabel('Cantidad de Sofá', { exact: true })).toHaveValue('99');
  await expect(page.locator('[data-recommendation]')).toHaveText('Un espacio a tu medida');
  await expect(page.locator('.scene-objects > g')).toHaveCount(24);
  await page.getByRole('button', { name: 'Vaciar', exact: true }).click();
  await page.getByRole('button', { name: 'Vaciar lista', exact: true }).click();
  await page.reload();
  await expect(page.locator('[data-total]')).toHaveText('0');
});
test('guided quote keeps context, validates steps and prepares a complete WhatsApp message', async ({
  page,
}, testInfo) => {
  await page.goto('/calculadora/');
  await page.getByRole('button', { name: 'Agregar Sofá', exact: true }).click();
  await page.locator('[data-quote]').click();
  await expect(page).toHaveURL(/\/cotizar\/$/);
  await expect(page.locator('[data-step-label]')).toHaveText('Paso 2 de 4');
  const calculation = page.locator('[data-calculation-summary]:visible');
  await expect(calculation.locator('[data-calculation-count]')).toContainText('1 objeto');
  await calculation.locator('summary').click();
  await expect(calculation.locator('[data-inventory-list]')).toContainText('1 × Sofá');
  await calculation.locator('[data-edit-calculation]').click();
  await expect(page.locator('[data-step-label]')).toHaveText('Paso 1 de 4');
  await expect(page.locator('[data-embedded-calculator]')).toBeVisible();
  await expect(page.getByLabel('Cantidad de Sofá', { exact: true })).toHaveValue('1');
  await page.getByRole('button', { name: 'Agregar Cama', exact: true }).click();
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Copiar resumen' }).click();
    const feedback = page.locator('[data-embedded-calculator] [data-feedback]');
    await expect(feedback).not.toBeEmpty();
    await expect(feedback).toHaveCSS('position', 'fixed');
    await expect(feedback).toHaveCSS('background-color', 'rgba(28, 23, 18, 0.97)');
    const feedbackBox = await feedback.boundingBox();
    expect(feedbackBox).not.toBeNull();
    expect(feedbackBox!.x).toBeGreaterThanOrEqual(0);
    expect(feedbackBox!.x + feedbackBox!.width).toBeLessThanOrEqual(390);
    const calculatorActions = page.locator('.mobile-embedded-actions');
    await expect(calculatorActions).toBeVisible();
    await expect(calculatorActions).toHaveCSS('position', 'fixed');
    await calculatorActions.getByRole('button', { name: 'Usar este cálculo' }).click();
  } else {
    await page.getByRole('link', { name: 'Usar este cálculo' }).click();
  }
  await expect(page.locator('[data-step-label]')).toHaveText('Paso 2 de 4');
  await expect(page.getByText('¿Qué tipo de espacio buscas?')).not.toBeVisible();
  await page.getByLabel('Sede preferida').selectOption('La Candelaria');
  await page.getByLabel('¿Cuándo lo necesitas?').selectOption('Durante este mes');
  await page.getByLabel('¿Durante cuánto tiempo?').selectOption('2 a 3 meses');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByText('Dólares en efectivo', { exact: true }).click();
  await page.getByText('De contado', { exact: true }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel('Nombre Obligatorio').fill('Cliente de prueba');
  await page.getByLabel('Teléfono Obligatorio').fill('+58 412 000 0000');
  const send = page.getByRole('link', { name: 'Enviar cotización por WhatsApp' });
  await expect(send).toHaveAttribute('aria-disabled', 'false');
  const href = decodeURIComponent((await send.getAttribute('href'))!);
  expect(href).toContain('Tipo de espacio: A confirmar según cálculo y uso');
  expect(href).toContain('• 1 × Sofá');
  expect(href).toContain('• 1 × Cama');
  expect(href).toContain('Superficie estimada: 8,8 m²');
  expect(href).toContain('Moneda preferida: Dólares en efectivo');
  await page.screenshot({
    path: `artifacts/quote-${testInfo.project.name}.png`,
    fullPage: true,
    animations: 'disabled',
  });
});
test('direct quote entry makes the calculator prominent and allows orientation without it', async ({
  page,
}, testInfo) => {
  await page.goto('/calculadora/');
  await page.getByRole('button', { name: 'Agregar Sofá', exact: true }).click();
  await page.goto('/cotizar/');
  await expect(page.locator('[data-step-label]')).toHaveText('Paso 1 de 5');
  await expect(page.getByRole('button', { name: /Calcular con mis objetos/ })).toBeVisible();
  await page.getByRole('button', { name: /Calcular con mis objetos/ }).click();
  await expect(page.locator('[data-embedded-calculator]')).toBeVisible();
  if (testInfo.project.name === 'mobile') {
    const formBox = await page.locator('.quote-card form').boundingBox();
    const estimateBox = await page
      .locator('[data-embedded-calculator] .estimate-panel')
      .boundingBox();
    expect(formBox).not.toBeNull();
    expect(estimateBox).not.toBeNull();
    const leftGutter = estimateBox!.x - formBox!.x;
    const rightGutter = formBox!.x + formBox!.width - estimateBox!.x - estimateBox!.width;
    expect(Math.abs(leftGutter - rightGutter)).toBeLessThan(2);
    const searchBox = await page.locator('[data-embedded-calculator] .search-box').boundingBox();
    const catalogBox = await page.locator('[data-embedded-calculator] .catalog-grid').boundingBox();
    expect(searchBox).not.toBeNull();
    expect(catalogBox).not.toBeNull();
    expect(Math.abs(searchBox!.x - catalogBox!.x)).toBeLessThan(2);
    expect(
      Math.abs(searchBox!.x + searchBox!.width - catalogBox!.x - catalogBox!.width),
    ).toBeLessThan(2);
    await page.locator('[data-embedded-calculator] .catalog-grid').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `artifacts/quote-calculator-${testInfo.project.name}.png`,
      animations: 'disabled',
    });
    const calculatorActions = page.locator('.mobile-embedded-actions');
    const initialBox = await calculatorActions.boundingBox();
    await page.evaluate(() => window.scrollBy(0, 500));
    const scrolledBox = await calculatorActions.boundingBox();
    expect(initialBox).not.toBeNull();
    expect(scrolledBox).not.toBeNull();
    expect(Math.abs(scrolledBox!.y - initialBox!.y)).toBeLessThan(2);
    await calculatorActions.getByRole('button', { name: 'Volver' }).click();
  } else {
    await page.getByRole('button', { name: 'Elegir otra opción' }).click();
  }
  await page.getByRole('button', { name: /Continuar sin cálculo/ }).click();
  await expect(page.locator('[data-step-label]')).toHaveText('Paso 2 de 5');
  await expect(page.locator('[data-calculation-summary]:visible')).toHaveCount(0);
  if (testInfo.project.name === 'mobile') {
    const flowActions = page.locator('[data-flow-actions]');
    await expect(flowActions).toBeVisible();
    await expect(flowActions).toHaveCSS('position', 'fixed');
    await expect(flowActions.getByRole('button', { name: 'Volver' })).toBeVisible();
    await expect(flowActions.getByRole('button', { name: 'Continuar' })).toBeVisible();
  }
});
test('service and location entry points preserve their context', async ({ page }) => {
  await page.goto('/cotizar/?service=ofidepositos&sede=Los%20Cortijos');
  await page.getByRole('button', { name: /Continuar sin cálculo/ }).click();
  await expect(page.getByRole('radio', { name: /Ofidepósito/ })).toBeChecked();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByLabel('Sede preferida')).toHaveValue('Los Cortijos');
});
test('guided quote sanitizes imported calculator inventory', async ({ page }) => {
  await page.goto(
    `/cotizar/?items=${encodeURIComponent(JSON.stringify({ sofa: 999, cama: -2, unknown: 4 }))}`,
  );
  await expect(page.locator('[data-step-label]')).toHaveText('Paso 2 de 4');
  const calculation = page.locator('[data-calculation-summary]:visible');
  await expect(calculation.locator('[data-calculation-size]')).toHaveText('Espacio a medida');
  await expect(calculation.locator('[data-calculation-count]')).toContainText('99 objetos');
  await calculation.locator('summary').click();
  await expect(calculation.locator('[data-inventory-list] li')).toHaveText(['99 × Sofá']);
});
test('contact validates and never claims a send without configuration', async ({ page }) => {
  await page.goto('/contacto/');
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel('Nombre', { exact: false }).fill('Prueba local');
  await page.getByLabel('Teléfono', { exact: false }).fill('+58 412 123 4567');
  await page.getByLabel('Correo electrónico', { exact: false }).fill('prueba@example.com');
  await page.locator('#consent').check();
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.locator('.form-status')).toHaveText('La solicitud no se ha enviado.');
  await expect(page.getByRole('link', { name: 'Continuar por WhatsApp' })).toBeVisible();
});
test('navigation, focus and FAQ work with keyboard and touch', async ({ page }, testInfo) => {
  await page.goto('/');
  if (testInfo.project.name === 'mobile') {
    const menuToggle = page.getByRole('button', { name: 'Abrir menú' });
    const toggleBox = await menuToggle.boundingBox();
    await expect(page.locator('.floating-whatsapp .whatsapp-mark')).toBeVisible();
    await expect(page.locator('.floating-whatsapp')).toHaveCSS(
      'background-color',
      'rgb(255, 111, 15)',
    );
    await menuToggle.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    const closeBox = await page.getByRole('button', { name: 'Cerrar menú' }).boundingBox();
    expect(toggleBox).not.toBeNull();
    expect(closeBox).not.toBeNull();
    expect(Math.abs(toggleBox!.x - closeBox!.x)).toBeLessThan(2);
    expect(Math.abs(toggleBox!.y - closeBox!.y)).toBeLessThan(2);
    await page.screenshot({
      path: `artifacts/mobile-menu-${testInfo.project.name}.png`,
      animations: 'disabled',
    });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeFocused();
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page
      .getByRole('dialog')
      .getByRole('link', { name: 'Minidepósitos', exact: true })
      .click();
    await expect(page).toHaveURL(/minidepositos/);
  } else {
    await page.getByRole('button', { name: 'Mostrar depósitos', exact: true }).click();
    await expect(page.locator('.submenu').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.submenu').first()).not.toBeVisible();
  }
  await page.goto('/preguntas-frecuentes/');
  await page.getByRole('button', { name: 'Servicios', exact: true }).click();
  await expect(page.locator('.faq-item:visible')).toHaveCount(3);
  await page.locator('.faq-item:visible summary').first().click();
  await expect(page.locator('.faq-item[open] p')).toBeVisible();
});
test('core screens have no serious accessibility violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of ['/', '/calculadora/', '/cotizar/', '/contacto/']) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(
      results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => n.target),
      })),
      route,
    ).toEqual([]);
  }
});
test('small screens and reduced motion remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of ['/', '/calculadora/', '/cotizar/', '/contacto/']) {
    await page.goto(route);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      route,
    ).toBe(true);
  }
});
test('tablet layouts and map selection work', async ({ page }, testInfo) => {
  for (const width of [768, 1024]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [
      '/',
      '/calculadora/',
      '/cotizar/',
      '/depositos/minidepositos/',
      '/contacto/',
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${route} at ${width}`,
      ).toBe(true);
    }
  }
  await page.goto('/ubicaciones/');
  await page.locator('.map-canvas').scrollIntoViewIfNeeded();
  await expect(page.locator('.leaflet-container')).toBeVisible();
  await page.locator('[data-location="lebrun"] > p').click();
  await expect(page.locator('[data-select="lebrun"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-select="cortijos"]').click();
  await expect(page.locator('[data-select="cortijos"]')).toHaveAttribute('aria-pressed', 'true');
  const popup = page.locator('.leaflet-popup-content').filter({ hasText: 'Los Cortijos' });
  await expect(popup).toContainText('Los Cortijos');
  await expect(popup).toContainText('+58 412-935-0326');
  await expect(popup).toContainText('Lunes a viernes · 7:00 a. m. – 5:00 p. m.');
  await expect(popup.getByRole('link', { name: 'WhatsApp' })).toBeVisible();
  await expect(page.locator('.vd-map-marker img')).toHaveCount(3);
  await expect(page.locator('.marker-name')).toHaveText([
    'La Candelaria',
    'Los Cortijos',
    'La Lebrun',
  ]);
  await page.screenshot({
    path: `artifacts/map-${testInfo.project.name}.png`,
    animations: 'disabled',
  });
});
test('unavailable map tiles leave a usable fallback', async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (route) => route.abort());
  await page.goto('/ubicaciones/');
  await page.locator('.map-canvas').scrollIntoViewIfNeeded();
  await expect(page.locator('.map-status')).toContainText('No se pudo cargar el mapa');
  await expect(page.getByRole('link', { name: 'Cómo llegar', exact: true })).toHaveCount(3);
});
