import { afterEach, expect, it, vi } from 'vitest';
import { en as tabsEn } from '@warlockcode/warui-core/i18n/messages/tabs';
import { en as drawerEn } from '@warlockcode/warui-core/i18n/messages/drawer';
import { en as commonEn } from '@warlockcode/warui-core/i18n/messages/common';
import { DEFAULT_DIAGRAM_MESSAGES } from '@warlockcode/warui-core/diagram/i18n';
import '../components/tabs/locales/es.js';
import '../components/drawer/locales/es.js';
import '../components/tabs/war-tabs.js';
import '../components/drawer/war-drawer.js';
import '../components/diagram/war-diagram.js';
import '../components/code-view/war-code-view.js';
import { codeViewMessages } from '../components/code-view/code-view-messages.js';
import { setDevMode } from './dev-warn.js';

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  vi.restoreAllMocks();
});

async function mount(tag: string, init: object = {}): Promise<HTMLElement> {
  const element = Object.assign(document.createElement(tag), init);
  element.setAttribute('lang', 'es');
  document.body.append(element);
  await (element as unknown as { updateComplete: Promise<unknown> })
    .updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 20));
  return element;
}

const NAMES = ['aria-label', 'title', 'placeholder', 'alt'];

/** Visible texts and accessible names inside the shadow tree. */
function texts(root: ParentNode): string[] {
  const found: string[] = [];
  for (const node of root.childNodes) {
    if (node.nodeType === 3) found.push(node.textContent ?? '');
    if (!(node instanceof Element) || node.localName === 'style') continue;
    for (const name of NAMES) found.push(node.getAttribute(name) ?? '');
    if (node.shadowRoot) found.push(...texts(node.shadowRoot));
    found.push(...texts(node));
  }
  return found.map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

/** English catalogue strings that differ in Spanish. */
function english(): Set<string> {
  const code = codeViewMessages('en') as unknown as Record<string, unknown>;
  const spanish = new Set<unknown>(Object.values(codeViewMessages('es')));
  const all = [commonEn, tabsEn, drawerEn, DEFAULT_DIAGRAM_MESSAGES, code];
  return new Set(
    all
      .flatMap((catalog) => Object.values(catalog))
      .filter((value): value is string => typeof value === 'string')
      .filter((value) => !value.includes('{') && !spanish.has(value))
      .filter((value) => !['Zoom', 'Original'].includes(value)),
  );
}

const leaked = (element: HTMLElement): string[] => {
  const known = english();
  return texts(element.shadowRoot!).filter((text) => known.has(text));
};

it('shows Spanish tabs and nothing in an empty panel', async () => {
  const tabs = await mount('war-tabs', {
    items: [{ value: 'uno', label: 'Uno' }],
  });
  expect(leaked(tabs)).toEqual([]);
  const panel = tabs.shadowRoot!.querySelector('[role=tabpanel]')!;
  expect(panel.textContent.trim()).toBe('');
  expect(panel.querySelector('button')).toBeNull();
});

it('keeps the empty text and action for hosts that opt in', async () => {
  const tabs = await mount('war-tabs', {
    items: [{ value: 'uno', label: 'Uno' }],
    emptyState: true,
  });
  const panel = tabs.shadowRoot!.querySelector('[role=tabpanel]')!;
  expect(panel.textContent).toContain('Todavía no hay nada aquí.');
  expect(leaked(tabs)).toEqual([]);
});

it('names a drawer in Spanish and asks for a label in development', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  setDevMode(true);
  const drawer = await mount('war-drawer', { open: true });
  expect(leaked(drawer)).toEqual([]);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('`label`'));
});

it('shows the diagram toolbar in Spanish', async () => {
  const diagram = await mount('war-diagram', { toolbar: true });
  const toolbar = diagram.shadowRoot!.querySelector('[role=toolbar]')!;
  expect(toolbar.textContent).toContain('Deshacer');
  expect(leaked(diagram)).toEqual([]);
});

it('shows the code view in Spanish', async () => {
  const view = await mount('war-code-view', {
    code: '{"a": 1}',
    language: 'json',
    showStatus: true,
  });
  expect(texts(view.shadowRoot!).join(' ')).toContain('Copiar código');
  expect(leaked(view)).toEqual([]);
});
