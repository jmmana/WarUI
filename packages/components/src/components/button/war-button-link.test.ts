import { afterEach, expect, test, vi } from 'vitest';
import type { WarButtonPolymorphicProps } from './button-link.js';
import { WarButton } from './war-button.js';

async function make(
  props: Partial<WarButton> = {},
  parent: HTMLElement = document.body,
): Promise<WarButton> {
  const button = new WarButton();
  button.textContent = 'Docs';
  Object.assign(button, props);
  parent.append(button);
  await button.updateComplete;
  return button;
}
const base = (button: WarButton) =>
  button.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;

function makeForm(): HTMLFormElement {
  const form = document.createElement('form');
  form.id = 'f';
  document.body.append(form);
  return form;
}

afterEach(() => {
  document.body.replaceChildren();
  WarButton.development = false;
  vi.restoreAllMocks();
});

test('A06-F01..F04 element selection, anchor attributes and as-child', async () => {
  const plain = await make();
  expect(base(plain).tagName).toBe('BUTTON');
  expect(base(plain).getAttribute('type')).toBe('button');
  const link = await make({ href: '/docs', hrefLang: 'es' });
  expect(base(link).tagName).toBe('A');
  expect(base(link).getAttribute('hreflang')).toBe('es');
  expect(base(link).hasAttribute('type')).toBe(false);
  const div = await make({ as: 'div' });
  expect(base(div).tagName).toBe('DIV');
  expect(base(div).getAttribute('role')).toBe('button');
  expect(base(div).hasAttribute('type')).toBe(false);
  const composed = new WarButton();
  composed.className = 'cta';
  composed.asChild = true;
  composed.innerHTML = '<a href="#x" class="mine">Go</a>';
  const clicked = vi.fn();
  composed.addEventListener('war-click', clicked);
  document.body.append(composed);
  await composed.updateComplete;
  const child = composed.firstElementChild as HTMLElement;
  expect(composed.shadowRoot!.querySelector('[part=base]')).toBeNull();
  expect(child.className).toBe('mine cta');
  expect(composed.control).toBe(child);
  composed.click();
  expect(clicked).toHaveBeenCalledOnce();
});

test('A06-F05/F06 router navigation and aria-current', async () => {
  const navigate = vi.fn();
  const link = await make({
    href: '/docs',
    navigate,
    currentHref: '/docs/button',
    activeMatch: 'prefix',
  });
  link.click();
  expect(navigate).toHaveBeenCalledWith('/docs');
  base(link).dispatchEvent(
    new MouseEvent('click', { ctrlKey: true, cancelable: true }),
  );
  expect(navigate).toHaveBeenCalledOnce();
  expect(base(link).getAttribute('aria-current')).toBe('page');
  const other = await make({ href: '/api', currentHref: '/docs' });
  expect(base(other).hasAttribute('aria-current')).toBe(false);
});

test('A06-F07..F09 rel safety, new tab announcement and download', async () => {
  const link = await make({
    href: 'https://example.com',
    target: '_blank',
    rel: 'me noopener',
    external: 'auto',
    newTabIndicator: true,
  });
  expect(base(link).getAttribute('rel')).toBe('me noopener noreferrer');
  expect(base(link).textContent).toContain('opens in a new tab');
  const file = await make({ href: '/a.pdf', download: 'a.pdf' });
  expect(base(file).getAttribute('download')).toBe('a.pdf');
  const orphan = await make({ download: 'x' });
  expect(base(orphan).tagName).toBe('BUTTON');
});

test('A06-F10..F12 disabled links, non native keys and refs', async () => {
  const link = await make({ href: '/x', softDisabled: true });
  expect(base(link).hasAttribute('href')).toBe(false);
  expect(base(link).getAttribute('aria-disabled')).toBe('true');
  expect(base(link).getAttribute('tabindex')).toBe('0');
  const ref: { current: HTMLElement | null } = { current: null };
  const span = await make({ as: 'span', controlRef: ref });
  const clicked = vi.fn();
  span.addEventListener('war-click', clicked);
  const down = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
  base(span).dispatchEvent(down);
  base(span).dispatchEvent(
    new KeyboardEvent('keyup', { key: ' ', cancelable: true }),
  );
  expect(down.defaultPrevented).toBe(true);
  expect(clicked).toHaveBeenCalledOnce();
  expect(ref.current).toBe(base(span));
  span.remove();
  expect(ref.current).toBeNull();
});

test('A06-F13..F17 submitter, external form, overrides and validation', async () => {
  const form = makeForm();
  const seen: (string | null)[] = [];
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const submitter = event.submitter as HTMLButtonElement;
    seen.push(
      submitter.name,
      submitter.value,
      submitter.getAttribute('formaction'),
      submitter.getAttribute('formmethod'),
    );
  });
  const outside = await make({
    type: 'submit',
    name: 'intent',
    value: 'publish',
    formAction: '/publish',
    formMethod: 'post',
  });
  outside.setAttribute('form', 'f');
  outside.click();
  expect(seen).toEqual(['intent', 'publish', '/publish', 'post']);
  const required = document.createElement('input');
  required.required = true;
  form.append(required);
  outside.click();
  expect(seen).toHaveLength(4);
  outside.formNoValidate = true;
  outside.click();
  expect(seen).toHaveLength(8);
});

test('A06-F18/F19 pending submission blocks until reset', async () => {
  const form = makeForm();
  const submits = vi.fn((event: Event) => event.preventDefault());
  form.addEventListener('submit', submits);
  const button = await make({ type: 'submit', pendingOnSubmit: true }, form);
  button.click();
  await button.updateComplete;
  expect(base(button).getAttribute('aria-busy')).toBe('true');
  expect((base(button) as HTMLButtonElement).disabled).toBe(false);
  button.click();
  expect(submits).toHaveBeenCalledOnce();
  form.reset();
  await button.updateComplete;
  expect(base(button).getAttribute('aria-busy')).toBe('false');
  button.formDisabledCallback(true);
  await button.updateComplete;
  expect((base(button) as HTMLButtonElement).disabled).toBe(true);
});

test('A06-F20/F21 typed props and one diagnostic per misuse', async () => {
  const good: WarButtonPolymorphicProps = { href: '/x' };
  // @ts-expect-error button-only props are rejected on links
  const bad: WarButtonPolymorphicProps = { href: '/x', type: 'submit' };
  expect([good, bad]).toHaveLength(2);
  WarButton.development = true;
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const warn = vi.fn<(warning: { message: string }) => void>();
  const button = await make({ onDevWarning: warn, target: '_blank' });
  button.requestUpdate();
  await button.updateComplete;
  expect(warn).toHaveBeenCalledOnce();
  expect(warn.mock.calls[0]![0].message).toContain('#target-without-href');
});
