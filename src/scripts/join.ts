// Cuestionario de agentes: una pregunta por pantalla, con barra de avance.
import { fillCampaign, fieldError, sendToCrm, sendToNetlify, showError, validateFields } from './forms';
import { MULTI_SEPARATOR } from '../data/join';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = $<HTMLFormElement>('join-form');
const back = $<HTMLButtonElement>('join-back');
const next = $<HTMLButtonElement>('join-next');
const submit = $<HTMLButtonElement>('join-submit');
const stepLabel = $('join-step');
const bar = $('join-bar');
const brokerage = $('brokerage-field');
const screens = [...form.querySelectorAll<HTMLElement>('.step')];
let index = 0;

fillCampaign(form);

function show(target: number) {
  index = target;
  screens.forEach((screen, i) => screen.classList.toggle('active', i === index));
  const screen = screens[index];
  const last = index === screens.length - 1;
  const percent = Math.round((index / screens.length) * 100);
  bar.style.width = `${percent}%`;
  bar.parentElement!.setAttribute('aria-valuenow', String(percent));
  stepLabel.textContent = stepLabel.dataset.template!.replace('{n}', screen.dataset.section!);
  back.style.visibility = index === 0 ? 'hidden' : 'visible';
  $('join-welcome').hidden = index > 0;
  next.hidden = last;
  submit.hidden = !last;
  $('join-status').hidden = true;
  screen.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
  $('apply').scrollIntoView();
}

function choicesValid(group: HTMLElement, report: boolean) {
  const ok = group.querySelector<HTMLInputElement>('input[type="hidden"]')!.value !== '';
  const error = group.querySelector<HTMLElement>('.field-error')!;
  if (report || ok) {
    error.textContent = ok ? '' : form.dataset.errorChoice!;
    error.hidden = ok;
  }
  return ok;
}

function screenValid() {
  const screen = screens[index];
  const fields = validateFields(screen, form);
  const choices = [...screen.querySelectorAll<HTMLElement>('[data-choices]')].map((g) => choicesValid(g, true));
  return fields && choices.every(Boolean);
}

function goNext(from = index) {
  if (from !== index || index === screens.length - 1 || !screenValid()) return;
  show(index + 1);
}

form.addEventListener('click', (e) => {
  const button = (e.target as HTMLElement).closest<HTMLButtonElement>('.choice');
  if (!button) return;
  const group = button.closest<HTMLElement>('[data-choices]')!;
  const single = group.dataset.choices === 'single';
  const pressed = button.getAttribute('aria-pressed') === 'true';
  if (single) group.querySelectorAll('.choice').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  button.setAttribute('aria-pressed', String(single || !pressed));
  group.querySelector<HTMLInputElement>('input[type="hidden"]')!.value = [
    ...group.querySelectorAll<HTMLElement>('.choice[aria-pressed="true"]'),
  ].map((b) => b.dataset.value).join(MULTI_SEPARATOR);
  choicesValid(group, false);

  if (!single) return;
  const question = screens[index].dataset.question;
  if (question === 'q3') {
    const affiliated = button.dataset.value === 'Yes';
    brokerage.hidden = !affiliated;
    if (affiliated) {
      brokerage.querySelector('input')!.focus();
      return; // deja tiempo para escribir el nombre
    }
    brokerage.querySelector('input')!.value = '';
  }
  const from = index;
  setTimeout(() => goNext(from), 220);
});

form.addEventListener('input', (e) => {
  const field = e.target as HTMLInputElement;
  if (field.getAttribute('aria-invalid')) showError(field, fieldError(field, form));
});

next.addEventListener('click', () => goNext());
back.addEventListener('click', () => index > 0 && show(index - 1));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (index < screens.length - 1) return goNext(); // tecla Enter en una pantalla intermedia
  if (submit.disabled || !screenValid()) return;

  const label = submit.textContent;
  submit.disabled = back.disabled = true;
  submit.textContent = form.dataset.sending!;

  // Primero Follow Up Boss. Si falla, o si no se pudo avisar por correo, queda en Netlify Forms.
  const crm = await sendToCrm(form);
  const ok = (crm.saved && crm.notified) || (await sendToNetlify(form)) || crm.saved;

  submit.disabled = back.disabled = false;
  submit.textContent = label;
  if (!ok) {
    $('join-status').hidden = false;
    return;
  }
  $('join-app').hidden = true;
  const success = $('join-success');
  success.hidden = false;
  success.focus({ preventScroll: true });
  $('apply').scrollIntoView();
});
