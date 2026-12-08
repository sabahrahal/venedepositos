import { link } from '../utils/paths';
import {
  catalog,
  estimate,
  sanitizeInventory,
  presets,
  formatArea,
  inventorySummary,
  MAX_QUANTITY,
  STORAGE_KEY,
  type Inventory,
  type ItemId,
} from '../data/calculator';

class SpaceCalculator extends HTMLElement {
  private inventory: Inventory = {};
  private category = 'Todos';
  private search = '';
  private feedbackTimer?: ReturnType<typeof setTimeout>;
  private query<T extends Element = HTMLElement>(selector: string) {
    return this.querySelector<T>(selector)!;
  }
  connectedCallback() {
    const params = new URLSearchParams(location.search);
    const embedded = this.dataset.mode === 'embedded';
    try {
      if (!embedded && params.has('items'))
        this.inventory = sanitizeInventory(JSON.parse(params.get('items')!.slice(0, 4000)));
      else if (!embedded && params.get('preset') && presets[params.get('preset')!])
        this.inventory = { ...presets[params.get('preset')!] };
      else
        this.inventory = sanitizeInventory(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
    } catch {
      this.inventory = {};
    }
    // Query parameters are an initial import. Clear them so reset + reload stays reset.
    if (!embedded && (params.has('items') || params.has('preset'))) {
      params.delete('items');
      params.delete('preset');
      history.replaceState(
        null,
        '',
        `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`,
      );
    }
    this.addEventListener('click', (e) => {
      const button = (e.target as Element).closest<HTMLButtonElement>('button');
      if (!button) return;
      if (embedded) e.preventDefault();
      if (button.dataset.increment) this.change(button.dataset.increment as ItemId, 1);
      if (button.dataset.decrement) this.change(button.dataset.decrement as ItemId, -1);
      if (button.dataset.filter) {
        this.category = button.dataset.filter;
        this.filter();
      }
      if (button.dataset.preset) {
        this.inventory = { ...presets[button.dataset.preset] };
        this.update();
        this.notify('Lista de ejemplo cargada. Puedes ajustar las cantidades.');
      }
    });
    this.query<HTMLInputElement>('[data-search]').addEventListener('input', (e) => {
      this.search = (e.target as HTMLInputElement).value;
      this.filter();
    });
    this.querySelectorAll<HTMLInputElement>('[data-quantity]').forEach((input) =>
      input.addEventListener('change', () => {
        this.inventory = sanitizeInventory({
          ...this.inventory,
          [input.dataset.quantity!]: Number(input.value),
        });
        this.update();
      }),
    );
    const dialog = this.query<HTMLDialogElement>('.reset-dialog');
    this.query('[data-reset]').addEventListener('click', () => {
      if (estimate(this.inventory).count) dialog.showModal();
    });
    this.query('[data-cancel-reset]').addEventListener('click', () => dialog.close());
    this.query('[data-confirm-reset]').addEventListener('click', () => {
      this.inventory = {};
      this.update();
      dialog.close();
      this.notify('Tu lista está vacía. Puedes empezar de nuevo.');
    });
    this.query('[data-copy]').addEventListener('click', () => void this.copy(false));
    this.query('[data-share]').addEventListener('click', () => void this.copy(true));
    this.query('[data-quote]').addEventListener('click', (e) => {
      const result = estimate(this.inventory);
      if (!result.count) {
        e.preventDefault();
        this.notify('Agrega al menos un objeto para cotizar.');
        this.query<HTMLButtonElement>('[data-increment]').focus();
      } else if (this.dataset.mode === 'embedded') {
        e.preventDefault();
        this.dispatchEvent(
          new CustomEvent('calculator:commit', {
            bubbles: true,
            detail: { inventory: { ...this.inventory } },
          }),
        );
      }
    });
    this.update();
    const dock = this.query<HTMLElement>('.mobile-calculator-dock');
    let inventoryVisible = false;
    const inventoryObserver = new IntersectionObserver((entries) => {
      inventoryVisible = entries[0].isIntersecting;
      dock.hidden = !inventoryVisible;
    });
    inventoryObserver.observe(this.query('.inventory-panel'));
  }
  public setInventory(value: Inventory) {
    this.inventory = sanitizeInventory(value);
    this.update();
  }
  public getInventory() {
    return { ...this.inventory };
  }
  private change(id: ItemId, direction: number) {
    this.inventory = sanitizeInventory({
      ...this.inventory,
      [id]: (this.inventory[id] || 0) + direction,
    });
    this.update();
    const item = catalog.find((i) => i.id === id)!;
    this.notify(
      `${item.name}: ${this.inventory[id] || 0}. Espacio estimado: ${formatArea(estimate(this.inventory).total)} metros cuadrados.`,
    );
  }
  private update() {
    const result = estimate(this.inventory);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.inventory));
    } catch {
      /* Storage is optional; calculation remains available. */
    }
    this.querySelectorAll<HTMLInputElement>('[data-quantity]').forEach((input) => {
      const id = input.dataset.quantity as ItemId;
      const q = this.inventory[id] || 0;
      input.value = String(q);
      this.query<HTMLButtonElement>(`[data-decrement="${id}"]`).disabled = q === 0;
      this.query<HTMLButtonElement>(`[data-increment="${id}"]`).disabled = q >= MAX_QUANTITY;
      this.query(`[data-item="${id}"]`).classList.toggle('selected', q > 0);
    });
    this.query('[data-total]').textContent = formatArea(result.total);
    this.query('[data-mobile-total]').textContent = `${formatArea(result.total)} m²`;
    this.query('[data-recommendation]').textContent = !result.count
      ? 'Empecemos con tu lista'
      : result.overflow
        ? 'Un espacio a tu medida'
        : `${result.tier} m² · ${result.tier! < 40 ? 'Minidepósito' : 'Depósito'}`;
    this.query<HTMLElement>('.capacity-meter span').style.width = `${result.utilization}%`;
    this.query('[data-capacity]').textContent = result.overflow
      ? 'Superas los 310 m². Revisemos tu caso juntos.'
      : result.count
        ? `${result.utilization} % del espacio recomendado · sujeto a disponibilidad`
        : 'La recomendación se ajusta al agregar objetos.';
    const quote = this.query<HTMLAnchorElement>('[data-quote]');
    quote.setAttribute('aria-disabled', String(!result.count));
    const quoteUrl = new URL(link('/cotizar/'), location.origin);
    quoteUrl.searchParams.set('items', JSON.stringify(this.inventory));
    quote.href = result.count ? `${quoteUrl.pathname}${quoteUrl.search}` : link('/cotizar/');
    if (result.count) {
      quote.removeAttribute('target');
      quote.removeAttribute('rel');
    } else {
      quote.removeAttribute('target');
    }
    this.query<HTMLButtonElement>('[data-reset]').disabled = !result.count;
    this.query<HTMLButtonElement>('[data-copy]').disabled = !result.count;
    this.query<HTMLButtonElement>('[data-share]').disabled = !result.count;
    this.renderScene();
    this.dispatchEvent(
      new CustomEvent('calculator:change', {
        bubbles: true,
        detail: { inventory: { ...this.inventory } },
      }),
    );
  }
  private renderScene() {
    const result = estimate(this.inventory);
    const scene = this.query<SVGGElement>('.scene-objects');
    const objects: { key: string; id: ItemId }[] = [];
    for (const item of catalog)
      for (let n = 0; n < (this.inventory[item.id] || 0) && objects.length < 24; n++)
        objects.push({ key: `${item.id}-${n}`, id: item.id });
    const keys = new Set(objects.map((o) => o.key));
    scene.querySelectorAll<SVGGElement>('[data-key]').forEach((el) => {
      if (!keys.has(el.dataset.key!)) el.remove();
    });
    const columns = objects.length > 12 ? 6 : 4;
    const size = objects.length > 12 ? 53 : 76;
    objects.forEach((object, i) => {
      let group = scene.querySelector<SVGGElement>(`[data-key="${object.key}"]`);
      if (!group) {
        group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.dataset.key = object.key;
        const art = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        art.setAttribute('viewBox', '0 0 100 100');
        art.classList.add('scene-object');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', `#object-${object.id}`);
        art.append(use);
        group.append(art);
        scene.append(group);
      }
      const row = Math.floor(i / columns),
        col = i % columns;
      const step = columns === 6 ? 28 : 40;
      group.setAttribute(
        'transform',
        `translate(${210 + (col - row) * step - size / 2} ${70 + (col + row) * step * 0.53})`,
      );
      const art = group.firstElementChild!;
      art.setAttribute('width', String(size));
      art.setAttribute('height', String(size));
      scene.append(group);
    });
    this.query<HTMLElement>('.scene-empty').hidden = result.count > 0;
    this.query('[data-scene-count]').textContent =
      `${result.count} ${result.count === 1 ? 'objeto' : 'objetos'}`;
    this.query('[data-scene-extra]').textContent =
      result.count > 24
        ? `Se muestran 24 de ${result.count} objetos; todos cuentan en el cálculo.`
        : '';
    this.query('[data-scene-dimension]').textContent = result.count
      ? `${formatArea(result.total)} M² ESTIMADOS`
      : 'TU ESPACIO, PASO A PASO';
    this.query('.mobile-scene-objects').replaceChildren(
      ...[...scene.children].map((child) => child.cloneNode(true)),
    );
  }
  private filter() {
    const normalize = (s: string) =>
      s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    let visible = 0;
    this.querySelectorAll<HTMLElement>('[data-item]').forEach((card) => {
      card.hidden =
        !(this.category === 'Todos' || card.dataset.category === this.category) ||
        !normalize(card.dataset.name!).includes(normalize(this.search));
      if (!card.hidden) visible++;
    });
    this.query<HTMLElement>('.no-results').hidden = visible > 0;
    this.querySelectorAll<HTMLElement>('[data-filter]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.filter === this.category)),
    );
  }
  private notify(message: string) {
    clearTimeout(this.feedbackTimer);
    this.query('[data-feedback]').textContent = message;
    this.feedbackTimer = setTimeout(() => {
      this.query('[data-feedback]').textContent = '';
    }, 6000);
  }
  private async copy(share: boolean) {
    if (!estimate(this.inventory).count) return;
    const url = new URL(link('/calculadora/'), location.origin);
    url.searchParams.set('items', JSON.stringify(this.inventory));
    try {
      await navigator.clipboard.writeText(share ? url.href : inventorySummary(this.inventory));
      this.notify(
        share ? 'Enlace copiado. Quien lo abra verá tu lista de objetos.' : 'Resumen copiado.',
      );
    } catch {
      this.notify(
        'Tu navegador no permite copiar. Puedes enviar la lista desde «Cotizar este espacio».',
      );
    }
  }
}
customElements.define('space-calculator', SpaceCalculator);
