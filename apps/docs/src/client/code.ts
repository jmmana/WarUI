/** Controller of the code viewer (DOCS-A04): framework, files, options and folding. */
import { findShownFile, wireCopy } from './code-copy.js';
import { FRAMEWORK_KEY, pickFramework } from './code-model.js';
import { findNextIndex } from './tabs-model.js';

function remember(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

/** Names the copy button after the file it copies. */
function nameCopy(box: HTMLElement, viewer: HTMLElement): void {
  const name = findShownFile(viewer)?.dataset.name;
  const button = box.querySelector<HTMLButtonElement>('[data-copy-v2]');
  if (!name || !button) return;
  button.setAttribute('aria-label', `Copy ${name}`);
  button.dataset.tip = `Copy ${name}`;
}

/** Shows one file of a group. */
function chooseFile(list: HTMLElement, next: HTMLButtonElement): void {
  for (const tab of list.querySelectorAll<HTMLButtonElement>('[role=tab]')) {
    const on = tab === next;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute('aria-controls')!);
    if (panel) panel.hidden = !on;
  }
  next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/** File tabs, with their own roving tab stop; `?file=` opens one directly. */
function wireFiles(list: HTMLElement, changed: () => void): void {
  const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      chooseFile(list, tab);
      changed();
    });
    tab.addEventListener('keydown', (event) => {
      const rtl = document.documentElement.dir === 'rtl';
      const next = findNextIndex(event.key, index, tabs.length, rtl);
      const target = next === undefined ? undefined : tabs[next];
      if (!target) return;
      event.preventDefault();
      chooseFile(list, target);
      target.focus();
      changed();
    });
  });
  const asked = new URLSearchParams(location.search).get('file');
  const wanted = tabs.find((tab) => tab.dataset.fileName === asked);
  if (wanted) chooseFile(list, wanted);
}

/** Shows the group of a framework and checks its controls. */
function showFramework(
  box: HTMLElement,
  viewer: HTMLElement,
  framework: string,
): void {
  document.documentElement.setAttribute('data-docs-framework', framework);
  for (const group of viewer.querySelectorAll<HTMLElement>('[data-group]'))
    group.hidden = !group.dataset.frameworks?.split(' ').includes(framework);
  for (const radio of box.querySelectorAll<HTMLInputElement>(
    '[data-framework-picker] input',
  ))
    radio.checked = radio.value === framework;
  const select = box.querySelector<HTMLSelectElement>(
    '[data-framework-select]',
  );
  if (select) select.value = framework;
  nameCopy(box, viewer);
}

/** The framework choice: query, stored one, first; only a choice is stored. */
function wireFramework(box: HTMLElement, viewer: HTMLElement): void {
  const offered = [
    ...box.querySelectorAll<HTMLOptionElement>(
      '[data-framework-select] option',
    ),
  ].map((option) => option.value);
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(FRAMEWORK_KEY);
  } catch {
    /* storage unavailable */
  }
  const query = new URLSearchParams(location.search).get('framework');
  const first = pickFramework(query, stored, offered);
  if (first) showFramework(box, viewer, first);
  else nameCopy(box, viewer);
  box.addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    if (
      !input.matches('[data-framework-picker] input, [data-framework-select]')
    )
      return;
    remember(FRAMEWORK_KEY, input.value);
    showFramework(box, viewer, input.value);
  });
}

/** "Line numbers" and "Wrap lines", remembered for every page. */
function wireToggles(box: HTMLElement): void {
  const root = document.documentElement;
  const kinds = {
    lines: ['data-docs-lines', 'on'],
    wrap: ['data-docs-wrap', 'off'],
  };
  for (const [kind, [attribute, initial]] of Object.entries(kinds)) {
    const button = box.querySelector(`[data-toggle="${kind}"]`);
    const read = (): boolean =>
      (root.getAttribute(attribute!) ?? initial) === 'on';
    button?.setAttribute('aria-pressed', String(read()));
    button?.addEventListener('click', () => {
      const value = read() ? 'off' : 'on';
      root.setAttribute(attribute!, value);
      button.setAttribute('aria-pressed', String(value === 'on'));
      remember(
        kind === 'lines' ? 'warui-docs-line-numbers' : 'warui-docs-wrap',
        value,
      );
    });
  }
}

/** "Show full file" and "Collapse", for this page view only. */
function wireExpand(viewer: HTMLElement): void {
  for (const button of viewer.querySelectorAll<HTMLButtonElement>(
    '[data-expand]',
  )) {
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? 'Collapse' : 'Show full file';
      button.parentElement!.toggleAttribute('data-expanded', open);
    });
  }
}

/** Starts the code viewer of the page. */
export function startCodeViewer(): void {
  for (const viewer of document.querySelectorAll<HTMLElement>(
    '[data-code-viewer]',
  )) {
    const box = viewer.closest<HTMLElement>('[data-docs-tabs]') ?? viewer;
    for (const list of viewer.querySelectorAll<HTMLElement>('[data-file-tabs]'))
      wireFiles(list, () => nameCopy(box, viewer));
    wireFramework(box, viewer);
    wireToggles(box);
    wireExpand(viewer);
    wireCopy(box, viewer);
  }
}
