/** Fixtures shared by the war-form tests. */
import { vi } from 'vitest';
import './full.js';
import type { WarForm, WarFormSubmitDetail } from './war-form.js';

export const FIELDS = `
  <form action="/save">
    <div><label for="name">Name</label><input id="name" name="name" required /></div>
    <div><label for="email">Email</label><input id="email" name="email" type="email" /></div>
    <label>City <input name="address.city" /></label>
    <label>Price <input name="items[0].price" type="number" min="1" /></label>
    <label><input type="checkbox" name="news" /> News</label>
    <fieldset><legend>Plan</legend>
      <label><input type="radio" name="plan" value="free" /> Free</label>
      <label><input type="radio" name="plan" value="pro" /> Pro</label>
    </fieldset>
    <label><input type="checkbox" name="tags[]" value="a" /> A</label>
    <label><input type="checkbox" name="tags[]" value="b" /> B</label>
    <select name="color" multiple><option>red</option><option>blue</option></select>
    <button type="submit">Save</button>
    <button type="reset">Reset</button>
  </form>`;

export const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

export async function mount(props: Partial<WarForm> = {}, markup = FIELDS, attributes = '') {
  document.body.innerHTML = `<war-form ${attributes}>${markup}</war-form>`;
  const element = document.body.querySelector('war-form')!;
  Object.assign(element, props);
  await element.updateComplete;
  await element.getState();
  return element;
}
export const field = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
  document.querySelector<T>(selector)!;
export const type = async (selector: string, value: string) => {
  const input = field(selector);
  input.value = value;
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  await settle();
};
export const send = async () => {
  field<HTMLFormElement>('form').requestSubmit();
  await settle();
};
export const lines = () =>
  [...document.querySelectorAll('[data-war-error]')].map((line) => line.textContent);
/** Listens as a page would; the browser must not navigate in tests. */
export function listenSubmit(element: WarForm) {
  const submitted = vi.fn<(detail: WarFormSubmitDetail) => void>();
  element.addEventListener('war-form-submit', (event) => {
    submitted((event as CustomEvent<WarFormSubmitDetail>).detail);
    event.preventDefault();
  });
  return submitted;
}
