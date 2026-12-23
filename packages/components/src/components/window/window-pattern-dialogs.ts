import type { WarWindow, WarWindowTemplate } from './war-window.js';
import { windows } from './window-manager.js';

/** Built-in labels of a pattern; pass your own to translate them. */
export interface WarWindowPatternLabels {
  ok?: string;
  cancel?: string;
  back?: string;
  next?: string;
  finish?: string;
  apply?: string;
  reset?: string;
  search?: string;
  follow?: string;
  copy?: string;
  zoomIn?: string;
  zoomOut?: string;
  rotate?: string;
}

export const LABELS: Required<WarWindowPatternLabels> = {
  ok: 'OK',
  cancel: 'Cancel',
  back: 'Back',
  next: 'Next',
  finish: 'Finish',
  apply: 'Apply',
  reset: 'Reset',
  search: 'Search',
  follow: 'Follow',
  copy: 'Copy',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  rotate: 'Rotate',
};

export interface WarWindowPatternOptions extends WarWindowTemplate {
  container?: Element;
  labels?: WarWindowPatternLabels;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  Object.assign(element, props);
  (element as HTMLElement).append(...children);
  return element;
}

export const button = (text: string, run: () => void, slot = '') =>
  el('button', { type: 'button', textContent: text, onclick: run, slot });

/** Creates a dialog window and resolves its button labels. */
export function open(options: WarWindowPatternOptions) {
  const { container, labels, ...template } = options;
  const window = windows.create(
    { width: '380', height: '260', ...template },
    container,
  );
  return { window, text: { ...getLabels(window), ...labels } };
}

/** Reads the dialog labels from the window's texts, in its locale. */
function getLabels(window: WarWindow): Required<WarWindowPatternLabels> {
  return Object.fromEntries(
    Object.keys(LABELS).map((key) => [
      key,
      window.text(`window${key[0]!.toUpperCase()}${key.slice(1)}`),
    ]),
  ) as Required<WarWindowPatternLabels>;
}

export let queue: Promise<unknown> = Promise.resolve();

export function dialog<T>(
  message: string,
  options: WarWindowPatternOptions,
  build: (
    window: WarWindow,
    text: Required<WarWindowPatternLabels>,
    done: (value: T) => void,
  ) => void,
  dismissed: T,
): Promise<T> {
  const show = (): Promise<T> =>
    new Promise((resolve) => {
      const { window, text } = open({
        height: '180',
        modal: true,
        ...options,
      });
      window.buttons = 'close';
      window.append(el('p', { textContent: message }));
      let settled = false;
      const done = (value: T): void => {
        if (settled) return;
        settled = true;
        void window.close().then(() => {
          window.remove();
          resolve(value);
        });
      };
      window.addEventListener('war-close', () => done(dismissed));
      build(window, text, done);
    });
  // Dialogs requested at the same time appear one after another.
  const result = queue.then(show);
  queue = result;
  return result;
}

export function alertWindow(
  message: string,
  options: WarWindowPatternOptions = {},
): Promise<void> {
  return dialog<void>(
    message,
    options,
    (window, text, done) =>
      window.append(button(text.ok, () => done(), 'footer')),
    undefined,
  );
}

export function confirmWindow(
  message: string,
  options: WarWindowPatternOptions = {},
): Promise<boolean> {
  return dialog<boolean>(
    message,
    options,
    (window, text, done) =>
      window.append(
        button(text.ok, () => done(true), 'footer'),
        button(text.cancel, () => done(false), 'footer'),
      ),
    false,
  );
}

export function promptWindow(
  message: string,
  options: WarWindowPatternOptions & { value?: string } = {},
): Promise<string | null> {
  const { value = '', ...rest } = options;
  return dialog<string | null>(
    message,
    rest,
    (window, text, done) => {
      const input = el('input', { value, ariaLabel: message });
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') done(input.value);
      });
      window.append(
        input,
        button(text.ok, () => done(input.value), 'footer'),
        button(text.cancel, () => done(null), 'footer'),
      );
    },
    null,
  );
}

export interface WarWindowFormOptions extends WarWindowPatternOptions {
  form: HTMLFormElement;
  onSave: (data: FormData) => void;
}

/** A form with save and cancel; edits mark the window dirty. */
export function formWindow({
  form,
  onSave,
  ...options
}: WarWindowFormOptions): WarWindow {
  const { window, text } = open(options);
  form.addEventListener('input', () => (window.dirty = true));
  form.addEventListener('submit', (event) => event.preventDefault());
  window.append(
    form,
    button(
      text.ok,
      () => {
        if (!form.reportValidity()) return;
        onSave(new FormData(form));
        window.dirty = false;
        void window.close();
      },
      'footer',
    ),
    button(text.cancel, () => void window.close('user'), 'footer'),
  );
  return window;
}

export interface WarWindowStep {
  title: string;
  content: Node;
  validate?: () => boolean;
}

export function wizardWindow({
  steps,
  onFinish,
  ...options
}: WarWindowPatternOptions & {
  steps: readonly WarWindowStep[];
  onFinish?: () => void;
}): WarWindow {
  const { window, text } = open(options);
  let index = 0;
  const status = el('p', { role: 'status' });
  const page = el('div');
  const back = button(text.back, () => go(index - 1), 'footer');
  const next = button(
    text.next,
    () => {
      if (steps[index]?.validate?.() === false) return;
      if (index === steps.length - 1) {
        onFinish?.();
        void window.close();
      } else go(index + 1);
    },
    'footer',
  );
  function go(to: number): void {
    index = Math.max(0, Math.min(to, steps.length - 1));
    const step = steps[index];
    if (!step) return;
    status.textContent = `${index + 1} / ${steps.length}: ${step.title}`;
    page.replaceChildren(step.content);
    back.disabled = index === 0;
    next.textContent = index === steps.length - 1 ? text.finish : text.next;
  }
  go(0);
  window.append(status, page, back, next);
  return window;
}
