import type {
  WarPropertyChangeDetail,
  WarPropertyGrid,
} from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from './examples.js';

/** The same component for every framework, with its own tag and binding. */
export function propertyGridSources(
  script: string,
  attributes = '',
): Example['sources'] {
  return {
    html: `<war-property-grid${attributes}></war-property-grid>\n<script type="module">\n  const grid = document.querySelector('war-property-grid');\n  ${script.replaceAll('\n', '\n  ')}\n</script>`,
    react: `<WarPropertyGrid value={settings} descriptors={descriptors}${attributes} />`,
    angular: `<war-property-grid-angular [value]="settings" [descriptors]="descriptors"${attributes}></war-property-grid-angular>`,
    vue: `<WarPropertyGrid :value="settings" :descriptors="descriptors"${attributes} />`,
    blazor: `<WarPropertyGrid Value="settings" Descriptors="descriptors"${attributes} />`,
  };
}

/** Puts a grid and a line with the last change in `target`. */
export async function renderPropertyGrid(
  target: HTMLElement,
  properties: Partial<WarPropertyGrid>,
  listeners: Readonly<Record<string, (event: Event) => void>> = {},
): Promise<WarPropertyGrid> {
  await import('@warlockcode/warui/components/property-grid/war-property-grid');
  const document = target.ownerDocument;
  const grid = document.createElement('war-property-grid');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  Object.assign(grid, properties);
  // Added first: some events are sent while the grid draws for the first time.
  for (const [name, listener] of Object.entries(listeners))
    grid.addEventListener(name, listener);
  grid.addEventListener('war-change', (event) => {
    const { path, value, source } = (
      event as CustomEvent<WarPropertyChangeDetail>
    ).detail;
    output.textContent = `${source}: ${path.join('.')} = ${JSON.stringify(value)}`;
  });
  target.replaceChildren(grid, output);
  await grid.updateComplete;
  return grid;
}

/** Adds a button under the grid of an example. */
export function addButton(
  target: HTMLElement,
  label: string,
  run: () => unknown,
): void {
  const button = target.ownerDocument.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', () => void run());
  target.append(button);
}

/**
 * Adds a block of text under the grid; returns how to set it. With `log`, every
 * call adds a line and it is announced.
 */
export function addPanel(
  target: HTMLElement,
  label: string,
  log = false,
): (text: string) => void {
  const panel = target.ownerDocument.createElement('pre');
  panel.setAttribute('aria-label', label);
  if (log) {
    panel.setAttribute('role', 'log');
    panel.setAttribute('aria-live', 'polite');
  }
  panel.style.whiteSpace = 'pre-wrap';
  // A line of JSON has no spaces to break at.
  panel.style.overflowWrap = 'anywhere';
  target.append(panel);
  return (text) => {
    panel.textContent =
      log && panel.textContent ? `${panel.textContent}\n${text}` : text;
  };
}
