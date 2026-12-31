// Envío del cuestionario de compradores y vendedores: Netlify Forms y Follow Up Boss.
import { sendBoth } from './forms';

const form = document.getElementById('qForm') as HTMLFormElement;
const button = document.getElementById('submitBtn') as HTMLButtonElement;
const status = document.getElementById('q-status') as HTMLElement;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  // Tecla Enter en una pantalla intermedia: avanza en vez de enviar el formulario incompleto.
  if (!form.querySelector('.step[data-step="contact"].active')) {
    (document.getElementById('nextBtn') as HTMLButtonElement).click();
    return;
  }
  if (button.disabled) return;

  const label = button.textContent;
  button.disabled = true;
  button.textContent = form.dataset.sending ?? '';
  status.hidden = true;

  // Los dos caminos comparten nombres de campo: solo se envía el que eligió la persona.
  const role = (document.getElementById('leadType') as HTMLInputElement).value.toLowerCase();
  const unused = [...form.querySelectorAll<HTMLInputElement>('.step[data-role] input, .step[data-role] textarea')].filter(
    (field) => field.closest<HTMLElement>('.step')!.dataset.role !== role,
  );
  unused.forEach((field) => (field.disabled = true));
  const ok = await sendBoth(form);
  unused.forEach((field) => (field.disabled = false));

  if (ok) {
    location.href = form.action;
    return;
  }
  button.disabled = false;
  button.textContent = label;
  status.hidden = false;
});
