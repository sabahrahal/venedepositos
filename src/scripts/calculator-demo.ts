import { link } from '../utils/paths';
import { catalog, estimate, formatArea, presets, type ItemId } from '../data/calculator';

const presetNames: Record<string, string> = {
  mudanza: 'Una mudanza',
  negocio: 'Mi negocio',
  archivo: 'Archivo y oficina',
};

class CalculatorDemo extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-demo-preset]');
      if (button?.dataset.demoPreset) this.showPreset(button.dataset.demoPreset);
    });
  }

  private showPreset(id: string) {
    const inventory = presets[id];
    if (!inventory) return;
    const result = estimate(inventory);
    const objects: ItemId[] = [];
    for (const item of catalog) {
      for (let n = 0; n < (inventory[item.id] || 0) && objects.length < 24; n++) {
        objects.push(item.id);
      }
    }

    const scene = this.querySelector<SVGGElement>('[data-demo-objects]')!;
    scene.replaceChildren(
      ...objects.map((itemId, index) => {
        const columns = objects.length > 12 ? 6 : 4;
        const size = objects.length > 12 ? 53 : 76;
        const row = Math.floor(index / columns);
        const col = index % columns;
        const step = columns === 6 ? 28 : 40;
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute(
          'transform',
          `translate(${210 + (col - row) * step - size / 2} ${70 + (col + row) * step * 0.53})`,
        );
        const art = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        art.setAttribute('viewBox', '0 0 100 100');
        art.setAttribute('width', String(size));
        art.setAttribute('height', String(size));
        art.classList.add('demo-object');
        art.style.setProperty('--drop-delay', `${Math.min(index * 0.045, 0.7)}s`);
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', `#object-${itemId}`);
        art.append(use);
        group.append(art);
        return group;
      }),
    );

    this.querySelectorAll<HTMLButtonElement>('[data-demo-preset]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.demoPreset === id));
    });
    this.querySelector<HTMLElement>('[data-demo-empty]')!.hidden = true;
    this.querySelector('[data-demo-count]')!.textContent = `${result.count} objetos`;
    this.querySelector('[data-demo-total]')!.textContent =
      `${formatArea(result.total)} M² ESTIMADOS`;
    this.querySelector('[data-demo-name]')!.textContent = presetNames[id];
    this.querySelector<HTMLAnchorElement>('[data-demo-continue]')!.href =
      link(`/calculadora/?preset=${encodeURIComponent(id)}`);
    this.querySelector('[data-demo-status]')!.textContent =
      `${presetNames[id]}: ${result.count} objetos y ${formatArea(result.total)} metros cuadrados estimados.`;
  }
}

if (!customElements.get('calculator-demo'))
  customElements.define('calculator-demo', CalculatorDemo);
