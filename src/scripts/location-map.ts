import { link } from '../utils/paths';
import { locations, business, whatsapp } from '../data/site';
class LocationMap extends HTMLElement {
  connectedCallback() {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          void this.initialize();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(this);
  }
  async initialize() {
    const status = this.querySelector<HTMLElement>('.map-status')!;
    try {
      const L = await import('leaflet');
      const selected = locations.find((s) => s.id === this.dataset.selected) || locations[0];
      const single = this.dataset.single === 'true';
      const map = L.map(this.querySelector<HTMLElement>('.map-canvas')!, {
        scrollWheelZoom: false,
        zoomControl: true,
      }).setView(single ? [selected.lat, selected.lng] : [10.497, -66.867], single ? 14 : 12);
      const tile = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);
      let tileFailed = false;
      tile.on('load', () => {
        if (!tileFailed) status.hidden = true;
      });
      tile.on('tileerror', () => {
        tileFailed = true;
        status.hidden = false;
        status.textContent = 'No se pudo cargar el mapa. Puedes usar los enlaces «Cómo llegar».';
      });
      const icon = (active: boolean, name: string) =>
        L.divIcon({
          className: 'vd-map-marker',
          html: `<span class="marker-layout ${active ? 'active' : ''}"><span class="marker-shell"><img src="${link('/logo.svg')}" alt="" /></span><span class="marker-name">${name}</span></span>`,
          iconSize: [130, 62],
          iconAnchor: [65, 19],
          popupAnchor: [0, -20],
        });
      const markers = new Map<string, import('leaflet').Marker>();
      const select = (id: string) => {
        const location = locations.find((s) => s.id === id)!;
        this.querySelectorAll<HTMLElement>('[data-location]').forEach((el) => {
          const active = el.dataset.location === id;
          el.classList.toggle('selected', active);
          el.querySelector('button')!.setAttribute('aria-pressed', String(active));
        });
        markers.forEach((marker, key) => {
          const markerLocation = locations.find((item) => item.id === key)!;
          marker.setIcon(icon(key === id, markerLocation.name));
        });
        map.flyTo([location.lat, location.lng], 14, {
          animate: !matchMedia('(prefers-reduced-motion: reduce)').matches,
          duration: 0.6,
        });
        map.closePopup();
        markers.get(id)?.openPopup();
      };
      (single ? [selected] : locations).forEach((s) => {
        const content = document.createElement('div');
        content.className = 'map-popup';
        const name = document.createElement('strong');
        name.className = 'popup-name';
        name.textContent = s.name;
        const tag = document.createElement('p');
        tag.className = 'popup-tag';
        tag.textContent = s.tag;
        const details = document.createElement('dl');
        const phoneRow = document.createElement('div');
        const phoneLabel = document.createElement('dt');
        phoneLabel.textContent = 'Teléfono';
        const phoneValue = document.createElement('dd');
        const phone = document.createElement('a');
        phone.href = `tel:${business.phone}`;
        phone.textContent = business.phoneLabel;
        phoneValue.append(phone);
        phoneRow.append(phoneLabel, phoneValue);
        const hoursRow = document.createElement('div');
        const hoursLabel = document.createElement('dt');
        hoursLabel.textContent = 'Horario';
        const hoursValue = document.createElement('dd');
        hoursValue.textContent = business.hours;
        hoursRow.append(hoursLabel, hoursValue);
        details.append(phoneRow, hoursRow);
        const actions = document.createElement('div');
        actions.className = 'popup-actions';
        const pageLink = document.createElement('a');
        pageLink.href = link(`/ubicaciones/${s.id}/`);
        pageLink.textContent = 'Ver sede';
        const whatsappLink = document.createElement('a');
        whatsappLink.href = whatsapp(`Hola, quiero información sobre la sede ${s.name}.`);
        whatsappLink.target = '_blank';
        whatsappLink.rel = 'noopener noreferrer';
        whatsappLink.textContent = 'WhatsApp';
        const directionsLink = document.createElement('a');
        directionsLink.href = s.directions;
        directionsLink.target = '_blank';
        directionsLink.rel = 'noopener noreferrer';
        directionsLink.textContent = 'Cómo llegar';
        actions.append(pageLink, whatsappLink, directionsLink);
        content.append(name, tag, details, actions);
        const marker = L.marker([s.lat, s.lng], {
          icon: icon(s.id === selected.id, s.name),
          title: s.name,
          alt: `Sede ${s.name}`,
        })
          .addTo(map)
          .bindPopup(content);
        marker.on('click', () => select(s.id));
        markers.set(s.id, marker);
      });
      this.querySelectorAll<HTMLElement>('[data-location]').forEach((card) => {
        card.addEventListener('click', (event) => {
          if ((event.target as Element).closest('a')) return;
          select(card.dataset.location!);
        });
      });
      map.invalidateSize();
    } catch (error) {
      console.error('No se pudo inicializar el mapa:', error);
      status.textContent = 'El mapa no está disponible. Utiliza los enlaces «Cómo llegar».';
    }
  }
}
customElements.define('location-map', LocationMap);
