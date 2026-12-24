/** The links are on screen before the lazy `list` feature arrives. */
import { expect, it, vi } from 'vitest';
import { WarAnchor } from './war-anchor.js';

const gate = vi.hoisted(() => {
  let open!: () => void;
  const opened = new Promise<void>((done) => (open = done));
  return { opened, open };
});

vi.mock('./features/list.js', async (importOriginal) => {
  await gate.opened;
  // The feature runtime also reads the exports this module does not have.
  return {
    ...(await importOriginal<object>()),
    styles: undefined,
    render: undefined,
    createController: undefined,
  };
});

const settle = () => new Promise((done) => setTimeout(done, 50));

it('draws plain links first and adds the rest to the same nodes', async () => {
  const el = new WarAnchor();
  el.items = [
    { id: 'a', label: 'Alpha', badge: 'new', icon: '*' },
    { id: 'b', label: 'Beta', disabled: true },
  ];
  document.body.append(el);
  await settle();
  const links = () => [...el.shadowRoot!.querySelectorAll('a')];
  const [alpha, beta] = links();
  expect(links().map((link) => link.textContent.trim())).toEqual([
    'Alpha',
    'Beta',
  ]);
  expect(alpha!.getAttribute('href')).toBe('#a');
  expect(alpha!.getAttribute('aria-setsize')).toBe('2');
  expect(beta!.getAttribute('aria-disabled')).toBe('true');
  alpha!.focus();
  gate.open();
  await vi.waitFor(() => expect(alpha!.textContent).toContain('new'));
  expect(links()).toEqual([alpha, beta]);
  expect(el.shadowRoot!.activeElement).toBe(alpha);
  document.body.replaceChildren();
});

it('draws only the first rows of a virtual list until it can scroll', async () => {
  const el = new WarAnchor();
  el.virtual = true;
  el.items = Array.from({ length: 80 }, (_, at) => ({
    id: `s${at}`,
    label: `Section ${at}`,
  }));
  document.body.append(el);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelectorAll('a')).toHaveLength(30);
  document.body.replaceChildren();
});
