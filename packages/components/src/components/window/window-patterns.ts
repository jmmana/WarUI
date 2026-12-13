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

const LABELS: Required<WarWindowPatternLabels> = {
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

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  Object.assign(element, props);
  (element as HTMLElement).append(...children);
  return element;
}

const button = (text: string, run: () => void, slot = '') =>
  el('button', { type: 'button', textContent: text, onclick: run, slot });

function open(options: WarWindowPatternOptions) {
  const { container, labels, ...template } = options;
  const window = windows.create(
    { width: '380', height: '260', ...template },
    container,
  );
  return { window, text: { ...LABELS, ...labels } };
}

let queue: Promise<unknown> = Promise.resolve();

function dialog<T>(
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

/** Zoom, rotate and fullscreen around host media. */
export function viewerWindow({
  media,
  ...options
}: WarWindowPatternOptions & { media: HTMLElement | SVGElement }): WarWindow {
  const { window, text } = open(options);
  window.buttons = 'maximize fullscreen close';
  window.aspectRatio = 4 / 3;
  window.resizable = true;
  let zoom = 1;
  let turn = 0;
  const apply = (): void => {
    media.style.transform = `scale(${zoom}) rotate(${turn}deg)`;
  };
  window.append(
    media,
    button(
      text.zoomIn,
      () => {
        zoom = Math.min(4, zoom * 1.25);
        apply();
      },
      'footer',
    ),
    button(
      text.zoomOut,
      () => {
        zoom = Math.max(0.25, zoom / 1.25);
        apply();
      },
      'footer',
    ),
    button(
      text.rotate,
      () => {
        turn = (turn + 90) % 360;
        apply();
      },
      'footer',
    ),
  );
  return window;
}

export interface WarWindowLog extends WarWindow {
  write(line: string): void;
}

/** Log view with follow mode, a text filter and copy. */
export function consoleWindow(
  options: WarWindowPatternOptions = {},
): WarWindowLog {
  const { window, text } = open(options);
  const lines: string[] = [];
  const out = el('pre', { role: 'log', tabIndex: 0 });
  out.style.cssText = 'max-block-size:9rem;overflow:auto;margin:0';
  const filter = el('input', { type: 'search', ariaLabel: text.search });
  const follow = el('input', { type: 'checkbox', checked: true });
  const render = (): void => {
    const query = filter.value.toLowerCase();
    out.textContent = lines
      .filter((line) => line.toLowerCase().includes(query))
      .join('\n');
    if (follow.checked) out.scrollTop = out.scrollHeight;
  };
  filter.addEventListener('input', render);
  window.append(
    filter,
    el('label', {}, follow, text.follow),
    out,
    button(
      text.copy,
      () => void navigator.clipboard?.writeText(out.textContent ?? ''),
      'footer',
    ),
  );
  return Object.assign(window, {
    write(line: string): void {
      lines.push(line);
      if (lines.length > 1000) lines.shift();
      render();
    },
  });
}

export interface WarWindowHelp extends WarWindow {
  showTopic(id: string): void;
}

export interface WarWindowTopic {
  id: string;
  title: string;
  text: string;
}

export function helpWindow({
  topics,
  ...options
}: WarWindowPatternOptions & {
  topics: readonly WarWindowTopic[];
}): WarWindowHelp {
  const { window, text } = open({ singleton: 'help', ...options });
  window.persistKey = 'war-window-help';
  const search = el('input', { type: 'search', ariaLabel: text.search });
  const links = el('nav');
  const body = el('article');
  const showTopic = (id: string): void => {
    const topic = topics.find((item) => item.id === id);
    if (!topic) return;
    body.replaceChildren(
      el('h4', { textContent: topic.title }),
      el('p', { textContent: topic.text }),
    );
  };
  const list = (): void => {
    const query = search.value.toLowerCase();
    links.replaceChildren(
      ...topics
        .filter((t) => `${t.title} ${t.text}`.toLowerCase().includes(query))
        .map((t) => button(t.title, () => showTopic(t.id))),
    );
  };
  search.addEventListener('input', list);
  list();
  showTopic(topics[0]?.id ?? '');
  window.append(search, links, body);
  return Object.assign(window, { showTopic });
}

export interface WarWindowPanel {
  title: string;
  fields: readonly { name: string; label: string; value: boolean }[];
}

/** Side list of panels with search, apply, cancel and reset. */
export function settingsWindow({
  panels,
  onApply,
  ...options
}: WarWindowPatternOptions & {
  panels: readonly WarWindowPanel[];
  onApply: (values: Record<string, boolean>) => void;
}): WarWindow {
  const { window, text } = open({ height: '300', ...options });
  const defaults: Record<string, boolean> = {};
  for (const panel of panels)
    for (const field of panel.fields) defaults[field.name] = field.value;
  let saved = { ...defaults };
  const draft = { ...defaults };
  let current = 0;
  const search = el('input', { type: 'search', ariaLabel: text.search });
  const side = el('nav');
  const page = el('fieldset');
  const render = (): void => {
    const query = search.value.toLowerCase();
    const matches = (panel: WarWindowPanel): boolean =>
      [panel.title, ...panel.fields.map((f) => f.label)]
        .join(' ')
        .toLowerCase()
        .includes(query);
    if (!matches(panels[current]!))
      current = Math.max(0, panels.findIndex(matches));
    side.replaceChildren(
      ...panels.filter(matches).map((panel) => {
        const item = button(panel.title, () => {
          current = panels.indexOf(panel);
          render();
        });
        item.ariaCurrent = String(panels[current] === panel);
        return item;
      }),
    );
    const panel = panels[current]!;
    page.replaceChildren(
      el('legend', { textContent: panel.title }),
      ...panel.fields.map((field) => {
        const box = el('input', {
          type: 'checkbox',
          checked: draft[field.name]!,
        });
        box.addEventListener('change', () => {
          draft[field.name] = box.checked;
          window.dirty = true;
        });
        return el('label', {}, box, field.label, el('br'));
      }),
    );
  };
  search.addEventListener('input', render);
  render();
  window.append(
    search,
    side,
    page,
    button(
      text.apply,
      () => {
        saved = { ...draft };
        window.dirty = false;
        onApply(saved);
      },
      'footer',
    ),
    button(
      text.cancel,
      () => {
        Object.assign(draft, saved);
        window.dirty = false;
        render();
      },
      'footer',
    ),
    button(
      text.reset,
      () => {
        Object.assign(draft, defaults);
        window.dirty = true;
        render();
      },
      'footer',
    ),
  );
  return window;
}

/** Keeps heading and icon in step with the content's state. */
export function titleFrom(
  window: WarWindow,
  source: EventTarget,
  read: () => { title: string; modified?: boolean; icon?: string },
): () => void {
  const update = (): void => {
    const state = read();
    window.heading = state.modified ? `${state.title} *` : state.title;
    if (state.icon !== undefined) window.icon = state.icon;
  };
  source.addEventListener('input', update);
  update();
  return () => source.removeEventListener('input', update);
}
