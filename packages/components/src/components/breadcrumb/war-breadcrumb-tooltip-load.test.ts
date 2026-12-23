import { afterEach, expect, test } from 'vitest';
import { WarBreadcrumb } from './war-breadcrumb.js';

/** A trail whose tooltip feature is loaded by `load`. */
function mount(tag: string, load: () => Promise<object>) {
  class Trail extends WarBreadcrumb {
    static override features = { ...WarBreadcrumb.features, tooltip: { props: [], load } };
  }
  customElements.define(tag, Trail);
  const el = new Trail();
  el.items = [{ label: 'Home', href: '/', tooltip: 'Start page' }, { label: 'Shoes' }];
  document.body.append(el);
  return el;
}
const link = (el: WarBreadcrumb) => el.shadowRoot!.querySelector('a[part="link"]');

afterEach(() => document.body.replaceChildren());

test('shows the steps while the tooltip is still downloading', async () => {
  let finish: (module: object) => void = () => undefined;
  const el = mount('slow-tip-trail', () => new Promise((resolve) => (finish = resolve)));
  await Promise.resolve();
  await Promise.resolve();
  expect(link(el)?.textContent).toContain('Home');
  finish({});
  await el.updateComplete;
  expect(link(el)?.textContent).toContain('Home');
});

test('keeps the steps usable when the tooltip cannot be downloaded', async () => {
  const el = mount('failed-tip-trail', () => Promise.reject(new Error('offline')));
  await el.updateComplete;
  expect(link(el)?.textContent).toContain('Home');
  expect(link(el)?.getAttribute('href')).toBe('/');
});
