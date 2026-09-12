import { whatsapp } from '../data/site';
const form = document.querySelector<HTMLFormElement>('#contact-form');
if (form) {
  const status = form.querySelector<HTMLElement>('.form-status')!;
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const submitLabel = submit.querySelector<HTMLElement>('[data-submit-label]')!;
  const controls = [...form.querySelectorAll<HTMLInputElement>('[required]')];
  controls.forEach((input) => {
    input.setAttribute('aria-describedby', `${input.id}-error`);
    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      form.querySelector(`#${input.id}-error`)!.textContent = '';
    });
  });
  let lastSent = 0;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = '';
    let invalid: HTMLInputElement | undefined;
    for (const input of controls) {
      const valid =
        input.checkValidity() &&
        (input.type === 'checkbox' || input.value.trim().length > 0) &&
        (input.id !== 'name' || input.value.trim().length >= 2) &&
        (input.type !== 'tel' || (input.value.match(/\d/g) || []).length >= 7);
      input.setAttribute('aria-invalid', String(!valid));
      form.querySelector(`#${input.id}-error`)!.textContent = valid
        ? ''
        : input.type === 'checkbox'
          ? 'Confirma que podemos contactarte.'
          : input.type === 'email'
            ? 'Introduce un correo válido.'
            : input.type === 'tel'
              ? 'Introduce un teléfono válido (7 a 25 caracteres).'
              : 'Introduce tu nombre (al menos 2 caracteres).';
      if (!valid && !invalid) invalid = input;
    }
    if (invalid) {
      invalid.focus();
      return;
    }
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (values.website) {
      status.textContent = 'No se pudo enviar la solicitud. Contacta con nosotros directamente.';
      return;
    }
    const fallback = form.querySelector<HTMLElement>('.form-fallback')!;
    const message = `Hola, quiero información sobre un depósito.\nNombre: ${values.name}\nTeléfono: ${values.phone}\nEmail: ${values.email}\nEspacio: ${values.service}\nSede: ${values.location}\n${values.message}`;
    form.querySelector<HTMLAnchorElement>('[data-fallback-link]')!.href = whatsapp(message);
    const serviceId = import.meta.env.PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.PUBLIC_EMAILJS_PUBLIC_KEY;
    if (!serviceId || !templateId || !publicKey) {
      fallback.hidden = false;
      status.textContent = 'La solicitud no se ha enviado.';
      return;
    }
    if (Date.now() - lastSent < 60000) {
      status.textContent = 'Espera un minuto antes de enviar otra solicitud.';
      return;
    }
    submit.disabled = true;
    submitLabel.textContent = 'Enviando…';
    fallback.hidden = true;
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: values.name,
          reply_to: values.email,
          phone: values.phone,
          service: values.service,
          location: values.location,
          message: values.message,
        },
        { publicKey, blockHeadless: true, limitRate: { id: 'contact', throttle: 60000 } },
      );
      lastSent = Date.now();
      status.textContent =
        'Solicitud enviada. Gracias por escribirnos; te contactaremos para revisar tu espacio.';
      form.reset();
    } catch {
      status.textContent =
        'No se pudo enviar tu solicitud. Tus datos siguen en el formulario. Puedes intentarlo de nuevo o continuar por WhatsApp.';
      fallback.hidden = false;
    } finally {
      submit.disabled = false;
      submitLabel.textContent = 'Enviar solicitud';
    }
  });
}
