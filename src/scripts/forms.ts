// Validación, envío y utilidades compartidas por los formularios nuevos.
export const isEmail = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim());
export const isPhone = (v: string) => v.replace(/\D/g, '').length >= 10;

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Guarda el envío en Netlify Forms. */
export async function sendToNetlify(form: HTMLFormElement): Promise<boolean> {
  const body = new URLSearchParams();
  new FormData(form).forEach((value, key) => body.append(key, String(value)));
  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Envía el lead a la función que lo registra en Follow Up Boss. */
export async function sendToCrm(form: HTMLFormElement): Promise<{ saved: boolean; notified: boolean }> {
  try {
    const res = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json();
    return { saved: res.ok && data.saved === true, notified: data.notified === true };
  } catch {
    return { saved: false, notified: false };
  }
}

/** Follow Up Boss primero. Si falla, o si no se pudo avisar por correo, queda en Netlify Forms. */
export async function sendCrmFirst(form: HTMLFormElement): Promise<boolean> {
  const crm = await sendToCrm(form);
  return (crm.saved && crm.notified) || (await sendToNetlify(form)) || crm.saved;
}

/** Netlify Forms siempre guarda el envío; el CRM es un paso adicional. */
export async function sendBoth(form: HTMLFormElement): Promise<boolean> {
  const [stored, crm] = await Promise.all([
    sendToNetlify(form),
    form.dataset.crm === 'true' ? sendToCrm(form) : { saved: false },
  ]);
  return stored || crm.saved;
}

/** Copia los parámetros UTM de la URL al campo oculto del formulario. */
export function fillCampaign(form: HTMLFormElement) {
  const input = form.elements.namedItem('Campaign');
  if (!(input instanceof HTMLInputElement)) return;
  input.value = [...new URLSearchParams(location.search)]
    .filter(([key]) => key.startsWith('utm_'))
    .map(([key, value]) => `${key}=${value.slice(0, 80)}`)
    .join('; ');
}

export function fieldError(field: Field, form: HTMLFormElement): string {
  const value = field.value.trim();
  if (field.required && !value) return form.dataset.errorRequired ?? '';
  if (value && field.type === 'email' && !isEmail(value)) return form.dataset.errorEmail ?? '';
  if (value && field.type === 'tel' && !isPhone(value)) return form.dataset.errorPhone ?? '';
  if (field.validity.rangeUnderflow && field.type === 'date') return form.dataset.errorDate ?? '';
  if (!field.validity.valid) return form.dataset.errorRequired ?? '';
  return '';
}

export function showError(field: Field, message: string) {
  const box = document.getElementById(`${field.id}-error`);
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  if (box) {
    box.textContent = message;
    box.hidden = !message;
  }
}

/** Valida los campos visibles de un contenedor y lleva el foco al primer error. */
export function validateFields(container: ParentNode, form: HTMLFormElement): boolean {
  let first: Field | null = null;
  container.querySelectorAll<Field>('[data-validate]').forEach((field) => {
    const message = fieldError(field, form);
    showError(field, message);
    if (message && !first) first = field;
  });
  (first as Field | null)?.focus();
  return !first;
}

function setUp(form: HTMLFormElement) {
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = button.textContent;
  const success = document.getElementById(form.dataset.success!)!;

  // Las citas se piden de hoy en adelante, según la fecha del visitante.
  form.querySelectorAll<HTMLInputElement>('input[type="date"]').forEach((input) => {
    const now = new Date();
    input.min = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  });

  fillCampaign(form);
  form.noValidate = true;
  form.addEventListener('input', (e) => {
    const field = e.target as Field;
    if (field.getAttribute('aria-invalid')) showError(field, fieldError(field, form));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.disabled || !validateFields(form, form)) return;
    status.hidden = true;
    button.disabled = true;
    button.textContent = form.dataset.sending ?? '';

    const ok = form.dataset.crm === 'first' ? await sendCrmFirst(form) : await sendBoth(form);

    button.disabled = false;
    button.textContent = label;
    if (ok) {
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } else {
      status.hidden = false;
    }
  });
}

document.querySelectorAll<HTMLFormElement>('form[data-enhanced]').forEach(setUp);
