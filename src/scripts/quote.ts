import {
  catalog,
  estimate,
  formatArea,
  sanitizeInventory,
  STORAGE_KEY,
  type Inventory,
} from '../data/calculator';
import { quoteOptions, quoteSummary, type QuoteDraft } from '../data/quote';
import { whatsapp } from '../data/site';

const labels = {
  service: Object.fromEntries(quoteOptions.services.map((item) => [item.value, item.label])),
  currency: Object.fromEntries(quoteOptions.currencies.map((item) => [item.value, item.label])),
  paymentPlan: Object.fromEntries(
    quoteOptions.paymentPlans.map((item) => [item.value, item.label]),
  ),
};

type EmbeddedCalculator = HTMLElement & {
  setInventory(value: Inventory): void;
  getInventory(): Inventory;
};

class QuoteFlow extends HTMLElement {
  private step = 1;
  private calculationAccepted = false;
  private form!: HTMLFormElement;
  private draft: QuoteDraft = {
    inventory: {},
    service: '',
    location: '',
    start: '',
    duration: '',
    currency: '',
    paymentPlan: '',
    name: '',
    phone: '',
    email: '',
    notes: '',
  };

  connectedCallback() {
    this.form = this.querySelector('form')!;
    const params = new URLSearchParams(location.search);
    const importedFromCalculator = params.has('items');
    try {
      this.draft.inventory = importedFromCalculator
        ? sanitizeInventory(JSON.parse(params.get('items')!.slice(0, 4000)))
        : sanitizeInventory(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
    } catch {
      this.draft.inventory = {};
    }
    this.calculationAccepted = importedFromCalculator && this.hasCalculation();
    if (importedFromCalculator) {
      params.delete('items');
      history.replaceState(
        null,
        '',
        `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`,
      );
    }

    const service = params.get('service');
    if (service && quoteOptions.services.some((item) => item.value === service)) {
      (this.form.elements.namedItem('service') as RadioNodeList).value = service;
    }
    const sede = params.get('sede');
    const locationSelect = this.form.elements.namedItem('location') as HTMLSelectElement;
    if (sede && [...locationSelect.options].some((option) => option.value === sede)) {
      locationSelect.value = sede;
    }
    this.syncDraft();

    this.querySelector('[data-open-calculator]')!.addEventListener(
      'click',
      () => void this.openCalculator(),
    );
    this.querySelectorAll('[data-close-calculator]').forEach((button) =>
      button.addEventListener('click', () => this.showEntryOptions()),
    );
    this.querySelector('[data-use-calculation]')!.addEventListener('click', () => {
      this.querySelector<HTMLAnchorElement>('space-calculator [data-quote]')!.click();
    });
    this.querySelector('[data-skip-calculator]')!.addEventListener('click', () => {
      this.draft.inventory = {};
      this.calculationAccepted = false;
      this.renderCalculation();
      this.go(2);
    });
    this.querySelector('[data-next]')!.addEventListener('click', () => this.next());
    this.querySelector('[data-back]')!.addEventListener('click', () => {
      const path = this.flowPath();
      const previous = path[path.indexOf(this.step) - 1];
      if (previous === 1) {
        if (this.hasCalculation()) void this.openCalculator();
        else {
          this.go(1);
          this.showEntryOptions();
        }
      } else if (previous) this.go(previous);
    });
    this.querySelectorAll('[data-edit-calculation]').forEach((button) =>
      button.addEventListener('click', () => void this.openCalculator()),
    );
    this.addEventListener('calculator:change', (event) => {
      if (this.querySelector<HTMLElement>('[data-embedded-calculator]')!.hidden) return;
      this.draft.inventory = sanitizeInventory(
        (event as CustomEvent<{ inventory: Inventory }>).detail.inventory,
      );
      this.renderCalculation();
    });
    this.addEventListener('calculator:commit', (event) => {
      this.draft.inventory = sanitizeInventory(
        (event as CustomEvent<{ inventory: Inventory }>).detail.inventory,
      );
      this.calculationAccepted = this.hasCalculation();
      this.renderCalculation();
      this.go(3);
    });
    this.form.addEventListener('input', () => {
      this.syncDraft();
      this.clearError();
      if (this.step === 5) this.renderSummary();
    });
    this.querySelector<HTMLAnchorElement>('[data-send]')!.addEventListener('click', (event) => {
      const invalid = this.querySelector<HTMLElement>('[data-step="5"] :invalid');
      if (!invalid) return;
      event.preventDefault();
      this.showError('Completa correctamente tu nombre, teléfono y correo antes de continuar.');
      invalid.focus();
    });

    this.renderCalculation();
    this.go(this.calculationAccepted ? 3 : 1);
  }

  private async openCalculator() {
    this.go(1);
    this.querySelector<HTMLElement>('[data-entry-options]')!.hidden = true;
    this.querySelector<HTMLElement>('[data-embedded-calculator]')!.hidden = false;
    await customElements.whenDefined('space-calculator');
    this.querySelector<EmbeddedCalculator>('space-calculator')!.setInventory(this.draft.inventory);
  }

  private showEntryOptions() {
    this.querySelector<HTMLElement>('[data-entry-options]')!.hidden = false;
    this.querySelector<HTMLElement>('[data-embedded-calculator]')!.hidden = true;
    this.querySelector<HTMLButtonElement>('[data-open-calculator]')!.focus();
  }

  private next() {
    const fieldset = this.querySelector<HTMLFieldSetElement>(`[data-step="${this.step}"]`)!;
    const invalid = fieldset.querySelector<HTMLElement>(':invalid');
    if (invalid) {
      this.showError('Completa la selección para continuar.');
      invalid.focus();
      return;
    }
    const path = this.flowPath();
    const next = path[path.indexOf(this.step) + 1];
    if (next) this.go(next);
  }

  private go(step: number) {
    this.step = step;
    this.querySelectorAll<HTMLFieldSetElement>('[data-step]').forEach((fieldset) => {
      fieldset.hidden = Number(fieldset.dataset.step) !== step;
    });
    const names: Record<number, string> = {
      1: 'Define tu espacio',
      2: 'Tipo de depósito',
      3: 'Sede y tiempo',
      4: 'Forma de pago',
      5: 'Datos y resumen',
    };
    const path = this.flowPath();
    const position = path.indexOf(step) + 1;
    this.querySelector('[data-step-label]')!.textContent = `Paso ${position} de ${path.length}`;
    this.querySelector('[data-progress-copy]')!.textContent = names[step];
    this.querySelector<HTMLElement>('[data-progress]')!.style.width =
      `${(position / path.length) * 100}%`;
    this.querySelector<HTMLElement>('[data-flow-actions]')!.hidden = step === 1;
    this.querySelector<HTMLElement>('[data-next]')!.hidden = step === 5;
    this.querySelector<HTMLElement>('[data-send]')!.hidden = step !== 5;
    this.clearError();
    this.renderCalculation();
    if (step === 5) this.renderSummary();
    this.querySelector<HTMLElement>(`[data-step="${step}"]`)!.focus({ preventScroll: true });
  }

  private hasCalculation() {
    return estimate(this.draft.inventory).count > 0;
  }

  private flowPath() {
    return this.calculationAccepted && this.hasCalculation() ? [1, 3, 4, 5] : [1, 2, 3, 4, 5];
  }

  private value(name: string) {
    const control = this.form.elements.namedItem(name) as
      RadioNodeList | HTMLInputElement | HTMLSelectElement;
    return control?.value || '';
  }

  private syncDraft() {
    this.draft = {
      ...this.draft,
      service: this.value('service'),
      location: this.value('location'),
      start: this.value('start'),
      duration: this.value('duration'),
      currency: this.value('currency'),
      paymentPlan: this.value('paymentPlan'),
      name: this.value('name'),
      phone: this.value('phone'),
      email: this.value('email'),
      notes: this.value('notes'),
    };
  }

  private renderCalculation() {
    const result = estimate(this.draft.inventory);
    this.querySelectorAll<HTMLElement>('[data-calculation-summary]').forEach((summary) => {
      summary.hidden = !this.calculationAccepted || !result.count || this.step === 1;
      if (!result.count) return;
      summary.querySelector('[data-calculation-size]')!.textContent = result.tier
        ? `${result.tier} m² orientativos`
        : 'Espacio a medida';
      summary.querySelector('[data-calculation-count]')!.textContent =
        `${result.count} ${result.count === 1 ? 'objeto' : 'objetos'} · ${formatArea(result.total)} m² estimados`;
      const list = summary.querySelector('[data-inventory-list]')!;
      list.replaceChildren(
        ...catalog
          .filter((item) => result.inventory[item.id])
          .map((item) => {
            const li = document.createElement('li');
            const quantity = result.inventory[item.id]!;
            li.textContent = `${quantity} × ${item.name}`;
            return li;
          }),
      );
    });
  }

  private renderSummary() {
    this.syncDraft();
    const rows = [
      [
        'Tipo',
        labels.service[this.draft.service] ||
          (this.hasCalculation() ? 'A confirmar según tu cálculo' : 'Por definir'),
      ],
      ['Sede', this.draft.location],
      ['Inicio', this.draft.start],
      ['Tiempo', this.draft.duration],
      ['Moneda', labels.currency[this.draft.currency] || 'Por definir'],
      ['Modalidad', labels.paymentPlan[this.draft.paymentPlan] || 'Por definir'],
    ];
    const result = estimate(this.draft.inventory);
    if (result.count) {
      rows.splice(1, 0, [
        'Cálculo',
        `${formatArea(result.total)} m² · ${result.count} ${result.count === 1 ? 'objeto' : 'objetos'}`,
      ]);
    } else {
      rows.splice(1, 0, ['Cálculo', 'Pendiente de orientación']);
    }
    const dl = this.querySelector<HTMLElement>('[data-summary]')!;
    dl.replaceChildren(
      ...rows.flatMap(([term, detail]) => {
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = term;
        dd.textContent = detail || 'Por definir';
        return [dt, dd];
      }),
    );
    const send = this.querySelector<HTMLAnchorElement>('[data-send]')!;
    send.setAttribute('aria-disabled', String(!this.draft.name.trim() || !this.draft.phone.trim()));
    send.href = whatsapp(quoteSummary(this.draft));
  }

  private showError(message: string) {
    this.querySelector('[data-error]')!.textContent = message;
  }

  private clearError() {
    this.querySelector('[data-error]')!.textContent = '';
  }
}

if (!customElements.get('quote-flow')) customElements.define('quote-flow', QuoteFlow);
