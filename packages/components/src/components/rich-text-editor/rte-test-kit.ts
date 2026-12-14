import { WarRichTextEditor } from './war-rich-text-editor.js';
import type { RichTextNode } from './rte-schema.js';

export const para = (
  text: string,
  marks?: { type: string }[],
): RichTextNode => ({
  type: 'paragraph',
  content: text ? [{ type: 'text', text, ...(marks ? { marks } : {}) }] : [],
});
export const doc = (...content: RichTextNode[]): RichTextNode => ({
  type: 'doc',
  content,
});
export const heading = (level: number, text: string): RichTextNode => ({
  type: 'heading',
  attrs: { level },
  content: [{ type: 'text', text }],
});
export const two = doc(para('Hello world'), para('Second line'));

export async function make(
  props: Record<string, unknown> = {},
): Promise<WarRichTextEditor> {
  const el = document.createElement('war-rich-text-editor');
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
/** The plain text of every top-level block. */
export const texts = (el: WarRichTextEditor): string[] =>
  (el.getValue().content ?? []).map((b) =>
    (b.content ?? []).map((c) => c.text ?? '').join(''),
  );
export const surface = (el: WarRichTextEditor): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('.surface')!;
/** Fires a cancelable beforeinput like a browser would. */
export function input(
  el: WarRichTextEditor,
  inputType: string,
  data?: string,
): InputEvent {
  const event = new InputEvent('beforeinput', {
    inputType,
    ...(data !== undefined ? { data } : {}),
    cancelable: true,
    bubbles: true,
  });
  surface(el).dispatchEvent(event);
  return event;
}
export const type = (el: WarRichTextEditor, text: string): void => {
  for (const ch of text) input(el, 'insertText', ch);
};
/** Ends an IME composition with the committed text. */
export function compose(el: WarRichTextEditor, data: string): void {
  const event = new Event('compositionend', { bubbles: true });
  Object.defineProperty(event, 'data', { value: data });
  surface(el).dispatchEvent(event);
}
