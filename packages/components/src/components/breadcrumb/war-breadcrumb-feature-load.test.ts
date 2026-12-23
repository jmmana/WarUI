import { afterEach, expect, test } from 'vitest';
import { WarBreadcrumb } from './war-breadcrumb.js';

type Name = keyof typeof WarBreadcrumb.features;

/** A trail whose named feature is loaded by `load`. */
function mount(tag: string, name: Name, load: () => Promise<object>, props: Partial<WarBreadcrumb>) {
  class Trail extends WarBreadcrumb {
    static override features = { ...WarBreadcrumb.features, [name]: { ...WarBreadcrumb.features[name], load } };
  }
  customElements.define(tag, Trail);
  const el = new Trail();
  Object.assign(el, { items: [{ label: 'Home', href: '/' }, { label: 'Shoes' }] }, props);
  document.body.append(el);
  return el;
}
const find = (el: WarBreadcrumb, selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector);

afterEach(() => document.body.replaceChildren());

const cases: [Name, Partial<WarBreadcrumb>][] = [
  ['menu', { siblingsMenu: true }],
  ['editor', { editable: true }],
  ['shortcutHelp', { shortcuts: true }],
  ['dragDrop', { dropTarget: true }],
  ['sections', { sectionTrail: true }],
  ['labels', { labelResolver: () => Promise.resolve('Named') }],
];

test.each(cases)('keeps the trail usable when %s cannot be downloaded', async (name, props) => {
  const el = mount(`failed-${name.toLowerCase()}-trail`, name, () => Promise.reject(new Error('offline')), props);
  await el.updateComplete;
  expect(find(el, 'a[part="link"]')?.getAttribute('href')).toBe('/');
});

test('opens the editor asked for while it is still downloading', async () => {
  let finish: () => void = () => undefined;
  const load = () => new Promise<object>((resolve) => (finish = () => resolve(import('./features/editor.js'))));
  const el = mount('slow-editor-trail', 'editor', load, {});
  await el.updateComplete;
  el.startEdit();
  await Promise.resolve();
  expect(find(el, 'ol')).not.toBeNull();
  finish();
  await el.updateComplete;
  expect(find(el, '[part="path-input"]')).not.toBeNull();
});
