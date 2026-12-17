import { WarMarkdownEditor } from './war-markdown-editor.js';

export const mdSample =
  '# Title\n\nSome *emphasis* and a [link](https://example.com).\n\n- one\n- two\n';

export async function mdMake(
  props: Record<string, unknown> = {},
  host: HTMLElement = document.body,
): Promise<WarMarkdownEditor> {
  const el = document.createElement('war-markdown-editor');
  Object.assign(el, props);
  host.append(el);
  await el.updateComplete;
  return el;
}

export const mdPart = <T extends HTMLElement = HTMLElement>(
  el: Element,
  selector: string,
): T | null => el.shadowRoot?.querySelector<T>(selector) ?? null;

export const mdAll = (el: Element, selector: string): HTMLElement[] => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];

export const mdTextarea = (el: Element): HTMLTextAreaElement =>
  mdPart<HTMLTextAreaElement>(el, 'textarea.source')!;

/** Simulates the user typing: the textarea gets the new value and an input event. */
export async function mdType(
  el: WarMarkdownEditor,
  value: string,
  init: InputEventInit = { inputType: 'insertText', data: 'x' },
): Promise<void> {
  const ta = mdTextarea(el);
  ta.value = value;
  ta.setSelectionRange(value.length, value.length);
  ta.dispatchEvent(
    new InputEvent('input', { bubbles: true, composed: true, ...init }),
  );
  await el.updateComplete;
}

export function mdRecord(
  el: Element,
  name: string,
): CustomEvent<Record<string, unknown>>[] {
  const log: CustomEvent<Record<string, unknown>>[] = [];
  el.addEventListener(name, (e) =>
    log.push(e as CustomEvent<Record<string, unknown>>),
  );
  return log;
}

export async function mdKey(
  el: WarMarkdownEditor,
  target: Element | null,
  init: KeyboardEventInit,
): Promise<KeyboardEvent> {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target?.dispatchEvent(event);
  await el.updateComplete;
  return event;
}

export const mdPreview = (el: Element): HTMLElement => mdPart(el, '.preview')!;
export const mdRich = (el: Element): HTMLElement => mdPart(el, '.rich')!;
export const mdTab = (el: Element, mode: string): HTMLElement | null =>
  mdPart(el, `.mode[data-mode="${mode}"]`);

export async function mdClick(
  el: WarMarkdownEditor,
  node: Element | null,
): Promise<void> {
  node?.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await el.updateComplete;
}

/** A deterministic corpus used by the round-trip tests. */
export function mdCorpus(count: number): string[] {
  const parts = [
    '# Heading\n',
    'Paragraph with *emphasis*, **strong** and `code`.\n',
    '- a\n- b\n  - nested\n',
    '1. one\n2. two\n',
    '> quote\n> more\n',
    '```js\nconst a = 1;\n```\n',
    '| a | b |\n| - | - |\n| 1 | 2 |\n',
    '<div>raw html</div>\n',
    '---\n',
    '[ref]: https://example.com\n',
    'Line one  \nLine two\n',
    '* star list\n* second\n',
    '__strong__ and _em_\n',
    'Setext\n======\n',
  ];
  return Array.from({ length: count }, (_, i) => {
    const pick = [
      parts[i % parts.length]!,
      parts[(i * 3 + 1) % parts.length]!,
      parts[(i * 7 + 2) % parts.length]!,
    ];
    return pick.join('\n') + (i % 5 === 0 ? '\n' : '');
  });
}

/** Fires an input event on the rich surface once its lazy HTML converter has loaded. */
mdRich.input = async (rich: HTMLElement): Promise<void> => {
  await import('./md-html.js');
  rich.dispatchEvent(new Event('input', { bubbles: true }));
};
