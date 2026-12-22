import type {
  WarCommandPalette,
  WarCommandSelectDetail,
} from '@warlockcode/warui';
import type { Example } from './examples.js';

export const COMMAND_PALETTE_ITEMS = [
  {
    id: 'onboarding',
    title: 'Onboarding automation',
    description: 'Project',
    group: 'Projects',
    icon: '📁',
  },
  {
    id: 'invoices',
    title: 'Invoice matching',
    description: 'Project',
    group: 'Projects',
    icon: '📁',
  },
  {
    id: 'quote',
    title: 'Quote 2041',
    description: 'Acme Logistics',
    group: 'Quotes',
    icon: '🧾',
  },
  {
    id: 'intake',
    title: 'Intake agent',
    description: 'Active',
    group: 'Agents',
    icon: '🤖',
  },
];

/** The same markup for every framework, with its own tag and item binding. */
export function commandPaletteSources(
  attributes = '',
  script = 'palette.items = items;',
): Example['sources'] {
  const body = '>\n  <button slot="trigger">Search</button>\n</';
  return {
    html: `<war-command-palette${attributes}${body}war-command-palette>\n<script type="module">\n  const palette = document.querySelector('war-command-palette');\n  ${script}\n</script>`,
    react: `<WarCommandPalette items={items}${attributes}${body}WarCommandPalette>`,
    angular: `<war-command-palette-angular [items]="items"${attributes}${body}war-command-palette-angular>`,
    vue: `<WarCommandPalette :items="items"${attributes}${body}WarCommandPalette>`,
    blazor: `<WarCommandPalette Items="items"${attributes}${body}WarCommandPalette>`,
  };
}

/** Puts a palette with a search button and a line for the last choice in `target`. */
export async function renderCommandPalette(
  target: HTMLElement,
  properties: Partial<WarCommandPalette>,
): Promise<WarCommandPalette> {
  await import('@warlockcode/warui/components/command-palette/war-command-palette');
  const document = target.ownerDocument;
  const palette = document.createElement('war-command-palette');
  const trigger = document.createElement('button');
  trigger.slot = 'trigger';
  trigger.type = 'button';
  trigger.textContent = 'Search';
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  palette.append(trigger);
  Object.assign(palette, { items: COMMAND_PALETTE_ITEMS, ...properties });
  palette.addEventListener('war-select', (event) => {
    const { item } = (event as CustomEvent<WarCommandSelectDetail>).detail;
    output.textContent = `Selected: ${item.title}`;
  });
  target.replaceChildren(palette, output);
  await palette.updateComplete;
  return palette;
}
