import type { WarWindow } from './war-window.js';
import { type WarWindowPatternOptions, el, button, open } from './window-pattern-dialogs.js';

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

/** Tells whether a panel's title or any field label contains the query. */
function isPanelMatch(panel: WarWindowPanel, query: string): boolean {
  return [panel.title, ...panel.fields.map((f) => f.label)]
    .join(' ')
    .toLowerCase()
    .includes(query);
}

/** Fills the page with the checkboxes of a panel, writing changes into the draft. */
function renderPanelFields(
  window: WarWindow,
  page: HTMLElement,
  panel: WarWindowPanel,
  draft: Record<string, boolean>,
): void {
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
}

/** Builds the Apply, Cancel and Reset footer buttons of the settings window. */
function createSettingsFooter(
  window: WarWindow,
  text: { apply: string; cancel: string; reset: string },
  values: { draft: Record<string, boolean>; defaults: Record<string, boolean> },
  onApply: (values: Record<string, boolean>) => void,
  render: () => void,
): HTMLElement[] {
  const { draft, defaults } = values;
  let saved = { ...defaults };
  return [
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
  ];
}

/** Side list of panels with search, apply, cancel and reset. */
export function createSettingsWindow({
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
  const draft = { ...defaults };
  let current = 0;
  const search = el('input', { type: 'search', ariaLabel: text.search });
  const side = el('nav');
  const page = el('fieldset');
  const render = (): void => {
    const query = search.value.toLowerCase();
    const matches = (panel: WarWindowPanel): boolean => isPanelMatch(panel, query);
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
    renderPanelFields(window, page, panels[current]!, draft);
  };
  search.addEventListener('input', render);
  render();
  window.append(
    search,
    side,
    page,
    ...createSettingsFooter(window, text, { draft, defaults }, onApply, render),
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

export { createSettingsWindow as settingsWindow };
